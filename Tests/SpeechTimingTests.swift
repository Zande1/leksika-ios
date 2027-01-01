// swiftc -parse-as-library Sources/{SpeechTiming,KokoroPlayback}.swift Tests/SpeechTimingTests.swift -o /tmp/leksika-audio-check
import Foundation

@MainActor
private final class FakeOutput: KokoroOutput {
    var interrupted: (() -> Void)?
    var callbacks: [@MainActor () -> Void] = []
    var starts = 0
    var stops = 0
    var holds: [Bool] = []
    func setPaused(_ value: Bool) { holds.append(value) }
    func enqueue(_ clip: KokoroClip, played: @escaping @MainActor () -> Void) throws {
        callbacks.append(played)
    }
    func start() throws { starts += 1 }
    func stop() { stops += 1 }
    func complete() { callbacks.removeFirst()() }
}

@main
struct SpeechTimingTests {
    static func wav(_ frames: [Int16], sampleRate hz: UInt32 = 24000) -> Data {
        let n = UInt32(frames.count * 2)
        let header: [UInt32] = [0x46464952,36+n,0x45564157,0x20746d66,16,65537,hz,hz*2,1048578,0x61746164,n]
        var d = header.withUnsafeBytes { Data($0) }
        frames.withUnsafeBytes { d.append(contentsOf: $0) }
        return d
    }

    static func verify(_ data: Data) throws {
        let original = try KokoroClip(wave: data, timing: SpeechTiming([:]), last: true)
        precondition(original.samples.count == original.speechFrames)
        for rate in [0.5, 0.9, 1.0, 1.25, 2.0] {
            for gap in [0.0, 0.1, 0.5, 1.0, 1.7, 5.0] {
                for twice in [false, true] {
                    let timing = SpeechTiming(["gap": gap, "repeat": twice, "rate": rate])
                    let frames = Int((Double(original.sampleRate)*gap*rate).rounded())
                    precondition(timing.passes == (twice ? 2 : 1))
                    precondition(timing.pause(afterPass: 0, lastSentence: false) == gap)
                    precondition(timing.pause(afterPass: timing.passes-1, lastSentence: true) == 0)
                    for last in [true,false] {
                        let clip = try KokoroClip(wave: data, timing: timing, last: last)
                        let voice = original.speechFrames
                        let expected = voice * timing.passes + frames * (timing.passes - (last ? 1 : 0))
                        precondition(clip.samples.count == expected)
                        precondition(clip.samples.prefix(voice).elementsEqual(original.samples))
                        if twice {
                            let repeatAt = voice + frames
                            precondition(clip.samples[voice..<repeatAt].allSatisfy { $0 == 0 })
                            precondition(clip.samples[repeatAt..<(repeatAt+voice)].elementsEqual(original.samples))
                        }
                        if !last { precondition(clip.samples.suffix(frames).allSatisfy { $0 == 0 }) }
                    }
                }
            }
        }
    }

    static func verifyPackets(_ dry: KokoroClip) throws {
        for rate in [0.5, 0.9, 1.0, 1.7, 2.0] {
            for gap in [0.0, 0.05, 0.5, 1.0, 5.0] {
                for twice in [false, true] {
                    let timing = SpeechTiming(["rate":rate,"gap":gap,"repeat":twice])
                    var renderer = SpeechPackets(sampleRate: dry.sampleRate, timing: timing)
                    for _ in 0..<3 { try renderer.append(dry) }
                    var outstanding: [Int] = [], voice = 0, pauses = 0, lines = 0, offset = 0
                    repeat {
                        while let piece = renderer.next() {
                            if let samples = piece.voice {
                                precondition(samples.elementsEqual(dry.samples[offset..<(offset+piece.count)]))
                                offset = (offset + piece.count) % dry.speechFrames
                                voice += piece.count
                            } else {
                                precondition(offset == 0 && voice > 0)
                                pauses += piece.count
                            }
                            if piece.endsSentence { lines += 1 }
                            outstanding.append(piece.id)
                        }
                        if !outstanding.isEmpty { renderer.consumed(outstanding.removeFirst()) }
                    } while !outstanding.isEmpty
                    precondition(offset == 0 && lines == 3 && voice == 3 * timing.passes * dry.speechFrames)
                    precondition(pauses == (3 * timing.passes - 1) * timing.gapFrames(at: dry.sampleRate))
                }
            }
        }
        let source = try KokoroClip(wave: wav(Array(repeating: Int16(3000), count: 24000)),
                                    timing: SpeechTiming([:]), last: true)
        var live = SpeechPackets(sampleRate: 24000, timing: SpeechTiming(["gap":1.0]))
        for _ in 0..<3 { try live.append(source) }
        var actual = [0,0,0], index = 0, voiced = 0
        while let piece = live.next() {
            if piece.voice != nil { voiced += piece.count }
            else { actual[index] += piece.count }
            if piece.id == 1 { live.setGap(0) }
            if piece.endsSentence {
                index += 1
                if index == 2 { live.setGap(0.35) }
            }
            live.consumed(piece.id)
        }
        precondition(actual == [0,0,8400] && voiced == 72000 && index == 3)
        var mid = SpeechPackets(sampleRate: 24000, timing: SpeechTiming(["gap":5,"repeat":true]))
        try mid.append(source)
        var intervals = 0
        while let packet = mid.next() {
            if packet.voice == nil { intervals += packet.count; mid.setGap(0) }
            mid.consumed(packet.id)
        }
        precondition(intervals == 3600, "Only the packet already submitted may finish")
    }

