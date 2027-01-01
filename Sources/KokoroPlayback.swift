import Foundation

@MainActor
protocol KokoroOutput: AnyObject {
    var interrupted: (() -> Void)? { get set }
    var cursor: Int64? { get }
    func setGap(_ seconds: Double)
    func enqueue(_ clip: KokoroClip, played: @escaping @MainActor () -> Void) throws
    func start() throws
    func setPaused(_ value: Bool)
    func stop()
}

extension KokoroOutput {
    var cursor: Int64? { nil }
    func setGap(_ seconds: Double) {}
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
    var cursor: Int64? { started && !stopped && !pending.isEmpty ? output.cursor : nil }
    func setGap(_ seconds: Double) { output.setGap(seconds) }

    init(output: KokoroOutput, rate: Double, onStart: @escaping (Int) -> Void) {
        self.output = output
        self.rate = rate
        self.onStart = onStart
        output.interrupted = { [weak self] in self?.stop() }
    }

    private var paused = false
    func setPaused(_ value: Bool) {
        guard !stopped, value != paused else { return }
        paused = value
        output.setPaused(value)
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

/// Keep dry PCM while the synthesizer prepares later sentences. Commit only
/// a short tail ahead of each transition, so a change cannot restart speech.
/// All decisions are made off the audio rendering thread.
struct SpeechPackets {
    struct Packet {
        let id: Int
        let count: Int
        let voice: ArraySlice<Float>?
        let endsSentence: Bool
    }
    private struct Entry {
        let samples: [Float]
        var position = 0
        var passes: Int
        var waiting: Bool
        var padding = 0
    }
    private var queue: [Entry] = []
    private var inFlight: [(id: Int, count: Int)] = []
    private let rate: Double
    private let sampleRate: Int
    private let lead: Int
    private let passes: Int
    private var nextID = 0
    private var gapFrames: Int
    private var first = true

    init(sampleRate: Int, timing: SpeechTiming) {
        self.sampleRate = sampleRate
        rate = timing.rate
        passes = timing.passes
        lead = max(1, Int(Double(sampleRate) * timing.rate * 0.15))
        gapFrames = timing.gapFrames(at: sampleRate)
    }
    mutating func setGap(_ value: Double) {
        gapFrames = SpeechTiming(["gap": value,"rate": rate]).gapFrames(at: sampleRate)
    }
    mutating func append(_ clip: KokoroClip) throws {
        guard clip.sampleRate == sampleRate, clip.samples.count == clip.speechFrames,
              clip.speechFrames > 0 else { throw KokoroClip.Invalid.wave }
        queue.append(Entry(samples: clip.samples, passes: passes, waiting: !first))
        first = false
    }
    mutating func consumed(_ id: Int) {
        // A rendered callback may arrive after a later buffer was consumed.
        inFlight.removeAll { $0.id <= id }
    }
    mutating func next() -> Packet? {
        guard !queue.isEmpty, inFlight.count < 12,
              inFlight.dropFirst().reduce(0, { $0 + $1.count }) < lead else { return nil }
        nextID += 1
        if queue[0].waiting {
            let silence = min(lead, gapFrames - queue[0].padding)
            if silence > 0 {
                queue[0].padding += silence
                inFlight.append((nextID,silence))
                return Packet(id: nextID, count: silence, voice: nil, endsSentence: false)
            }
            queue[0].waiting = false
        }
        let start = queue[0].position, length = queue[0].samples.count
        // Schedule the long prefix once. Its consumption leaves a safety
        // buffer before the next sentence, even with no gap.
        let end = length - start > lead ? length - lead : length
        let block = queue[0].samples[start..<end]
        let finished = end == length && queue[0].passes == 1
        if finished {
            queue.removeFirst()
        } else if end == length {
            queue[0].passes -= 1
            queue[0].position = 0
            queue[0].padding = 0
            queue[0].waiting = true
        } else {
            queue[0].position = end
        }
        inFlight.append((nextID, block.count))
        return Packet(id: nextID, count: block.count, voice: block, endsSentence: finished)
    }
}

/// Adjustable interval for system voices and downloaded clips. A changed
/// setting uses the original finish time, including time spent preparing audio.
@MainActor
final class SpeechInterval {
    private(set) var seconds: Double = 0
    private var sleeper: Task<Void, Never>?
    func update(_ value: Double) {
        seconds = SpeechTiming(["gap":value]).gap
        sleeper?.cancel()
    }
    private var held: ContinuousClock.Instant?
    private var offset: Duration = .zero
    func setPaused(_ value: Bool) {
        if value {
            if held == nil { held = .now }
        } else if let start = held {
            offset += ContinuousClock.now - start
            held = nil
        }
        sleeper?.cancel()
    }

    func wait(since: ContinuousClock.Instant) async throws {
        let baseline = offset
        while true {
            try Task.checkCancellation()
            let deadline = held != nil ? ContinuousClock.now.advanced(by: .seconds(60))
                : since.advanced(by: .seconds(seconds) + (offset - baseline))
            guard deadline > .now else { return }
            let timer = Task<Void, Never> { try? await Task.sleep(until:deadline, clock:.continuous) }
            sleeper = timer
            await withTaskCancellationHandler(operation: { await timer.value }, onCancel: { timer.cancel() })
        }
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

    private var packets: SpeechPackets
    private var completions: [@MainActor () -> Void] = []
    private var stopped = false
    var cursor: Int64? {
        guard !stopped, node.isPlaying, let timestamp = node.lastRenderTime else { return nil }
        return node.playerTime(forNodeTime: timestamp)?.sampleTime
    }
    func setGap(_ seconds: Double) { packets.setGap(seconds) }

    init(sampleRate: Int, timing: SpeechTiming) throws {
        let rate = timing.rate
        packets = SpeechPackets(sampleRate: sampleRate, timing: timing)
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
        try packets.append(clip)
        completions.append(played)
        try fill()
    }

    private func fill() throws {
        while !stopped, let packet = packets.next() {
            let length = AVAudioFrameCount(packet.count)
            guard let pcm = AVAudioPCMBuffer(pcmFormat: format, frameCapacity: length),
                  let dest = pcm.floatChannelData?[0] else { throw KokoroClip.Invalid.wave }
            pcm.frameLength = length
            if let voice = packet.voice {
                voice.withUnsafeBufferPointer { buf in
                    if let p = buf.baseAddress { dest.update(from: p, count: buf.count) }
                }
            } else {
                dest.update(repeating: 0, count: packet.count)
            }
            let end = packet.endsSentence, id = packet.id
            let type: AVAudioPlayerNodeCompletionCallbackType = end ? .dataPlayedBack : .dataConsumed
            node.scheduleBuffer(pcm, at: nil, options: [], completionCallbackType: type) { [weak self] _ in
                Task { @MainActor in
                    guard let self, !self.stopped else { return }
                    self.packets.consumed(id)
                    if end, !self.completions.isEmpty { self.completions.removeFirst()() }
                    do { try self.fill() } catch { self.interrupted?() }
                }
            }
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
        if !paused { node.play() }
    }

    // Keep the scheduled PCM and time-pitch unit intact, including gap frames.
    private var paused = false
    func setPaused(_ value: Bool) {
        paused = value
        guard !stopped, engine.isRunning else { return }
        if value { node.pause() } else { node.play() }
    }

    func stop() {
        stopped = true
        completions.removeAll()
        for observer in observers { NotificationCenter.default.removeObserver(observer) }
        observers.removeAll()
        node.stop()
        engine.stop()
    }
}
#endif
