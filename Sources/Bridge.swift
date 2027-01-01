import CryptoKit
import UIKit
import WebKit
import AVFoundation
import NaturalLanguage
import Translation
import MediaPlayer
import Speech

/// Messages from the page: window.webkit.messageHandlers.native.postMessage({id, type, data}).
/// Replies go back through window.__nb(id, ok, value).
@MainActor
final class Bridge: NSObject, WKScriptMessageHandler, WKNavigationDelegate, WKUIDelegate {
    weak var web: WKWebView?
    let translator: Translator
    let services = Services()
    let speaker = Speaker()
    let voiceRecorder = VoiceRecorder()
    private var readerQueue = 0
    // Never stop the reader's synthesizer or replace its buffered audio for a lookup.
    private let wordSynth = AVSpeechSynthesizer()
    private var wordPlayer: AVAudioPlayer?
    private var wordTask: Task<Void, Never>?

    private func stopWord() {
        wordTask?.cancel()
        wordTask = nil
        wordPlayer?.stop()
        wordPlayer = nil
        wordSynth.stopSpeaking(at: .immediate)
    }

    private func readerWord(_ data: [String: Any]) {
        guard readerQueue > 0, services.readerPaused, !voiceRecorder.isRecording,
              (data["queue"] as? NSNumber)?.intValue == readerQueue,
              let text = data["text"] as? String, !text.isEmpty else { return }
        stopWord()
        let queue = readerQueue
        let rate = SpeechTiming(data).rate
        if data["tts"] as? String != "Kokoro" {
            wordSynth.speak(speaker.utterance(text, rate: rate, voiceId: data["voice"] as? String))
            return
        }
        wordTask = Task { [weak self] in
            guard let self, !Task.isCancelled else { return }
            do {
                let audio = try await services.audio(text, data)
                guard !Task.isCancelled, readerQueue == queue, services.readerPaused else { return }
                let player = try AVAudioPlayer(data: audio)
                player.enableRate = true
                player.rate = Float(rate)
                wordPlayer = player
                if player.play() { return }
            } catch {}
            if !Task.isCancelled, readerQueue == queue, services.readerPaused {
                web?.evaluateJavaScript("if(window.__spk?.wordFailed) window.__spk.wordFailed(\(queue))", completionHandler: nil)
            }
        }
    }

    init(translator: Translator) {
        self.translator = translator
        super.init()
        // Listening goes on with the screen locked: the page is spoken from a native queue and
        // progress is reported back to the page as it plays.
        speaker.onSentence = { [weak self] i in
            guard let self, self.readerQueue > 0 else { return }
            self.web?.evaluateJavaScript("window.__spk?.onSent(\(i),\(self.readerQueue),'Apple')")
        }
        speaker.onQueueEnd = { [weak self] done in
            guard let self, self.readerQueue > 0 else { return }
            let token = self.readerQueue
            self.stopWord()
            self.readerQueue = 0
            self.web?.evaluateJavaScript("window.__spk?.onEnd(\(done),\(token))")
        }
    }