    @MainActor static func main() async throws {
        precondition(SpeechTiming(["gap": "0"]).gap == 0)
        precondition(SpeechTiming(["gap": NSNumber(value: 1)]).gap == 1)
        precondition(SpeechTiming(["gap": -2]).gap == 0)
        precondition(SpeechTiming(["gap": Double.nan]).gap == 0)
        precondition(SpeechTiming(["gap": 10]).gap == 5)
        let quiet = Array(repeating: Int16(3), count: 12000)
        let middle: [Int16] = [32000, -12000] + Array(repeating: 0, count: 6000) + [-32768, 32767]
        let example = wav(quiet + middle + quiet)
        try verify(example)
        let short = try KokoroClip(wave: example, timing: SpeechTiming([:]), last: true)
        precondition(short.speechFrames == middle.count + 480, "Only padding at the edges may be removed")
        // A faint detached burst at either edge used to keep ~0.5 s of model
        // padding. A quiet consonant touching a spoken word must survive.
        var noisy = quiet
        noisy[8] = 128
        for i in 1200..<1680 { noisy[i] = i % 2 == 0 ? 58 : -58 }
        let soft = Array(repeating: Int16(48), count: 720)
        let word = soft + middle + soft
        let noisyWave = wav(noisy + word + noisy.reversed())
        let clean = try KokoroClip(wave: noisyWave, timing: SpeechTiming(["gap": 0]), last: false)
        precondition(clean.speechFrames == word.count + 480)
        precondition(clean.samples[240..<(240 + word.count)].elementsEqual(word.map { Float($0) / 32768 }))
        let spaced = try KokoroClip(wave: noisyWave, timing: SpeechTiming(["gap": 1]), last: false)
        precondition(spaced.samples.count == clean.samples.count + 24000)
        precondition(spaced.samples.prefix(clean.samples.count).elementsEqual(clean.samples))
        precondition(spaced.samples.suffix(24000).allSatisfy { $0 == 0 })
        for bad in [Data(),wav(quiet),Data(example.dropLast())] {
            do {
                _ = try KokoroClip(wave: bad, timing: SpeechTiming([:]), last: true)
                preconditionFailure("Accepted an invalid clip")
            } catch is KokoroClip.Invalid {}
        }
        try verifyPackets(short)
        let interval = SpeechInterval()
        interval.update(5)
        let start = ContinuousClock.now
        let sleep = Task { try await interval.wait(since: start) }
        await Task.yield()
        interval.update(0)
        try await sleep.value
        precondition(ContinuousClock.now - start < .seconds(2))
        interval.update(5)
        let cancelled = Task { try await interval.wait(since: .now) }
        await Task.yield()
        cancelled.cancel()
        do { try await cancelled.value; preconditionFailure("Interval was not cancelled") }
        catch is CancellationError {}
        let output = FakeOutput()
        var highlights: [Int] = []
        let playback = KokoroPlayback(output: output, rate: 1) { highlights.append($0) }
        for i in 0..<5 { try playback.append(short, sentence: i + 12) }
        precondition(output.starts == 1 && highlights == [12])
        for _ in 0..<2 {
            playback.setPaused(true)
            playback.setPaused(true)
            playback.setPaused(false)
        }
        precondition(output.holds == [true,false,true,false])
        precondition(output.starts == 1 && output.stops == 0 && output.callbacks.count == 5 && highlights == [12])
        let waiting = Task { try await playback.waitForRoom() }
        await Task.yield()
        output.complete()
        try await waiting.value
        let drain = Task { try await playback.drain() }
        await Task.yield()
        while !output.callbacks.isEmpty { output.complete() }
        try await drain.value
        precondition(highlights == [12,13,14,15,16] && playback.completed == 5)
        playback.stop()
        let fastSink = FakeOutput()
        let fast = KokoroPlayback(output: fastSink, rate: 2) { _ in }
        for i in 0..<4 { try fast.append(short, sentence: i) }
        precondition(fastSink.starts == 0)
        try fast.append(short, sentence: 4)
        precondition(fastSink.starts == 1)
        fast.stop()
        let other = FakeOutput()
        let interrupted = KokoroPlayback(output: other, rate: 1) { _ in }
        try interrupted.append(short, sentence: 0)
        let pending = Task { try await interrupted.drain() }
        while other.starts == 0 { await Task.yield() }
        other.interrupted?()
        do { try await pending.value; preconditionFailure("Failed to cancel") }
        catch is CancellationError {}
        other.complete()
        precondition(interrupted.completed == 0 && other.stops == 1)

        for file in CommandLine.arguments.dropFirst() {
            let bytes = try Data(contentsOf: URL(fileURLWithPath: file))
            try verify(bytes)
            let clip = try KokoroClip(wave: bytes, timing: SpeechTiming([:]), last: true)
            try verifyPackets(clip)
            let removed = ((bytes.count - 44)/2 - clip.speechFrames) * 1000 / clip.sampleRate
            print("\(file)  \(clip.sampleRate) Hz, saved \(removed) ms")
        }
        print("Speech gaps 0...5 s, speed 0.5...2x, repeats, final clip, buffer limits, rollover and interruption OK")
    }
}
