import Foundation

/// One pause between two plays. Nothing is added before the first or after the last.
struct SpeechTiming {
    let gap: Double
    let rate: Double
    let repeatEach: Bool

    init(_ settings: [String: Any]) {
        func number(_ key: String, fallback: Double, range: ClosedRange<Double>) -> Double {
            let raw = settings[key]
            let value = (raw as? NSNumber)?.doubleValue ?? (raw as? String).flatMap(Double.init)
            guard let value, value.isFinite else { return fallback }
            return min(range.upperBound, max(range.lowerBound, value))
        }
        gap = number("gap", fallback: 0, range: 0...5)
        rate = number("rate", fallback: 1, range: 0.5...2)
        repeatEach = settings["repeat"] as? Bool == true
    }

    var passes: Int { repeatEach ? 2 : 1 }

    func pause(afterPass pass: Int, lastSentence: Bool) -> Double {
        lastSentence && pass == passes - 1 ? 0 : gap
    }

    // The entire stream, including silence, passes through the rate processor.
    func gapFrames(at sampleRate: Int) -> Int {
        Int((Double(sampleRate) * gap * rate).rounded())
    }
}

/// Reads the mono, 16-bit, little-endian WAV produced by LXGenerate. Trimming
/// at playback time also fixes files cached by earlier versions of the app.
struct KokoroClip {
    enum Invalid: LocalizedError {
        case wave, silent
        var errorDescription: String? {
            switch self {
            case .wave: return "Не удалось прочитать запись Kokoro."
            case .silent: return "Kokoro вернул пустую запись."
            }
        }
    }

    let sampleRate: Int
    let samples: [Float]
    let speechFrames: Int
    var duration: Double { Double(samples.count) / Double(sampleRate) }

    init(wave: Data, timing: SpeechTiming, last: Bool) throws {
        let decoded: (Int, [Float], Int) = try wave.withUnsafeBytes { bytes in
            func field(_ offset: Int) -> Int {
                Int(UInt32(littleEndian: bytes.loadUnaligned(fromByteOffset: offset, as: UInt32.self)))
            }
            guard bytes.count >= 46, field(0) == 0x46464952, field(8) == 0x45564157,
                  field(12) == 0x20746d66, field(16) == 16, field(20) == 65537,
                  field(32) == 0x00100002, field(36) == 0x61746164,
                  field(40) == bytes.count - 44, field(40) % 2 == 0,
                  (8000...96000).contains(field(24)) else { throw Invalid.wave }
            let hz = field(24), count = field(40) / 2
            func sample(_ i: Int) -> Int {
                Int(Int16(littleEndian: bytes.loadUnaligned(fromByteOffset: 44 + 2*i, as: Int16.self)))
            }
            // Some Kokoro voices leave faint, detached bursts in the padding.
            // Find speech in 5 ms windows from each end. Retain quieter sounds
            // adjacent to speech (e.g. /h/, /s/) plus a 10 ms safety margin.
            func padding(fromEnd: Bool) -> Int {
                let window = hz / 200
                var offset = 0, edge = 0
                while offset < count {
                    let end = min(offset + window, count)
                    var energy = 0, peak = 0
                    for j in offset..<end {
                        let x = sample(fromEnd ? count - 1 - j : j)
                        energy += x * x
                        peak = max(peak, abs(x))
                    }
                    // Thresholds are in 16-bit PCM units. The peak check keeps
                    // brief consonants even in a window with little energy.
                    let length = end - offset
                    if peak >= 164 || energy >= 80 * 80 * length {
                        return max(0, edge - hz / 100)
                    }
                    if energy < 44 * 44 * length { edge = end }
                    offset = end
                }
                return count
            }
            let lo = padding(fromEnd: false), hi = count - padding(fromEnd: true)
            guard hi > lo else { throw Invalid.silent }
            let voice = hi - lo, gap = timing.gapFrames(at: hz)
            let size = voice * timing.passes + gap * (timing.passes - (last ? 1 : 0))
            guard size <= Int(UInt32.max) else { throw Invalid.wave }
            var frames = [Float](repeating: 0, count: size)
            for i in 0..<voice {
                let v = Float(sample(lo + i)) / 32768
                frames[i] = v
                if timing.repeatEach { frames[voice + gap + i] = v }
            }
            return (hz, frames, voice)
        }
        (sampleRate, samples, speechFrames) = decoded
    }
}