    func userContentController(_ userContentController: WKUserContentController,
                               didReceive message: WKScriptMessage) {
        guard let body = message.body as? [String: Any],
              let type = body["type"] as? String else { return }
        let id = (body["id"] as? NSNumber)?.intValue ?? 0
        let data = body["data"] as? [String: Any] ?? [:]

        switch type {
        case "readerWord":
            readerWord(data)
        case "stopWord":
            if (data["queue"] as? NSNumber)?.intValue == readerQueue { stopWord() }
        case "vault", "serviceInfo", "chatAPI", "clearMedia", "preload":
            guard message.frameInfo.isMainFrame, message.frameInfo.request.url?.host == "local",
                  message.frameInfo.request.url?.scheme == "app" else { break }
            if type == "vault" {
                guard let name = data["name"] as? String, Vault.names.contains(name),let vc = topViewController() else { break }
                let alert = UIAlertController(title:name,message:"Ключ хранится в связке ключей iOS на этом устройстве.",preferredStyle:.alert)
                alert.addTextField { f in f.isSecureTextEntry = true; f.placeholder = "API key"; f.autocapitalizationType = .none; f.autocorrectionType = .no }
                alert.addAction(UIAlertAction(title:"Отмена",style:.cancel) { _ in self.reply(id,true,false) })
                alert.addAction(UIAlertAction(title:"Удалить ключ",style:.destructive) { _ in self.reply(id,Vault.save(name,""),true) })
                alert.addAction(UIAlertAction(title:"Сохранить",style:.default) { [weak alert] _ in
                    let key = alert?.textFields?.first?.text?.trimmingCharacters(in:.whitespacesAndNewlines) ?? ""
                    self.reply(id,!key.isEmpty && Vault.save(name,key),true)
                })
                vc.present(alert,animated:true)
            } else if type == "serviceInfo" {
                reply(id,true,["keys":Vault.names.filter { Vault.read($0) != nil },"usage":services.usage()] as [String:Any])
            } else if type == "clearMedia" {
                services.clear(); reply(id,true,true)
            } else {
                Task {
                    do {
                        if type == "preload" {
                            _ = try await services.audio(data["text"] as? String ?? "",data,alternate:data["alternate"] as? Bool ?? false)
                            reply(id,true,true)
                        } else {
                            let result = try await services.chat(data)
                            reply(id,true,result)
                        }
                    } catch { reply(id,false,["message":error.localizedDescription]) }
                }
            }
        case "bookDigest", "bookFiles":
            guard message.frameInfo.isMainFrame, message.frameInfo.request.url?.host == "local",
                  message.frameInfo.request.url?.scheme == "app",
                  let text = data["text"] as? String else { break }
            let revision = data["revision"] as? String ?? ""
            let write = data["write"] as? Bool ?? false
            BookFiles.queue.async { [weak self] in
                do {
                    let result: String
                    if type == "bookDigest" {
                        result = SHA256.hash(data: Data(text.utf8)).map { String(format: "%02x", $0) }.joined()
                    } else {
                        let root = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0]
                        result = try BookFiles.process(root: root.appendingPathComponent("BookCache-v1"),
                                                       revision: revision, json: text, write: write)
                    }
                    Task { @MainActor in self?.reply(id, true, result) }
                } catch {
                    Task { @MainActor in self?.reply(id, false, ["message": "Кэш книги недоступен"]) }
                }
            }
        case "load":
            do { reply(id, true, try Store.loadAll()) }
            catch { reply(id, false, ["message": error.localizedDescription]) }

        case "save", "saveLessons", "saveGrammar":
            guard let text = body["data"] as? String else {
                reply(id, false, ["message": "Некорректные данные сохранения"]); break
            }
            let completion: (Result<Void, Error>) -> Void = { [weak self] result in
                Task { @MainActor in
                    switch result {
                    case .success: self?.reply(id, true, true)
                    case .failure(let error):
                        if id == 0 { self?.web?.evaluateJavaScript("window.__saveFailed&&window.__saveFailed()") }
                        self?.reply(id, false, ["message": error.localizedDescription])
                    }
                }
            }
            if type == "save" { Store.save(text, completion: completion) }
            else if type == "saveLessons" { Store.saveLessons(text, completion: completion) }
            else { Store.saveGrammar(text, completion: completion) }

        case "voices":
            reply(id, true, speaker.voices())

        case "lemmas":
            // Dictionary forms for a batch of [word, sentence] pairs, found on the device.
            let items = data["items"] as? [[String]] ?? []
            let found: [String] = items.map { pair in
                Lemma.of(pair.first ?? "", in: pair.count > 1 ? pair[1] : "")
            }
            reply(id, true, found)

        case "speak":
            // Speech during a recording would end up in the answer.
            if voiceRecorder.isRecording { reply(id, false, ["code": "recording"]); break }
            let text = data["text"] as? String ?? ""
            let rate = (data["rate"] as? NSNumber)?.doubleValue ?? 0.9
            stopWord()
            readerQueue = 0
            services.stop()
            speaker.stop()
            let finish: (Bool) -> Void = { [weak self] finished in
                self?.reply(id, finished, finished ? true : ["code": "cancelled"])
            }
            if let tts = data["tts"] as? String, tts != "Apple" {
                services.play([(0,text)],data,onStart:{ _ in }) { [weak self] _,err in
                    guard let self else { return }
                    if err is CancellationError { finish(false); return }
                    if let err {
                        self.warn(err)
                        self.speaker.speak(text:text,rate:rate,voiceId:data["voice"] as? String,done:finish)
                    } else { finish(true) }
                }
            } else { speaker.speak(text:text,rate:rate,voiceId:data["voice"] as? String,done:finish) }

        case "pauseReader", "resumeReader":
            guard readerQueue > 0, (data["queue"] as? NSNumber)?.intValue == readerQueue else { break }
            let paused = type == "pauseReader"
            if !paused { stopWord() }
            services.pauseReader(paused)
            speaker.pauseReader(paused)

        case "stop":
            stopWord()
            readerQueue = 0
            services.stop()
            speaker.stop()

        case "speechProgress":
            guard readerQueue > 0, (data["queue"] as? NSNumber)?.intValue == readerQueue,
                  services.advancing() || speaker.advancing else { break }
            web?.evaluateJavaScript("window.__spk?.onPulse(\(readerQueue))")

        case "setSpeechGap":
            guard readerQueue > 0, (data["queue"] as? NSNumber)?.intValue == readerQueue else { break }
            let seconds = SpeechTiming(data).gap
            services.setGap(seconds)
            speaker.interval.update(seconds)

        case "speakQueue":
            if voiceRecorder.isRecording { break }
            let raw = data["items"] as? [[String: Any]] ?? []
            let items: [(Int, String)] = raw.compactMap { item in
                guard let i = (item["i"] as? NSNumber)?.intValue, let t = item["text"] as? String else { return nil }
                return (i, t)
            }
            stopWord()
            readerQueue = 0
            services.stop()
            speaker.stop()
            readerQueue = (data["queue"] as? NSNumber)?.intValue ?? 0
            let queueID = readerQueue
            var settings = data
            let fallback: (Int) -> Void = { [weak self] index in
                guard self?.readerQueue == queueID else { return }
                if data["tts"] as? String != "Apple", let latest = self?.services.interval.seconds {
                    settings["gap"] = latest
                }
                let voiceID = data["voice"] as? String
                if voiceID.flatMap({ AVSpeechSynthesisVoice(identifier: $0) }) == nil,
                   AVSpeechSynthesisVoice(language: "en-US") == nil {
                    self?.web?.evaluateJavaScript("window.__spk?.onNoVoice?.(\(queueID))")
                    self?.speaker.onQueueEnd?(false)
                    return
                }
                self?.speaker.speakQueue(Array(items.dropFirst(index)),rate:data["rate"] as? Double ?? 0.9,
                    voiceId:data["voice"] as? String, timing:SpeechTiming(settings),
                    title:data["title"] as? String ?? "Лексика", paused:self?.services.readerPaused == true)
            }
            if let tts = data["tts"] as? String, tts != "Apple" {
                let engine = tts == "Kokoro" ? "Kokoro" : "Онлайн"
                services.play(items,data,onStart:{ [weak self] i in
                    guard let self, self.readerQueue == queueID else { return }
                    self.web?.evaluateJavaScript("window.__spk?.onSent(\(i),\(queueID),'\(engine)')")
                }) { [weak self] i,err in
                    guard self?.readerQueue == queueID else { return }
                    if err is CancellationError { self?.speaker.onQueueEnd?(false) }
                    else if err != nil {
                        self?.web?.evaluateJavaScript("window.__spk?.onFallback?.(\(queueID))")
                        fallback(i)
                    }
                    else { self?.speaker.onQueueEnd?(true) }
                }
            } else { fallback(0) }

        case "translate":
            let text = data["text"] as? String ?? ""
            let ctx = data["ctx"] as? String ?? ""
            let isPhrase = (data["isPhrase"] as? Bool) ?? false
            Task { @MainActor in
                do {
                    let result = try await self.translateWord(text, context: ctx, isPhrase: isPhrase)
                    self.reply(id, true, result)
                } catch {
                    self.reply(id, false, ["code": "translate_failed", "message": error.localizedDescription])
                }
            }

        // Speaking practice: record an answer, then give back what was said as text.
        case "recStart":
            stopWord()
            readerQueue = 0
            services.stop()
            speaker.stop()
            Task { @MainActor in
                do {
                    try await self.voiceRecorder.start()
                    self.reply(id, true, ["ok": true])
                } catch {
                    self.reply(id, false, ["code": "rec_failed", "message": error.localizedDescription])
                }
            }

        case "recStop":
            Task { @MainActor in
                let r = await self.voiceRecorder.stop()
                self.reply(id, true, ["text": r.text, "seconds": r.seconds, "reason": r.reason])
            }

        case "recPlay":
            stopWord()
            readerQueue = 0
            services.stop()
            speaker.stop()
            let played = voiceRecorder.play()
            reply(id, played, played ? ["ok": true] : ["code": "no_recording"])

        case "translateSentence":
            let text = data["text"] as? String ?? ""
            Task { @MainActor in
                do {
                    let tr = try await self.translateSentence(text)
                    self.reply(id, true, ["tr": tr])
                } catch {
                    self.reply(id, false, ["code": "translate_failed", "message": error.localizedDescription])
                }
            }

        case "claude":
            let prompt = data["prompt"] as? String ?? ""
            let shortcut = data["shortcut"] as? String ?? "Лексика Claude"
            Task { @MainActor in self.askClaude(id: id, prompt: prompt, shortcut: shortcut) }

        case "share":
            share(filename: data["filename"] as? String ?? "leksika.txt",
                  text: data["data"] as? String ?? "", id: id)

        default:
            reply(id, false, ["code": "unknown"])
        }
    }

    // MARK: Claude through the Shortcuts app
    //
    // The app runs the user's shortcut (an "Ask Claude" action followed by "Stop and Output") with the prompt
    // as its input. Shortcuts opens leksika://claude/ok?id=…&result=… when it finishes; the answer counts
    // towards the user's own Claude plan.

    private static let strict: CharacterSet = {
        var set = CharacterSet.alphanumerics
        set.insert(charactersIn: "-._~")
        return set
    }()

    private func warn(_ error: Error) {
        web?.callAsyncJavaScript("toast(reason + ' · включён голос Apple')",arguments:["reason":error.localizedDescription],in:nil,in:.page,completionHandler:nil)
    }

    private func encode(_ value: String) -> String {
        value.addingPercentEncoding(withAllowedCharacters: Bridge.strict) ?? ""
    }

    @MainActor
    private func askClaude(id: Int, prompt: String, shortcut: String) {
        let back = "leksika://claude"
        let parts = [
            "name=" + encode(shortcut),
            "input=text",
            "text=" + encode(prompt),
            "x-success=" + encode("\(back)/ok?id=\(id)"),
            "x-error=" + encode("\(back)/error?id=\(id)"),
            "x-cancel=" + encode("\(back)/cancel?id=\(id)"),
        ]
        guard let url = URL(string: "shortcuts://x-callback-url/run-shortcut?" + parts.joined(separator: "&")) else {
            reply(id, false, ["code": "bad_prompt"])
            return
        }
        UIApplication.shared.open(url) { [weak self] opened in
            if !opened { self?.reply(id, false, ["code": "no_shortcuts"]) }
        }
    }

    @MainActor
    func handleOpen(_ url: URL) {
        guard url.scheme == "leksika", url.host == "claude",
              let items = URLComponents(url: url, resolvingAgainstBaseURL: false)?.queryItems,
              let id = Int(items.first(where: { $0.name == "id" })?.value ?? "") else { return }
        let value = { (name: String) in items.first(where: { $0.name == name })?.value ?? "" }
        switch url.path {
        case "/ok":
            let answer = value("result")
            if answer.isEmpty {
                reply(id, false, ["code": "empty"])
            } else {
                reply(id, true, answer)
            }
        case "/cancel":
            reply(id, false, ["code": "cancelled_shortcut"])
        default:
            reply(id, false, ["code": "shortcut_error", "message": value("errorMessage")])
        }
    }

    private func reply(_ id: Int, _ ok: Bool, _ value: Any) {
        guard id != 0 else { return }
        let payload = (try? JSONSerialization.data(withJSONObject: ["v": value]))
            .flatMap { String(data: $0, encoding: .utf8) } ?? "{\"v\":null}"
        web?.evaluateJavaScript("window.__nb(\(id),\(ok ? "true" : "false"),(\(payload)).v)")
    }

    private var checkpointTask: UIBackgroundTaskIdentifier = .invalid
    func checkpoint() {
        guard checkpointTask == .invalid else { return }
        checkpointTask = UIApplication.shared.beginBackgroundTask(withName: "Сохранение прогресса") { [weak self] in
            self?.finishCheckpoint()
        }
        // JS submits current state, including the currently visible sentence.
        web?.callAsyncJavaScript("return await window.__flushState?.()", arguments: [:], in: nil, in: .page) { [weak self] _ in
            Store.flush { DispatchQueue.main.async { self?.finishCheckpoint() } }
        }
    }
    private func finishCheckpoint() {
        guard checkpointTask != .invalid else { return }
        UIApplication.shared.endBackgroundTask(checkpointTask)
        checkpointTask = .invalid
    }
    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
        // The new document obtains fresh files through load, never a startup snapshot.
        webView.reload()
    }

    // MARK: Translation

    private func translateWord(_ text: String, context: String, isPhrase: Bool) async throws -> [String: Any] {
        let lemma = isPhrase ? "" : Lemma.of(text, in: context)
        let pos = isPhrase ? "" : WordClass.of(text, in: context)
        // The same word in the same role is answered from the cache: no network, works offline.
        let cacheKey = (isPhrase ? "p|" : "w|") + text.lowercased() + "|" + pos
        if let hit = TranslationCache.shared.get(cacheKey), let tr = hit["tr"], !tr.isEmpty {
            return ["tr": tr, "lemma": hit["lemma"] ?? lemma, "pos": pos, "ipa": hit["ipa"] ?? "", "note": ""]
        }

        var a: String?
        var g: GoogleResult?
        if isPhrase {
            // A phrase needs one translation: the on-device one first, the network only if it fails.
            a = try? await withTimeout(4) { try await self.translator.translate(text) }
            if (a ?? "").isEmpty { g = try? await Google.translate(text, dictionary: false) }
        } else {
            // A single word needs dictionary meanings by part of speech, which only the online
            // dictionary gives, so both are asked at once.
            async let apple: String? = try? await withTimeout(4) { try await self.translator.translate(text) }
            async let google: GoogleResult? = try? await Google.translate(text, dictionary: true)
            a = await apple
            g = await google
        }

        // Dictionary meanings of the same part of speech as in the sentence come first,
        // so a verb in the text is not explained with adjectives and nouns.
        var ordered: [String] = []
        if !pos.isEmpty, let entry = g?.byPos.first(where: { $0.pos == pos }) {
            ordered.append(contentsOf: entry.terms.prefix(3))
        }
        if ordered.isEmpty {
            ordered = [a, g?.main].compactMap { $0 }
            if !isPhrase { ordered.append(contentsOf: g?.alternatives ?? []) }
        }
        // A phrase gets one translation: two machine versions of the same phrase are noise.
        let limit = isPhrase ? 1 : 3
        var options: [String] = []
        var seen = Set<String>()
        for candidate in ordered {
            let t = candidate.trimmingCharacters(in: .whitespacesAndNewlines)
            let key = t.lowercased()
            if t.isEmpty || seen.contains(key) || key == text.lowercased() { continue }
            seen.insert(key)
            options.append(t)
            if options.count == limit { break }
        }
        if options.isEmpty { throw TranslateFailure(reason: await Self.failureReason()) }
        let ipa = isPhrase ? "" : await self.transcription(of: lemma.isEmpty ? text : lemma)
        let tr = options.joined(separator: ", ")
        // Cached only when the dictionary answered (or for phrases), so an offline one-word
        // fallback is not kept forever in place of the fuller dictionary entry.
        if isPhrase || g != nil {
            TranslationCache.shared.set(cacheKey, ["tr": tr, "lemma": lemma, "ipa": ipa])
        }
        return ["tr": tr, "lemma": lemma, "pos": pos, "ipa": ipa, "note": ""]
    }

    /// Transcription is looked up once per word and then kept.
    private func transcription(of word: String) async -> String {
        let key = "i|" + word.lowercased()
        if let hit = TranslationCache.shared.get(key)?["ipa"] { return hit }
        guard let ipa = try? await withTimeout(3, { try await Phonetics.of(word) }) else { return "" }
        TranslationCache.shared.set(key, ["ipa": ipa])
        return ipa
    }

    private func translateSentence(_ text: String) async throws -> String {
        if let a = try? await withTimeout(10, { try await self.translator.translate(text) }), !a.isEmpty {
            return a
        }
        do {
            let g = try await Google.translate(text, dictionary: false)
            return g.main
        } catch {
            throw TranslateFailure(reason: await Self.failureReason())
        }
    }

    /// Why nothing could be translated, in words the reader can act on.
    private static func failureReason() async -> String {
        let status = await LanguageAvailability().status(
            from: Locale.Language(identifier: "en"), to: Locale.Language(identifier: "ru"))
        switch status {
        case .installed:
            return "Не получилось перевести. Попробуй ещё раз."
        case .supported:
            return "Нет интернета, а офлайн-перевод ещё не загружен. Подключись к сети или скачай языки English и Russian в приложении «Перевод» (Настройки → Перевод → Загруженные языки)."
        default:
            return "Офлайн-перевод с английского на русский на этом устройстве недоступен, а интернета нет. Подключись к сети."
        }
    }

    // MARK: Share / save files

    private func share(filename: String, text: String, id: Int) {
        let safeName = filename.replacingOccurrences(of: "/", with: "-")
        let url = FileManager.default.temporaryDirectory.appendingPathComponent(safeName)
        do { try text.data(using: .utf8)?.write(to: url, options: .atomic) } catch {
            reply(id, false, ["code": "write_failed"]); return
        }
        let vc = UIActivityViewController(activityItems: [url], applicationActivities: nil)
        vc.completionWithItemsHandler = { [weak self] _, completed, _, _ in
            self?.reply(id, completed, completed ? true : ["code": "declined"])
        }
        if let pop = vc.popoverPresentationController, let w = web {
            pop.sourceView = w
            pop.sourceRect = CGRect(x: w.bounds.midX, y: w.bounds.midY, width: 1, height: 1)
        }
        // Without a free screen to show the sheet on, answer now so the page doesn't wait forever.
        guard let top = topViewController(), top.presentedViewController == nil, !top.isBeingDismissed else {
            reply(id, false, ["code": "no_presenter"]); return
        }
        top.present(vc, animated: true)
    }

    private func topViewController() -> UIViewController? {
        let root = UIApplication.shared.connectedScenes
            .compactMap { ($0 as? UIWindowScene)?.keyWindow }
            .first?.rootViewController
        var top = root
        while let presented = top?.presentedViewController { top = presented }
        return top
    }

    // MARK: Links open in Safari

    func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction) async -> WKNavigationActionPolicy {
        guard let url = navigationAction.request.url else { return .allow }
        if ["app", "about", "blob", "data"].contains(url.scheme ?? "") { return .allow }
        if navigationAction.navigationType == .linkActivated || navigationAction.targetFrame == nil {
            await UIApplication.shared.open(url)
            return .cancel
        }
        return .allow
    }

    func webView(_ webView: WKWebView, createWebViewWith configuration: WKWebViewConfiguration,
                 for navigationAction: WKNavigationAction, windowFeatures: WKWindowFeatures) -> WKWebView? {
        if let url = navigationAction.request.url { UIApplication.shared.open(url) }
        return nil
    }
}

