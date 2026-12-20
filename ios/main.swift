// © 2026 SrBernuy (github.com/SrBernuy) · PolyForm Noncommercial 1.0.0, ver LICENSE
// Car Blade: Horda - app de iOS. Muestra www/ en un WKWebView a pantalla completa.
// El juego se sirve con un esquema propio (juego://app/) para que el guardado tenga un origen estable.
import AVFoundation
import UIKit
import WebKit

/// Todo lo que el juego guarda empieza por este prefijo (3 ranuras de partida + ranura en uso).
let prefijoGuardado = "cbh_"

final class Servidor: NSObject, WKURLSchemeHandler {
    private let raiz = Bundle.main.resourceURL!.appendingPathComponent("www").standardizedFileURL
    private let tipos = ["html": "text/html", "js": "text/javascript", "css": "text/css", "png": "image/png", "ttf": "font/ttf"]

    func webView(_ webView: WKWebView, start tarea: WKURLSchemeTask) {
        let url = tarea.request.url!
        let ruta = url.path.isEmpty || url.path == "/" ? "/index.html" : url.path
        let archivo = raiz.appendingPathComponent(ruta).standardizedFileURL
        guard archivo.path.hasPrefix(raiz.path + "/"), let datos = try? Data(contentsOf: archivo) else {
            tarea.didFailWithError(URLError(.fileDoesNotExist))
            return
        }
        let cabeceras = [
            "Content-Type": tipos[archivo.pathExtension] ?? "application/octet-stream",
            "Content-Length": String(datos.count),
            "Cache-Control": "no-cache",
        ]
        tarea.didReceive(HTTPURLResponse(url: url, statusCode: 200, httpVersion: "HTTP/1.1", headerFields: cabeceras)!)
        tarea.didReceive(datos)
        tarea.didFinish()
    }

    func webView(_ webView: WKWebView, stop tarea: WKURLSchemeTask) {}
}

final class Juego: UIViewController, WKScriptMessageHandler, WKNavigationDelegate {
    private var web: WKWebView!
    private let golpeSuave = UIImpactFeedbackGenerator(style: .light)
    private let golpeFuerte = UIImpactFeedbackGenerator(style: .heavy)

    override var prefersStatusBarHidden: Bool { true }
    override var prefersHomeIndicatorAutoHidden: Bool { true }
    override var preferredScreenEdgesDeferringSystemGestures: UIRectEdge { .all }
    override var supportedInterfaceOrientations: UIInterfaceOrientationMask { .landscape }

    /// Antes de cargar el juego: recupera la copia de la partida si iOS ha vaciado el almacenamiento web,
    /// duplica cada guardado en la app y hace que navigator.vibrate use el motor haptico.
    private func puente() -> String {
        var copias: [String: String] = [:]
        for (k, v) in UserDefaults.standard.dictionaryRepresentation() where k.hasPrefix(prefijoGuardado) {
            if let texto = v as? String { copias[k] = texto }
        }
        let json = String(data: try! JSONEncoder().encode(copias), encoding: .utf8)!
        return """
        (function(){
          var P='\(prefijoGuardado)', copias=\(json), app=window.webkit.messageHandlers.app;
          try{ for(var k in copias){ if(copias[k] && !localStorage.getItem(k)) localStorage.setItem(k,copias[k]); } }catch(e){}
          var set=Storage.prototype.setItem, del=Storage.prototype.removeItem;
          Storage.prototype.setItem=function(k,v){ set.call(this,k,v); if(String(k).indexOf(P)===0) app.postMessage({clave:String(k),guardar:String(v)}); };
          Storage.prototype.removeItem=function(k){ del.call(this,k); if(String(k).indexOf(P)===0) app.postMessage({clave:String(k),guardar:''}); };
          navigator.vibrate=function(p){ var t=Array.isArray(p)?Math.max.apply(null,p):p; app.postMessage({vibrar:+t||0}); return true; };
          window.addEventListener('error',function(e){ app.postMessage({error:e.message+' @'+e.filename+':'+e.lineno}); });
        })();
        """
    }

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = .black
        let config = WKWebViewConfiguration()
        config.setURLSchemeHandler(Servidor(), forURLScheme: "juego")
        config.allowsInlineMediaPlayback = true
        config.mediaTypesRequiringUserActionForPlayback = []
        config.userContentController.add(self, name: "app")
        config.userContentController.addUserScript(WKUserScript(source: puente(), injectionTime: .atDocumentStart, forMainFrameOnly: true))

        web = WKWebView(frame: view.bounds, configuration: config)
        web.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        web.isOpaque = false
        web.backgroundColor = .black
        web.navigationDelegate = self
        web.allowsLinkPreview = false
        web.scrollView.backgroundColor = .black
        web.scrollView.isScrollEnabled = false
        web.scrollView.bounces = false
        web.scrollView.contentInsetAdjustmentBehavior = .never
        view.addSubview(web)
        cargar()
    }

    private func cargar() {
        // JUEGO_QUERY solo se usa en las pruebas automaticas del simulador
        let query = ProcessInfo.processInfo.environment["JUEGO_QUERY"].map { "?" + $0 } ?? ""
        web.load(URLRequest(url: URL(string: "juego://app/index.html" + query)!))
    }

    /// Si iOS mata el proceso web por falta de memoria, se vuelve a cargar en lugar de quedarse en negro.
    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) { cargar() }

    func webView(_ webView: WKWebView, decidePolicyFor accion: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        decisionHandler(accion.request.url?.scheme == "juego" ? .allow : .cancel)
    }

    func userContentController(_ c: WKUserContentController, didReceive mensaje: WKScriptMessage) {
        guard let datos = mensaje.body as? [String: Any] else { return }
        if let partida = datos["guardar"] as? String, let clave = datos["clave"] as? String, clave.hasPrefix(prefijoGuardado) {
            if partida.isEmpty { UserDefaults.standard.removeObject(forKey: clave) } else { UserDefaults.standard.set(partida, forKey: clave) }
        }
        if let ms = datos["vibrar"] as? Double, ms > 0 { (ms > 45 ? golpeFuerte : golpeSuave).impactOccurred() }
        if let error = datos["error"] as? String { NSLog("JUEGO_ERROR %@", error) }
    }
}

final class AppDelegate: UIResponder, UIApplicationDelegate {
    var window: UIWindow?

    func application(_ app: UIApplication, didFinishLaunchingWithOptions opciones: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {
        try? AVAudioSession.sharedInstance().setCategory(.ambient, options: [.mixWithOthers])
        app.isIdleTimerDisabled = true
        window = UIWindow(frame: UIScreen.main.bounds)
        window!.rootViewController = Juego()
        window!.makeKeyAndVisible()
        return true
    }
}

UIApplicationMain(CommandLine.argc, CommandLine.unsafeArgv, nil, NSStringFromClass(AppDelegate.self))
