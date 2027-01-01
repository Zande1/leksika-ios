import UIKit
import Security
import CryptoKit
import AVFoundation

struct ServiceError: LocalizedError {
    let message: String
    init(_ message: String) { self.message = message }
    var errorDescription: String? { message }
}

enum Vault {
    static let names = ["OpenAI","Gemini","DeepSeek","OpenRouter","Anthropic","ElevenLabs","Google Cloud"]
    static func query(_ name: String) -> [String:Any] {
        [kSecClass as String:kSecClassGenericPassword,kSecAttrService as String:"com.vladkul.leksika.keys",kSecAttrAccount as String:name]
    }
    static func read(_ name: String) -> String? {
        var q = query(name)
        q[kSecReturnData as String] = true
        var item: CFTypeRef?
        guard SecItemCopyMatching(q as CFDictionary,&item) == errSecSuccess, let d = item as? Data else { return nil }
        return String(data:d,encoding:.utf8)
    }
    static func save(_ name: String, _ key: String) -> Bool {
        let q = query(name) as CFDictionary
        if key.isEmpty { let s = SecItemDelete(q); return s == errSecSuccess || s == errSecItemNotFound }
        var values: [String:Any] = [kSecValueData as String:Data(key.utf8),kSecAttrAccessible as String:kSecAttrAccessibleWhenUnlockedThisDeviceOnly]
        let s = SecItemUpdate(q,values as CFDictionary)
        if s != errSecItemNotFound { return s == errSecSuccess }
        values.merge(query(name)) { a,_ in a }
        return SecItemAdd(values as CFDictionary,nil) == errSecSuccess
    }
}
private final class NoRedirect: NSObject, URLSessionTaskDelegate {
    func urlSession(_ session: URLSession, task: URLSessionTask, willPerformHTTPRedirection response: HTTPURLResponse, newRequest request: URLRequest, completionHandler: @escaping (URLRequest?) -> Void) { completionHandler(nil) }
}