// MARK: - Speech (uses every installed voice, including Premium / Enhanced)

@MainActor
final class Speaker: NSObject, AVSpeechSynthesizerDelegate {
    private let synth = AVSpeechSynthesizer()
    private var callbacks: [ObjectIdentifier: (Bool) -> Void] = [:]
    /// Utterances of the current page queue and the sentence index each one belongs to.
    private var queued: [ObjectIdentifier: Int] = [:]
    private var remaining: [(Int, AVSpeechUtterance)] = []
    private var gapJob: Task<Void, Never>?
    private var held = false
    private var activePart: AVSpeechUtterance?
    private var wordStart: Int?
    private var deferredNext = false

    func pauseReader(_ value: Bool) {
        guard held != value else { return }
        held = value
        interval.setPaused(value)
        if value {
            if activePart != nil { synth.pauseSpeaking(at: .immediate) }
            return
        }
        if deferredNext { deferredNext = false; speakNext(); return }
        guard let part = activePart else { return }
        // AVSpeechSynthesizer has no seek. Only restart at an actual delegate
        // range for this utterance. Discard its old completion before stopping.
        if synth.isPaused, let start = wordStart, start > 0,
           let index = queued.removeValue(forKey: ObjectIdentifier(part)) {
            let tail = AVSpeechUtterance(string: (part.speechString as NSString).substring(from: start))
            tail.voice = part.voice
            tail.rate = part.rate
            synth.stopSpeaking(at: .immediate)
            remaining.append((index,tail))
            speakNext()
        } else {
            synth.continueSpeaking()
        }
    }

