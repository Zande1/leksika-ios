import Foundation
let fm = FileManager.default
let root = URL(fileURLWithPath: ProcessInfo.processInfo.environment["LEKSIKA_TEST_DIR"]!)
try fm.createDirectory(at: root, withIntermediateDirectories: true)
defer { try? fm.removeItem(at: root) }
let old = #"{"v":2,"words":{"keep":{"k":"keep","reps":3}},"lessons":{"book":{"text":"Original text"}},"prog":{"book":{"pos":10}}}"#
try Data(old.utf8).write(to: Store.url)
try Data(#"{"items":{"old":{"box":3}}}"#.utf8).write(to: Store.grammarURL)
func waitSave(_ action: (@escaping (Result<Void, Error>) -> Void) -> Void) -> Result<Void, Error> {
    let signal = DispatchSemaphore(value: 0)
    var outcome: Result<Void, Error>!
    action { result in outcome = result; signal.signal() }
    precondition(signal.wait(timeout: .now() + 10) == .success)
    return outcome
}
try waitSave { Store.saveLessons(#"{"book":{"text":"Original text"}}"#, completion: $0) }.get()
let updated = #"{"v":3,"words":{"keep":{"k":"keep","reps":30}},"kn":{},"prog":{"book":{"pos":200}},"days":{},"reviewSession":{"q":["keep"],"i":0}}"#
try waitSave { Store.save(updated, completion: $0) }.get()
precondition(Store.loadValidJSON() == updated)
let all = try Store.loadAll()
precondition(((all["data"] as? [String: Any])?["prog"] as? [String: Any]) != nil)
let copy = try String(contentsOf: root.appendingPathComponent("Backups/before-1.1/leksika.json"), encoding: .utf8)
precondition(copy == old, "Pre-update backup lost old progress")
let grammar = Store.loadGrammarJSON()
precondition(grammar?.contains("old") == true)
switch waitSave({ Store.save("broken JSON", completion: $0) }) {
case .success: preconditionFailure("Invalid JSON replaced existing data")
case .failure: break
}
precondition(Store.loadValidJSON() == updated, "Failed save changed valid data")
try Data("damaged".utf8).write(to: Store.url)
precondition(Store.loadValidJSON() == old, "Previous compatible file unavailable")
try Data("damaged".utf8).write(to: Store.prevURL)
do { _ = try Store.loadAll(); preconditionFailure("Corrupted files silently reset progress") } catch { }
print("Native persistence checks passed: legacy data, pre-update backup, fresh files, invalid write protection, fallback, corruption protection")
