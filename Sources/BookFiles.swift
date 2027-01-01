import Foundation

// One atomic snapshot per text revision. Access only on the serial queue.
enum BookFiles {
    static let queue = DispatchQueue(label: "leksika.book-files", qos: .userInitiated)
    struct Meaning: Codable, Equatable {
        let word: String
        let translations: [String]
    }
    typealias Packet = [String: Meaning]
    typealias Snapshot = [String: Packet]

    static func process(root: URL, revision: String, json: String, write: Bool) throws -> String {
        func digest(_ key: String) -> Bool {
            key.utf8.count == 64 && key.utf8.allSatisfy { (48...57).contains($0) || (97...102).contains($0) }
        }
        guard digest(revision), json.utf8.count <= 64*1024*1024 else { throw CocoaError(.fileReadCorruptFile) }
        let decoder = JSONDecoder()
        let input = try decoder.decode(Snapshot.self, from: Data(json.utf8))
        let file = root.appendingPathComponent(revision + ".json")
        var saved = Snapshot()
        if FileManager.default.fileExists(atPath: file.path) {
            saved = try decoder.decode(Snapshot.self, from: Data(contentsOf: file))
        }
        var previous = Snapshot()
        var changed = false
        for (key, packet) in input {
            guard digest(key) else { throw CocoaError(.fileReadCorruptFile) }
            var current = saved[key] ?? [:]
            previous[key] = current
            for (id, value) in packet {
                guard let index = Int(id), index >= 0, String(index) == id,
                      !value.word.isEmpty, (1...3).contains(value.translations.count),
                      value.translations.allSatisfy({ !$0.isEmpty }) else { throw CocoaError(.fileReadCorruptFile) }
                if current[id] == nil { current[id] = value; changed = true }
            }
            saved[key] = current
        }
        let result = try JSONEncoder().encode(previous)
        if write && changed {
            try FileManager.default.createDirectory(at: root, withIntermediateDirectories: true)
            try JSONEncoder().encode(saved).write(to: file, options: .atomic)
        }
        return String(decoding: result, as: UTF8.self)
    }
}