    nonisolated func speechSynthesizer(_ synthesizer: AVSpeechSynthesizer,
        willSpeakRangeOfSpeechString range: NSRange, utterance: AVSpeechUtterance) {
        let key = ObjectIdentifier(utterance)
        let text = utterance.speechString
        guard let r = Range(range, in: text), !r.isEmpty,
              text[r].contains(where: { $0.isLetter || $0.isNumber }) else { return }
        Task { @MainActor in
            if !self.held, self.queued[key] != nil { self.wordStart = range.location }
        }
    }
    let interval = SpeechInterval()
    var advancing: Bool { !queued.isEmpty && synth.isSpeaking && !synth.isPaused }
    var onSentence: ((Int) -> Void)?
    var onQueueEnd: ((Bool) -> Void)?

    override init() {
        super.init()
        synth.delegate = self
        let center = MPRemoteCommandCenter.shared()
        center.pauseCommand.addTarget { [weak self] _ in
            guard let self, self.synth.isSpeaking else { return .commandFailed }
            self.synth.pauseSpeaking(at: .word)
            return .success
        }
        center.playCommand.addTarget { [weak self] _ in
            guard let self, self.synth.isPaused else { return .commandFailed }
            self.synth.continueSpeaking()
            return .success
        }
        center.togglePlayPauseCommand.addTarget { [weak self] _ in
            guard let self else { return .commandFailed }
            if self.synth.isPaused { self.synth.continueSpeaking() } else if self.synth.isSpeaking { self.synth.pauseSpeaking(at: .word) } else { return .commandFailed }
            return .success
        }
        // .playback lets speech play even when the silent switch is on.
        try? AVAudioSession.sharedInstance().setCategory(.playback, mode: .spokenAudio, options: [.duckOthers])
    }