@MainActor final class Services {
    typealias Dict = [String:Any]
    private let session = URLSession(configuration:.ephemeral,delegate:NoRedirect(),delegateQueue:nil)
    private let defaults = UserDefaults.standard
    private let queue = DispatchQueue(label:"local.kokoro",qos:.userInitiated)
    private var player: AVAudioPlayer?
    private var kokoro: KokoroPlayback?
    // A quick answer can arrive while the local grammar preview is rendering.
    // Both clients await the same clip instead of synthesizing it twice.
    private var rendering: [URL: Task<Data, Error>] = [:]
    private var job: Task<Void,Never>?
    private var generation = 0
    let interval = SpeechInterval()
    private var lastProgress: Double?
    func setGap(_ seconds: Double) {
        interval.update(seconds)
        kokoro?.setGap(interval.seconds)
    }
    func advancing() -> Bool {
        let point: Double
        if let position = kokoro?.cursor { point = Double(position) }
        else if let player, player.isPlaying { point = player.currentTime }
        else { return false }
        defer { lastProgress = point }
        return point > 0 && point != lastProgress
    }
    private var cache: URL { FileManager.default.urls(for:.cachesDirectory,in:.userDomainMask)[0].appendingPathComponent("Lessons-v1") }
    private func dates() -> [String] {
        let c = Calendar.current.dateComponents([.year,.month,.day],from:Date())
        let month = "spend.\(c.year!).\(c.month!)"
        return [month+".\(c.day!)",month]
    }
    func usage() -> [Double] { dates().map { defaults.double(forKey:$0) } }
    private func post(_ name:String,_ address:String,_ body:Dict,_ settings:Dict,_ estimate:Double) async throws -> Data {
        guard let key = Vault.read(name), !key.isEmpty else { throw ServiceError("Добавь ключ \(name)") }
        guard let url = URL(string:address), let day = settings["day"] as? Double, let month = settings["month"] as? Double, estimate.isFinite, estimate > 0 else { throw ServiceError("Укажи тариф и лимиты") }
        var r = URLRequest(url:url,timeoutInterval:65)
        r.httpMethod = "POST"
        r.setValue("application/json",forHTTPHeaderField:"Content-Type")
        switch name {
        case "Anthropic": r.setValue(key,forHTTPHeaderField:"x-api-key"); r.setValue("2023-06-01",forHTTPHeaderField:"anthropic-version")
        case "ElevenLabs": r.setValue(key,forHTTPHeaderField:"xi-api-key")
        case "Google Cloud": r.setValue(key,forHTTPHeaderField:"x-goog-api-key")
        default: r.setValue("Bearer "+key,forHTTPHeaderField:"Authorization")
        }
        r.httpBody = try JSONSerialization.data(withJSONObject:body)
        try Task.checkCancellation()
        let buckets = dates(), used = usage()
        guard used[0]+estimate <= day, used[1]+estimate <= month else { throw ServiceError("Превышен расчётный лимит расходов") }
        for i in 0...1 { defaults.set(used[i]+estimate,forKey:buckets[i]) }
        let (data,response) = try await session.data(for:r)
        let code = (response as? HTTPURLResponse)?.statusCode ?? 0
        guard (200...299).contains(code) else {
            for b in buckets { defaults.set(max(0,defaults.double(forKey:b)-estimate),forKey:b) }
            throw ServiceError("\(name) · HTTP \(code). Проверь ключ, модель и баланс.")
        }
        return data
    }
    private func file(_ values:[String]) -> URL {
        let hash = SHA256.hash(data:Data(values.joined(separator:"\u{0}").utf8)).map { String(format:"%02x",$0) }.joined()
        return cache.appendingPathComponent(hash)
    }
    func clear() { try? FileManager.default.removeItem(at:cache) }
    private func store(_ d:Data,_ url:URL) {
        try? FileManager.default.createDirectory(at:cache,withIntermediateDirectories:true)
        try? d.write(to:url,options:[.atomic,.completeFileProtectionUntilFirstUserAuthentication])
    }
    func chat(_ s:Dict) async throws -> String {
        let endpoints = ["OpenAI":"https://api.openai.com/v1/chat/completions","Gemini":"https://generativelanguage.googleapis.com/v1beta/openai/chat/completions","DeepSeek":"https://api.deepseek.com/chat/completions","OpenRouter":"https://openrouter.ai/api/v1/chat/completions","Anthropic":"https://api.anthropic.com/v1/messages"]
        guard let name = s["ai"] as? String, let endpoint = endpoints[name],let prompt = s["prompt"] as? String,let model = s["model"] as? String,!model.isEmpty,let unit = s["unit"] as? Double else { throw ServiceError("Укажи модель и цену запроса") }
        let url = file(["chat",name,model,prompt])
        if let hit = try? String(contentsOf:url,encoding:.utf8) { return hit }
        var body: Dict = ["model":model,"messages":[["role":"user","content":prompt]]]
        body[name == "OpenAI" ? "max_completion_tokens" : "max_tokens"] = 3000
        let data = try await post(name,endpoint,body,s,unit)
        let json = try JSONSerialization.jsonObject(with:data) as? Dict
        let first = (json?["choices"] as? [Dict])?.first
        let output = (first?["message"] as? Dict)?["content"] as? String ?? (json?["content"] as? [Dict])?.first?["text"] as? String
        guard let result = output,!result.isEmpty else { throw ServiceError("Нет текста в ответе \(name)") }
        store(Data(result.utf8),url)
        return result
    }
    func audio(_ text:String,_ s:Dict,alternate:Bool = false) async throws -> Data {
        let name = s["tts"] as? String ?? ""
        let v = s[alternate ? "second" : "voiceID"] as? String ?? ""
        let style = s["style"] as? String ?? ""
        let url = file(["speech",name,v,style,text])
        if let hit = try? Data(contentsOf:url) { return hit }
        let cost = Double(text.count)*(s["perK"] as? Double ?? 0)/1000
        var d: Data
        switch name {
        case "Kokoro":
            guard let path = Bundle.main.path(forResource:"Kokoro",ofType:nil),let sid = Int32(v),(0...10).contains(sid) else { throw ServiceError("Модель или голос Kokoro недоступны") }
            if let pending = rendering[url] { return try await pending.value }
            let work = queue
            let task = Task<Data, Error> {
                try await withCheckedThrowingContinuation { cont in
                    work.async {
                        guard let wav = LXGenerate(path,text,sid) else {
                            cont.resume(throwing:ServiceError("Ошибка Kokoro")); return
                        }
                        cont.resume(returning:wav)
                    }
                }
            }
            rendering[url] = task
            defer { rendering[url] = nil }
            d = try await task.value
        case "OpenAI":
            d = try await post(name,"https://api.openai.com/v1/audio/speech",["model":"gpt-4o-mini-tts","voice":v,"input":text,"instructions":style,"response_format":"mp3"],s,cost)
        case "ElevenLabs":
            guard v.range(of:"^[A-Za-z0-9_-]+$",options:.regularExpression) != nil else { throw ServiceError("Укажи Voice ID") }
            d = try await post(name,"https://api.elevenlabs.io/v1/text-to-speech/"+v,["text":text,"model_id":"eleven_multilingual_v2"],s,cost)
        case "Google Cloud":
            let body:Dict = ["input":["text":text],"voice":["name":v,"languageCode":String(v.prefix(5))],"audioConfig":["audioEncoding":"MP3"]]
            let raw = try await post(name,"https://texttospeech.googleapis.com/v1/text:synthesize",body,s,cost)
            guard let obj = try JSONSerialization.jsonObject(with:raw) as? Dict,let encoded = obj["audioContent"] as? String,let mp3 = Data(base64Encoded:encoded) else { throw ServiceError("Нет аудио Google") }
            d = mp3
        default: throw ServiceError("Выбери голос")
        }
        if name != "Kokoro" { _ = try AVAudioPlayer(data:d) }
        store(d,url)
        return d
    }
    private(set) var readerPaused = false
    private var resumePlayer = false
    func pauseReader(_ value: Bool) {
        guard readerPaused != value else { return }
        readerPaused = value
        interval.setPaused(value)
        kokoro?.setPaused(value)
        if value {
            resumePlayer = player?.isPlaying == true
            if resumePlayer { player?.pause() }
        } else if resumePlayer {
            player?.play()
            resumePlayer = false
        }
    }
    func stop() {
        readerPaused = false
        resumePlayer = false
        interval.setPaused(false)
        generation += 1
        lastProgress = nil
        job?.cancel(); job = nil
        kokoro?.stop(); kokoro = nil
        player?.stop(); player = nil
    }

