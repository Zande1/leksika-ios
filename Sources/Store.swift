import Foundation

enum Store {
    private static let queue = DispatchQueue(label: "leksika.store")
    private static var backedUp = false
    private static var copiedDay = ""

    static var url: URL {
        #if STORE_TESTS
        return URL(fileURLWithPath: ProcessInfo.processInfo.environment["LEKSIKA_TEST_DIR"]!).appendingPathComponent("leksika.json")
        #else
        return FileManager.default.urls(for: .documentDirectory, in: .userDomainMask)[0].appendingPathComponent("leksika.json")
        #endif
    }
    static var prevURL: URL {
        url.deletingLastPathComponent().appendingPathComponent("leksika.prev.json")
    }

    static var lessonsURL: URL {
        url.deletingLastPathComponent().appendingPathComponent("leksika.lessons.json")
    }
    /// One-time copy of the old single-file format, made before lessons are split out.
    static var legacyURL: URL {
        url.deletingLastPathComponent().appendingPathComponent("leksika.backup-v1.json")
    }

    static func keepLegacyCopyIfNeeded() {
        let fm = FileManager.default
        if fm.fileExists(atPath: url.path), !fm.fileExists(atPath: lessonsURL.path),
           !fm.fileExists(atPath: legacyURL.path) {
            try? fm.copyItem(at: url, to: legacyURL)
        }
    }

    /// Grammar trainer progress (grammar.html), separate from the reader's data.
    static var grammarURL: URL {
        url.deletingLastPathComponent().appendingPathComponent("leksika.grammar.json")
    }

    static func loadGrammarJSON() -> String? {
        queue.sync { readValid(grammarURL) }
    }
    static func saveGrammar(_ text: String, completion: ((Result<Void, Error>) -> Void)? = nil) {
        write(text, to: grammarURL, completion: completion)
    }

    static func loadLessonsJSON() -> String? {
        queue.sync { readValid(lessonsURL) }
    }
    static func saveLessons(_ text: String, completion: ((Result<Void, Error>) -> Void)? = nil) {
        write(text, to: lessonsURL, completion: completion)
    }

    private static func isValid(_ data: Data) -> Bool {
        (try? JSONSerialization.jsonObject(with: data)) is [String: Any]
    }

    /// Returns the saved JSON text, falling back to the previous copy if the main file is damaged.
    private static func readValid(_ url: URL) -> String? {
        guard let data = try? Data(contentsOf: url), isValid(data) else { return nil }
        return String(data: data, encoding: .utf8)
    }
    static func loadValidJSON() -> String? {
        queue.sync { readValid(url) ?? readValid(prevURL) }
    }
    static func loadAll() throws -> [String: Any] {
        try queue.sync {
            if readValid(url) == nil && readValid(prevURL) == nil && FileManager.default.fileExists(atPath: url.path) {
                throw NSError(domain: "Leksika.Store", code: 3, userInfo: [NSLocalizedDescriptionKey: "Не удалось прочитать прогресс. Сохранённые файлы не изменены."])
            }
            func object(_ url: URL) -> Any {
                guard let data = try? Data(contentsOf: url), isValid(data),
                      let value = try? JSONSerialization.jsonObject(with: data) else { return NSNull() }
                return value
            }
            for file in [lessonsURL, grammarURL] where FileManager.default.fileExists(atPath: file.path) {
                if readValid(file) == nil { throw NSError(domain: "Leksika.Store", code: 4, userInfo: [NSLocalizedDescriptionKey: "Не удалось прочитать тексты или грамматику. Файлы не изменены."]) }
            }
            let main = readValid(url) != nil ? url : prevURL
            return ["data": object(main), "lessons": object(lessonsURL), "grammar": object(grammarURL)]
        }
    }
    static func flush(_ completion: @escaping () -> Void) { queue.async(execute: completion) }

    /// A dated copy of words, progress and grammar, made on the first save of a day.
    /// Kept in Documents/Backups (visible in the Files app); the newest seven days stay.
    private static func dailyCopy() {
        let fm = FileManager.default
        let root = url.deletingLastPathComponent().appendingPathComponent("Backups", isDirectory: true)
        let formatter = DateFormatter()
        formatter.locale = Locale(identifier: "en_US_POSIX")
        formatter.dateFormat = "yyyy-MM-dd"
        let name = formatter.string(from: Date())
        if copiedDay == name { return }
        let day = root.appendingPathComponent(name, isDirectory: true)
        copiedDay = name
        if fm.fileExists(atPath: day.path) { return }
        do {
            try fm.createDirectory(at: day, withIntermediateDirectories: true)
        } catch {
            return
        }
        for source in [url, grammarURL, lessonsURL] {
            if fm.fileExists(atPath: source.path) {
                try? fm.copyItem(at: source, to: day.appendingPathComponent(source.lastPathComponent))
            }
        }
        if let names = try? fm.contentsOfDirectory(atPath: root.path) {
            let dated = names.filter { $0.count == 10 }.sorted()
            for old in dated.dropLast(7) {
                try? fm.removeItem(at: root.appendingPathComponent(old))
            }
        }
    }

    static func save(_ text: String, completion: ((Result<Void, Error>) -> Void)? = nil) {
        write(text, to: url, completion: completion)
    }
    private static func write(_ text: String, to destination: URL, completion: ((Result<Void, Error>) -> Void)?) {
        queue.async {
            let result = Result<Void, Error> {
                guard let data = text.data(using: .utf8),
                      let object = (try? JSONSerialization.jsonObject(with: data)) as? [String: Any] else {
                    throw NSError(domain: "Leksika.Store", code: 1, userInfo: [NSLocalizedDescriptionKey: "Повреждённый формат данных. Сохранённый файл не изменён."])
                }
                let fm = FileManager.default
                if destination == url, object["lessons"] == nil, !fm.fileExists(atPath: lessonsURL.path) {
                    throw NSError(domain: "Leksika.Store", code: 2, userInfo: [NSLocalizedDescriptionKey: "Сначала необходимо сохранить тексты. Прежние данные не изменены."])
                }
                // One immutable pre-update copy. Failure prevents replacing existing data.
                let backup = url.deletingLastPathComponent().appendingPathComponent("Backups/before-1.1", isDirectory: true)
                let marker = backup.appendingPathComponent("complete")
                if !fm.fileExists(atPath: marker.path) {
                    try fm.createDirectory(at: backup, withIntermediateDirectories: true)
                    for source in [url, lessonsURL, grammarURL] where fm.fileExists(atPath: source.path) {
                        let copy = backup.appendingPathComponent(source.lastPathComponent)
                        if !fm.fileExists(atPath: copy.path) { try fm.copyItem(at: source, to: copy) }
                    }
                    try Data().write(to: marker, options: .atomic)
                }
                if destination == url {
                    if !backedUp, fm.fileExists(atPath: url.path) {
                        if fm.fileExists(atPath: prevURL.path) { try fm.removeItem(at: prevURL) }
                        try fm.copyItem(at: url, to: prevURL)
                        backedUp = true
                    }
                    dailyCopy()
                }
                try data.write(to: destination, options: .atomic)
            }
            completion?(result)
        }
    }
}