    func voices() -> [[String: Any]] {
        AVSpeechSynthesisVoice.speechVoices()
            .filter { $0.language.hasPrefix("en") && !$0.voiceTraits.contains(.isNoveltyVoice) }
            .map { v in
                let q: Int
                switch v.quality {
                case .premium: q = 3
                case .enhanced: q = 2
                default: q = 0
                }
                return ["id": v.identifier, "name": v.name, "lang": v.language, "q": q]
            }
    }

    func speak(text: String, rate: Double, voiceId: String?, done: @escaping (Bool) -> Void) {
        if synth.isSpeaking || synth.isPaused { synth.stopSpeaking(at: .immediate) }
        try? AVAudioSession.sharedInstance().setActive(true)
        let u = AVSpeechUtterance(string: text)
        let r = AVSpeechUtteranceDefaultSpeechRate * Float(rate)
        u.rate = min(max(r, AVSpeechUtteranceMinimumSpeechRate), AVSpeechUtteranceMaximumSpeechRate)
        if let id = voiceId, let v = AVSpeechSynthesisVoice(identifier: id) {
            u.voice = v
        } else {
            u.voice = AVSpeechSynthesisVoice(language: "en-US")
        }
        callbacks[ObjectIdentifier(u)] = done
        synth.speak(u)
    }

    func stop() {
        held = false
        deferredNext = false
        activePart = nil
        wordStart = nil
        interval.setPaused(false)
        // An old didCancel must not end a newly started Kokoro queue.
        queued.removeAll()
        remaining.removeAll()
        gapJob?.cancel()
        gapJob = nil
        synth.stopSpeaking(at: .immediate)
    }

    fileprivate func utterance(_ text: String, rate: Double, voiceId: String?) -> AVSpeechUtterance {
        let u = AVSpeechUtterance(string: text)
        let r = AVSpeechUtteranceDefaultSpeechRate * Float(rate)
        u.rate = min(max(r, AVSpeechUtteranceMinimumSpeechRate), AVSpeechUtteranceMaximumSpeechRate)
        if let id = voiceId, let v = AVSpeechSynthesisVoice(identifier: id) {
            u.voice = v
        } else {
            u.voice = AVSpeechSynthesisVoice(language: "en-US")
        }
        return u
    }

    /// Apple speech, including fallback, follows the same gap and repeat
    /// settings as Kokoro. No delay is derived from the number of words.
    func speakQueue(_ items: [(Int, String)], rate: Double, voiceId: String?, timing: SpeechTiming, title: String, paused: Bool = false) {
        stop()
        pauseReader(paused)
        guard !items.isEmpty else { onQueueEnd?(true); return }
        try? AVAudioSession.sharedInstance().setCategory(.playback, mode: .spokenAudio)
        try? AVAudioSession.sharedInstance().setActive(true)
        MPNowPlayingInfoCenter.default().nowPlayingInfo = [MPMediaItemPropertyTitle: title,
                                                           MPMediaItemPropertyArtist: "Лексика"]
        interval.update(timing.gap)
        for item in items.reversed() {
            for _ in 0..<timing.passes {
                remaining.append((item.0, utterance(item.1, rate: rate, voiceId: voiceId)))
            }
        }
        speakNext()
    }

