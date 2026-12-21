import Foundation

@MainActor
protocol KokoroOutput: AnyObject {
    var interrupted: (() -> Void)? { get set }
    func enqueue(_ clip: KokoroClip, played: @escaping @MainActor () -> Void) throws
    func start() throws
    func stop()
}

/// A bounded queue of audio buffers. The synthesizer works ahead while the
/// audio unit plays. A completion callback moves the highlight, not the sound.
@MainActor
final class KokoroPlayback {
    private let output: KokoroOutput
    private let rate: Double
    private let onStart: (Int) -> Void
    private var waiting: CheckedContinuation<Void, Error>?
    private var pending: [(id: Int, seconds: Double)] = []
    private var seconds: Double { pending.reduce(0) { $0 + $1.seconds } }
    private(set) var completed = 0
    private var started = false
    private var stopped = false

    init(output: KokoroOutput, rate: Double, onStart: @escaping (Int) -> Void) {
        self.output = output
        self.rate = rate
        self.onStart = onStart
        output.interrupted = { [weak self] in self?.stop() }
    }

    private func check() throws {
        if stopped || Task.isCancelled { throw CancellationError() }
    }

    private func waitForChange() async throws {
        try check()
        try await withCheckedThrowingContinuation { waiting = $0 }
        try check()
    }

    func waitForRoom() async throws {
        try check()
        // The first buffer may be almost finished. Only queued, unplayed
        // sentences count towards the ten-second look-ahead budget.
        while pending.count >= 5 || pending.dropFirst().reduce(0.0, { $0 + $1.seconds }) >= 10 {
            try await waitForChange()
        }
    }

    func append(_ clip: KokoroClip, sentence: Int) throws {
        try check()
        let empty = pending.isEmpty
        try output.enqueue(clip) { [weak self] in self?.finishedBuffer() }
        pending.append((sentence, clip.duration / rate))
        if started {
            if empty { onStart(sentence) }
        } else {
            // At high speed a cold model may take longer than a spoken clip.
            // Start early for long clips. Keep more short clips ready at 1.5–2x.
            let fast = rate >= 1.5
            if seconds >= (fast ? 5.0 : 3.5) || pending.count >= (fast ? 5 : 3) {
                try begin()
            }
        }
    }

    private func begin() throws {
        guard !started, let first = pending.first else { return }
        try output.start()
        started = true
        onStart(first.id)
    }

    private func finishedBuffer() {
        guard !stopped, !pending.isEmpty else { return }
        pending.removeFirst()
        completed += 1
        if let next = pending.first { onStart(next.id) }
        let continuation = waiting
        waiting = nil
        continuation?.resume()
    }

    func drain() async throws {
        try check()
        try begin()
        while !pending.isEmpty { try await waitForChange() }
    }

    func stop() {
        guard !stopped else { return }
        stopped = true
        output.interrupted = nil
        output.stop()
        pending.removeAll()
        let continuation = waiting
        waiting = nil
        continuation?.resume(throwing: CancellationError())
    }
}

#if os(iOS)
import AVFoundation

/// Keep an uninterrupted device timeline across Kokoro sentences. The only
/// intentional silence is the selected number of PCM frames in each clip.
@MainActor
final class KokoroEngine: KokoroOutput {
    private let engine = AVAudioEngine()
    private let node = AVAudioPlayerNode()
    private let format: AVAudioFormat
    private var observers: [NSObjectProtocol] = []
    var interrupted: (() -> Void)?

    init(sampleRate: Int, rate: Double) throws {
        guard let format = AVAudioFormat(standardFormatWithSampleRate: Double(sampleRate), channels: 1)
        else { throw KokoroClip.Invalid.wave }
        self.format = format
        let session = AVAudioSession.sharedInstance()
        try session.setCategory(.playback, mode: .spokenAudio)
        try session.setActive(true)
        engine.attach(node)
        if rate == 1 {
            engine.connect(node, to: engine.mainMixerNode, format: format)
        } else {
            let speed = AVAudioUnitTimePitch()
            speed.rate = Float(rate)
            engine.attach(speed)
            engine.connect(node, to: speed, format: format)
            engine.connect(speed, to: engine.mainMixerNode, format: format)
        }
        engine.prepare()
    }

    func enqueue(_ clip: KokoroClip, played: @escaping @MainActor () -> Void) throws {
        guard Double(clip.sampleRate) == format.sampleRate,
              let pcm = AVAudioPCMBuffer(pcmFormat: format, frameCapacity: AVAudioFrameCount(clip.samples.count)),
              let destination = pcm.floatChannelData?[0] else { throw KokoroClip.Invalid.wave }
        pcm.frameLength = pcm.frameCapacity
        clip.samples.withUnsafeBufferPointer { source in
            if let p = source.baseAddress { destination.update(from: p, count: source.count) }
        }
        node.scheduleBuffer(pcm, at: nil, options: [], completionCallbackType: .dataPlayedBack) { _ in
            Task { @MainActor in played() }
        }
    }

    func start() throws {
        try engine.start()
        let center = NotificationCenter.default
        observers.append(center.addObserver(forName: AVAudioSession.interruptionNotification,
            object: AVAudioSession.sharedInstance(), queue: .main) { [weak self] note in
            guard let raw = note.userInfo?[AVAudioSessionInterruptionTypeKey] as? UInt,
                  AVAudioSession.InterruptionType(rawValue: raw) == .began else { return }
            Task { @MainActor in self?.interrupted?() }
        })
        observers.append(center.addObserver(forName: .AVAudioEngineConfigurationChange, object: engine,
            queue: .main) { [weak self] _ in
            Task { @MainActor in self?.interrupted?() }
        })
        node.play()
    }

    func stop() {
        for observer in observers { NotificationCenter.default.removeObserver(observer) }
        observers.removeAll()
        node.stop()
        engine.stop()
    }
}
#endif