    private func localClip(_ bytes: Data) async throws -> KokoroClip {
        try await withCheckedThrowingContinuation { continuation in
            queue.async {
                continuation.resume(with: Result { try KokoroClip(wave: bytes, timing: SpeechTiming([:]), last: true) })
            }
        }
    }

    func play(_ items: [(Int, String)], _ s: Dict, onStart: @escaping (Int) -> Void,
              done: @escaping (Int, Error?) -> Void) {
        stop()
        let token = generation, timing = SpeechTiming(s)
        interval.update(timing.gap)
        let local = s["tts"] as? String == "Kokoro"
        job = Task {
            var index = 0
            var stream: KokoroPlayback?
            defer {
                stream?.stop()
                if token == generation { kokoro = nil; player = nil; job = nil }
            }
            do {
                var finishedAt: ContinuousClock.Instant?
                var preparationError: Error?
                for (i,pair) in items.enumerated() {
                    index = i
                    try Task.checkCancellation()
                    let alternate = (s["second"] as? String ?? "") != "" &&
                        pair.1.trimmingCharacters(in: .whitespaces).first.map { "“\"—".contains($0) } == true
                    if local {
                        try await stream?.waitForRoom()
                        let clip: KokoroClip
                        do {
                            let bytes = try await audio(pair.1, s, alternate: alternate)
                            try Task.checkCancellation()
                            clip = try await localClip(bytes)
                        } catch {
                            try Task.checkCancellation()
                            // Play what is already prepared before switching to the fallback voice.
                            preparationError = error
                            break
                        }
                        try Task.checkCancellation()
                        if stream == nil {
                            let sink = try KokoroEngine(sampleRate: clip.sampleRate, timing: timing)
                            sink.setGap(interval.seconds)
                            stream = KokoroPlayback(output: sink, rate: timing.rate, onStart: onStart)
                            kokoro = stream
                            stream?.setPaused(readerPaused)
                        }
                        try stream?.append(clip, sentence: pair.0)
                        continue
                    }

                    // Do not request extra paid speech. Preparation time overlaps
                    // the chosen pause, and single utterances have no trailing wait.
                    let bytes = try await audio(pair.1, s, alternate: alternate)
                    try Task.checkCancellation()
                    let p = try AVAudioPlayer(data: bytes)
                    player = p
                    p.enableRate = true
                    p.rate = Float(timing.rate)
                    if i == 0 {
                        try AVAudioSession.sharedInstance().setCategory(.playback, mode: .spokenAudio)
                        try AVAudioSession.sharedInstance().setActive(true)
                    }
                    p.prepareToPlay()
                    for _ in 0..<timing.passes {
                        if let finishedAt { try await interval.wait(since: finishedAt) }
                        try Task.checkCancellation()
                        while readerPaused { try await Task.sleep(for: .milliseconds(50)) }
                        p.currentTime = 0
                        guard p.play() else { throw ServiceError("Не удалось воспроизвести звук") }
                        onStart(pair.0)
                        while readerPaused || p.isPlaying { try await Task.sleep(for: .milliseconds(20)) }
                        finishedAt = .now
                    }
                }
                try await stream?.drain()
                if let failure = preparationError { throw failure }
                if token == generation { done(items.count, nil) }
            } catch {
                if token == generation {
                    stream?.stop()
                    done(stream?.completed ?? index, error)
                }
            }
        }
    }
}