    private func speakNext() {
        if held { deferredNext = true; return }
        guard let (index, part) = remaining.popLast() else { onQueueEnd?(true); return }
        activePart = part
        wordStart = nil
        queued[ObjectIdentifier(part)] = index
        synth.speak(part)
    }

    private func finishedPart() {
        if remaining.isEmpty || interval.seconds == 0 { speakNext(); return }
        let ended = ContinuousClock.now
        gapJob = Task { [weak self] in
            guard let self else { return }
            do { try await self.interval.wait(since: ended) } catch { return }
            if !Task.isCancelled { self.speakNext() }
        }
    }

    nonisolated func speechSynthesizer(_ synthesizer: AVSpeechSynthesizer, didStart utterance: AVSpeechUtterance) {
        let key = ObjectIdentifier(utterance)
        Task { @MainActor in
            if let i = self.queued[key] {
                if self.held { self.synth.pauseSpeaking(at: .immediate) }
                self.onSentence?(i)
            }
        }
    }

    nonisolated func speechSynthesizer(_ synthesizer: AVSpeechSynthesizer, didFinish utterance: AVSpeechUtterance) {
        let key = ObjectIdentifier(utterance)
        Task { @MainActor in
            self.callbacks.removeValue(forKey: key)?(true)
            if self.queued.removeValue(forKey: key) != nil { self.activePart = nil; self.finishedPart() }
        }
    }

    nonisolated func speechSynthesizer(_ synthesizer: AVSpeechSynthesizer, didCancel utterance: AVSpeechUtterance) {
        let key = ObjectIdentifier(utterance)
        Task { @MainActor in
            self.callbacks.removeValue(forKey: key)?(false)
            if self.queued.removeValue(forKey: key) != nil {
                self.remaining.removeAll()
                self.queued.removeAll()
                self.onQueueEnd?(false)
            }
        }
    }
}

// MARK: - Speaking practice (recording + speech-to-text)

/// What came out of a recording: the text, how long it was, and why the text is empty if it is.
struct Transcript: Sendable {
    var text: String
    var reason: String
}

@MainActor
final class VoiceRecorder {
    private var recorder: AVAudioRecorder?
    private var player: AVAudioPlayer?
    /// A new file per recording, so a new answer never overwrites one that is still being transcribed.
    private var url = FileManager.default.temporaryDirectory.appendingPathComponent("speaking.m4a")
    private var transcribing = 0
    private var interruptions: NSObjectProtocol?

    var isRecording: Bool { recorder?.isRecording == true }

    init() {
        // A phone call or Siri pauses the recorder; carry on recording into the same file when it ends.
        interruptions = NotificationCenter.default.addObserver(forName: AVAudioSession.interruptionNotification,
                                                               object: nil, queue: .main) { [weak self] note in
            guard let raw = note.userInfo?[AVAudioSessionInterruptionTypeKey] as? UInt,
                  AVAudioSession.InterruptionType(rawValue: raw) == .ended else { return }
            MainActor.assumeIsolated {
                guard let self, let rec = self.recorder, !rec.isRecording else { return }
                try? AVAudioSession.sharedInstance().setActive(true)
                rec.record()
            }
        }
    }

    func start() async throws {
        let denied = "Нет доступа к микрофону. Разреши его: Настройки → Лексика → Микрофон."
        switch AVAudioApplication.shared.recordPermission {
        case .granted: break
        case .denied: throw TranslateFailure(reason: denied)
        default:
            guard await AVAudioApplication.requestRecordPermission() else { throw TranslateFailure(reason: denied) }
        }
        // Ask for speech recognition now, not after the answer.
        _ = await Transcriber.authorized()
        // After the awaits: a second tap or an orphaned recording is stopped here.
        recorder?.stop(); recorder = nil
        player?.stop(); player = nil
        let session = AVAudioSession.sharedInstance()
        try session.setCategory(.playAndRecord, mode: .default, options: [.defaultToSpeaker])
        try session.setActive(true)
        if transcribing == 0 { try? FileManager.default.removeItem(at: url) }
        url = FileManager.default.temporaryDirectory.appendingPathComponent("speaking-\(UUID().uuidString).m4a")
        let settings: [String: Any] = [
            AVFormatIDKey: Int(kAudioFormatMPEG4AAC),
            AVSampleRateKey: 44100,
            AVNumberOfChannelsKey: 1,
            AVEncoderAudioQualityKey: AVAudioQuality.high.rawValue,
        ]
        let rec = try AVAudioRecorder(url: url, settings: settings)
        // Hard cap of six minutes in case the page never asks to stop.
        guard rec.record(forDuration: 360) else {
            throw TranslateFailure(reason: "Не получилось начать запись.")
        }
        recorder = rec
    }

    func stop() async -> (text: String, seconds: Double, reason: String) {
        guard let rec = recorder else { return ("", 0, "not_recording") }
        let seconds = rec.currentTime
        rec.stop()
        recorder = nil
        // Let music or podcasts that the recording stopped play again.
        let session = AVAudioSession.sharedInstance()
        try? session.setActive(false, options: .notifyOthersOnDeactivation)
        try? session.setCategory(.playback, mode: .spokenAudio, options: [.duckOthers])
        let file = url
        transcribing += 1
        let t = (try? await withTimeout(90) { await Transcriber.text(of: file) }) ?? Transcript(text: "", reason: "timeout")
        transcribing -= 1
        if file != url { try? FileManager.default.removeItem(at: file) }
        return (t.text, seconds, t.reason)
    }

    /// Plays the last answer; false while recording or when there is nothing to play.
    func play() -> Bool {
        guard recorder == nil, FileManager.default.fileExists(atPath: url.path) else { return false }
        let session = AVAudioSession.sharedInstance()
        try? session.setCategory(.playback, mode: .spokenAudio, options: [.duckOthers])
        try? session.setActive(true)
        player?.stop()
        guard let p = try? AVAudioPlayer(contentsOf: url) else { return false }
        player = p
        return p.play()
    }
}

/// Used so a recognition callback that fires twice resumes the waiting task only once.
final class ResumeOnce: @unchecked Sendable {
    private let lock = NSLock()
    private var used = false
    func claim() -> Bool {
        lock.lock(); defer { lock.unlock() }
        if used { return false }
        used = true
        return true
    }
}

