import SwiftUI
import WebKit
import Translation

@main
struct LeksikaApp: App {
    var body: some Scene {
        WindowGroup {
            RootView()
        }
    }
}

/// Shared objects that live for the whole app run.
@MainActor
final class AppModel {
    static let shared = AppModel()
    let translator = Translator()
    lazy var bridge = Bridge(translator: translator)
}

struct RootView: View {
    @Environment(\.scenePhase) private var phase
    private var model: AppModel { AppModel.shared }

    var body: some View {
        WebView(bridge: model.bridge)
            .ignoresSafeArea()
            .background(Color(uiColor: .systemBackground))
            // Keeps one on-device EN→RU translation session alive for the bridge.
            .translationTask(model.translator.configuration) { session in
                await AppModel.shared.translator.run(session: session)
            }
            .onChange(of: phase) { _, phase in
                // Native speech may keep playing on the lock screen. Study
                // time must stop even when WebKit delays visibility events.
                let active = phase == .active
                model.bridge.web?.evaluateJavaScript("window.LXStudy?.setHostActive(\(active))")
                if !active { model.bridge.checkpoint() }
            }
            // The Shortcuts app returns Claude's answer here (leksika://claude/...).
            .onOpenURL { url in
                model.bridge.handleOpen(url)
            }
    }
}

struct WebView: UIViewRepresentable {
    let bridge: Bridge

    func makeUIView(context: Context) -> WKWebView {
        let config = WKWebViewConfiguration()
        config.setURLSchemeHandler(LocalSchemeHandler(), forURLScheme: "app")
        config.allowsInlineMediaPlayback = true

        let controller = WKUserContentController()
        controller.add(bridge, name: "native")
        Store.keepLegacyCopyIfNeeded()
        config.userContentController = controller

        let web = WKWebView(frame: .zero, configuration: config)
        web.navigationDelegate = bridge
        web.uiDelegate = bridge
        web.allowsLinkPreview = false
        web.isOpaque = false
        web.backgroundColor = .systemBackground
        web.scrollView.backgroundColor = .systemBackground
        web.scrollView.contentInsetAdjustmentBehavior = .never
        if #available(iOS 16.4, *) { web.isInspectable = true }
        bridge.web = web
        web.load(URLRequest(url: URL(string: "app://local/index.html")!))
        return web
    }

    func updateUIView(_ uiView: WKWebView, context: Context) {}
}

/// Serves the bundled web app from the "web" folder under a stable origin (app://local).
final class LocalSchemeHandler: NSObject, WKURLSchemeHandler {
    func webView(_ webView: WKWebView, start task: WKURLSchemeTask) {
        guard let url = task.request.url else { return }
        var path = url.path
        if path.isEmpty || path == "/" { path = "/index.html" }
        let base = Bundle.main.resourceURL!.appendingPathComponent("web")
        let file = base.appendingPathComponent(String(path.dropFirst()))
        guard file.standardizedFileURL.path.hasPrefix(base.standardizedFileURL.path),
              let data = try? Data(contentsOf: file) else {
            task.didFailWithError(URLError(.fileDoesNotExist))
            return
        }
        let mime: String
        switch file.pathExtension.lowercased() {
        case "html": mime = "text/html"
        case "js": mime = "text/javascript"
        case "css": mime = "text/css"
        case "json": mime = "application/json"
        case "png": mime = "image/png"
        case "svg": mime = "image/svg+xml"
        default: mime = "application/octet-stream"
        }
        let response = HTTPURLResponse(url: url, statusCode: 200, httpVersion: "HTTP/1.1",
                                       headerFields: ["Content-Type": "\(mime); charset=utf-8",
                                                      "Cache-Control": "no-cache"])!
        task.didReceive(response)
        task.didReceive(data)
        task.didFinish()
    }

    func webView(_ webView: WKWebView, stop task: WKURLSchemeTask) {}
}

/// App data lives in Documents (visible in the Files app):
/// leksika.json — words, progress and stats; leksika.lessons.json — lesson texts,
/// kept apart so that marking a word does not rewrite every text.