/// Joins the utterances of one recording. A new utterance is recognised by its first word starting
/// later than the current one's first word and the text no longer continuing the previous one.
final class UtteranceCollector: @unchecked Sendable {
    private let lock = NSLock()
    private var done: [String] = []
    private var current = ""
    private var start: TimeInterval = -1
    func update(_ t: SFTranscription) {
        lock.lock(); defer { lock.unlock() }
        let text = t.formattedString.trimmingCharacters(in: .whitespacesAndNewlines)
        let first = t.segments.first?.timestamp ?? 0
        if !current.isEmpty, first > start + 0.3,
           !text.lowercased().hasPrefix(String(current.lowercased().prefix(8))) {
            done.append(current)
        }
        if !text.isEmpty { current = text; start = first }
    }
    var text: String {
        lock.lock(); defer { lock.unlock() }
        return (done + (current.isEmpty ? [] : [current])).joined(separator: " ")
    }
}

/// Holds a recognition task so a timeout can cancel it.
final class RecognitionBox: @unchecked Sendable {
    private let lock = NSLock()
    private var task: SFSpeechRecognitionTask?
    private var cancelled = false
    func set(_ t: SFSpeechRecognitionTask) {
        lock.lock(); task = t; let c = cancelled; lock.unlock()
        if c { t.cancel() }
    }
    func cancel() {
        lock.lock(); cancelled = true; let t = task; lock.unlock()
        t?.cancel()
    }
}

enum Transcriber {
    static func authorized() async -> Bool {
        switch SFSpeechRecognizer.authorizationStatus() {
        case .authorized: return true
        case .denied, .restricted: return false
        default:
            return await withCheckedContinuation { (c: CheckedContinuation<Bool, Never>) in
                SFSpeechRecognizer.requestAuthorization { status in c.resume(returning: status == .authorized) }
            }
        }
    }

    /// English text of the recording. The phone's own model is tried first (offline, no length limit);
    /// when it is missing — common on a phone set to Russian — Apple's server is used (needs internet, about a minute of audio).
    static func text(of url: URL) async -> Transcript {
        guard await authorized() else { return Transcript(text: "", reason: "speech_denied") }
        guard let recognizer = SFSpeechRecognizer(locale: Locale(identifier: "en-US")) else {
            return Transcript(text: "", reason: "unavailable")
        }
        if recognizer.supportsOnDeviceRecognition, let t = await run(recognizer, url, onDevice: true), !t.isEmpty {
            return Transcript(text: t, reason: "")
        }
        guard recognizer.isAvailable else { return Transcript(text: "", reason: "unavailable") }
        if let t = await run(recognizer, url, onDevice: false) { return Transcript(text: t, reason: t.isEmpty ? "empty" : "") }
        return Transcript(text: "", reason: "failed")
    }

    /// nil when recognition failed.
    /// iOS splits a long recording into utterances at pauses and the final result carries only the last one,
    /// so partial results are watched and every finished utterance is kept.
    private static func run(_ recognizer: SFSpeechRecognizer, _ url: URL, onDevice: Bool) async -> String? {
        let request = SFSpeechURLRecognitionRequest(url: url)
        request.shouldReportPartialResults = true
        request.addsPunctuation = true
        request.requiresOnDeviceRecognition = onDevice
        let once = ResumeOnce(), box = RecognitionBox(), acc = UtteranceCollector()
        let result: String? = await withTaskCancellationHandler {
            await withCheckedContinuation { (c: CheckedContinuation<String?, Never>) in
                box.set(recognizer.recognitionTask(with: request) { result, error in
                    if let result {
                        acc.update(result.bestTranscription)
                        if result.isFinal, once.claim() { c.resume(returning: acc.text) }
                    }
                    if error != nil, once.claim() {
                        let t = acc.text
                        c.resume(returning: t.isEmpty ? nil : t)
                    }
                })
            }
        } onCancel: { box.cancel() }
        withExtendedLifetime(recognizer) {}
        return result
    }
}

// MARK: - Translation cache

struct TranslateFailure: LocalizedError {
    let reason: String
    var errorDescription: String? { reason }
}

/// Translations and transcriptions already looked up, kept between launches.
@MainActor
final class TranslationCache {
    static let shared = TranslationCache()
    private var map: [String: [String: String]] = [:]
    private let url: URL
    private var saveTask: Task<Void, Never>?

    private init() {
        let dir = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0]
        try? FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
        url = dir.appendingPathComponent("translations.json")
        if let data = try? Data(contentsOf: url),
           let saved = try? JSONSerialization.jsonObject(with: data) as? [String: [String: String]] {
            map = saved
        }
    }

    func get(_ key: String) -> [String: String]? { map[key] }

    func set(_ key: String, _ value: [String: String]) {
        if map.count > 20000 { map.removeAll() }
        map[key] = value
        saveTask?.cancel()
        saveTask = Task { [weak self] in
            try? await Task.sleep(nanoseconds: 2_000_000_000)
            guard !Task.isCancelled, let self else { return }
            if let data = try? JSONSerialization.data(withJSONObject: self.map) {
                try? data.write(to: self.url, options: .atomic)
            }
        }
    }
}

// MARK: - On-device translation (Apple Translation framework)

@MainActor
final class Translator {
    let configuration = TranslationSession.Configuration(
        source: Locale.Language(identifier: "en"),
        target: Locale.Language(identifier: "ru"))

    struct Job {
        let text: String
        let done: (Result<String, Error>) -> Void
    }

    private var continuation: AsyncStream<Job>.Continuation?
    private var queued: [Job] = []

    func translate(_ text: String) async throws -> String {
        try await withCheckedThrowingContinuation { (c: CheckedContinuation<String, Error>) in
            let job = Job(text: text) { c.resume(with: $0) }
            if let continuation { continuation.yield(job) } else { queued.append(job) }
        }
    }

    /// Called from .translationTask; processes jobs for as long as the session lives.
    func run(session: TranslationSession) async {
        let (stream, cont) = AsyncStream.makeStream(of: Job.self)
        continuation = cont
        for job in queued { cont.yield(job) }
        queued.removeAll()
        for await job in stream {
            do {
                let response = try await session.translate(job.text)
                job.done(.success(response.targetText))
            } catch {
                job.done(.failure(error))
            }
        }
        continuation = nil
    }
}

// MARK: - Online dictionary alternatives (fallback / extra meanings)

struct PosTerms: Sendable {
    let pos: String
    let terms: [String]
}

struct GoogleResult: Sendable {
    let main: String
    let alternatives: [String]
    let byPos: [PosTerms]
}

enum Google {
    static func translate(_ text: String, dictionary: Bool) async throws -> GoogleResult {
        var c = URLComponents(string: "https://translate.googleapis.com/translate_a/single")!
        var items = [URLQueryItem(name: "client", value: "gtx"),
                     URLQueryItem(name: "sl", value: "en"),
                     URLQueryItem(name: "tl", value: "ru"),
                     URLQueryItem(name: "dt", value: "t")]
        if dictionary { items.append(URLQueryItem(name: "dt", value: "bd")) }
        items.append(URLQueryItem(name: "q", value: text))
        c.queryItems = items
        var req = URLRequest(url: c.url!)
        req.timeoutInterval = 6
        let (data, _) = try await URLSession.shared.data(for: req)
        guard let arr = try JSONSerialization.jsonObject(with: data) as? [Any] else {
            throw URLError(.cannotParseResponse)
        }
        let main = ((arr.first as? [Any]) ?? [])
            .compactMap { ($0 as? [Any])?.first as? String }
            .joined()
        var alts: [String] = []
        var byPos: [PosTerms] = []
        if dictionary, arr.count > 1, let entries = arr[1] as? [Any] {
            for e in entries {
                if let e = e as? [Any], e.count > 1, let terms = e[1] as? [String] {
                    alts.append(contentsOf: terms.prefix(3))
                    if let name = e[0] as? String {
                        byPos.append(PosTerms(pos: name.lowercased(), terms: terms))
                    }
                }
            }
        }
        if main.isEmpty && alts.isEmpty { throw URLError(.cannotParseResponse) }
        return GoogleResult(main: main, alternatives: alts, byPos: byPos)
    }
}

// MARK: - Pronunciation (free dictionary)

enum Phonetics {
    static func of(_ word: String) async throws -> String {
        let w = word.lowercased().addingPercentEncoding(withAllowedCharacters: .urlPathAllowed) ?? word
        guard let url = URL(string: "https://api.dictionaryapi.dev/api/v2/entries/en/\(w)") else { return "" }
        let (data, _) = try await URLSession.shared.data(from: url)
        guard let entries = try JSONSerialization.jsonObject(with: data) as? [[String: Any]] else { return "" }
        for entry in entries {
            if let p = entry["phonetic"] as? String, !p.isEmpty { return p.trimmingCharacters(in: CharacterSet(charactersIn: "/[] ")) }
            for ph in entry["phonetics"] as? [[String: Any]] ?? [] {
                if let p = ph["text"] as? String, !p.isEmpty { return p.trimmingCharacters(in: CharacterSet(charactersIn: "/[] ")) }
            }
        }
        return ""
    }
}

// MARK: - Dictionary form (on-device)

enum Lemma {
    static func of(_ word: String, in context: String) -> String {
        let source = context.isEmpty ? word : context
        let tagger = NLTagger(tagSchemes: [.lemma])
        tagger.string = source
        var result = ""
        tagger.enumerateTags(in: source.startIndex..<source.endIndex, unit: .word, scheme: .lemma,
                             options: [.omitPunctuation, .omitWhitespace]) { tag, range in
            if source[range].lowercased() == word.lowercased() {
                result = tag?.rawValue ?? ""
                return false
            }
            return true
        }
        if result.isEmpty && !context.isEmpty { return of(word, in: "") }
        return result.lowercased()
    }
}

// MARK: - Part of speech in context (on-device)

enum WordClass {
    /// "noun", "verb", "adjective", "adverb", or "" when the tagger is not sure.
    static func of(_ word: String, in context: String) -> String {
        let source = context.isEmpty ? word : context
        let tagger = NLTagger(tagSchemes: [.lexicalClass])
        tagger.string = source
        var result = ""
        tagger.enumerateTags(in: source.startIndex..<source.endIndex, unit: .word, scheme: .lexicalClass,
                             options: [.omitPunctuation, .omitWhitespace]) { tag, range in
            if source[range].lowercased() == word.lowercased() {
                if tag == NLTag.noun { result = "noun" }
                else if tag == NLTag.verb { result = "verb" }
                else if tag == NLTag.adjective { result = "adjective" }
                else if tag == NLTag.adverb { result = "adverb" }
                return false
            }
            return true
        }
        return result
    }
}

// MARK: - Helpers

/// Returns the operation's result, or throws `.timedOut` after `seconds`, whichever comes first.
/// It does not wait for a stuck operation to finish (a task group would), so callers can fall back.
func withTimeout<T: Sendable>(_ seconds: Double, _ operation: @escaping @Sendable () async throws -> T) async throws -> T {
    let gate = OnceGate<T>()
    return try await withCheckedThrowingContinuation { (c: CheckedContinuation<T, Error>) in
        gate.arm(c)
        let work = Task {
            do { gate.finish(.success(try await operation())) } catch { gate.finish(.failure(error)) }
        }
        Task {
            try? await Task.sleep(nanoseconds: UInt64(seconds * 1_000_000_000))
            gate.finish(.failure(URLError(.timedOut)))
            // Lets the operation stop its own work (e.g. a speech-recognition task).
            work.cancel()
        }
    }
}

/// Resumes a continuation exactly once; later results are dropped.
final class OnceGate<T: Sendable>: @unchecked Sendable {
    private let lock = NSLock()
    private var continuation: CheckedContinuation<T, Error>?

    func arm(_ c: CheckedContinuation<T, Error>) {
        lock.lock(); continuation = c; lock.unlock()
    }

    func finish(_ result: Result<T, Error>) {
        lock.lock()
        let c = continuation
        continuation = nil
        lock.unlock()
        c?.resume(with: result)
    }
}
