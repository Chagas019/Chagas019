import SafariServices
import UIKit
import WebKit

enum Site {
    static let real = URL(string: "https://ovi-assistente.vercel.app")!
    /// Só os testes trocam.
    static var endereco: URL = {
        #if DEBUG
        if let outro = ProcessInfo.processInfo.environment["OVI_SITE"], let url = URL(string: outro) { return url }
        #endif
        return real
    }()
    static func eh(_ url: URL?) -> Bool { url?.scheme == endereco.scheme && url?.host() == endereco.host() && url?.port == endereco.port }
    static func eh(_ origem: WKSecurityOrigin) -> Bool {
        origem.protocol == endereco.scheme && origem.host == endereco.host() && origem.port == (endereco.port ?? 0)
    }
}

/// Mostra o OVI e liga a página ao iPhone.
final class Navegador: UIViewController {
    private(set) var web: WKWebView!
    private let ponte = Ponte()
    private let falha = UIStackView()
    private var arquivos: [ObjectIdentifier: URL] = [:]

    override var preferredStatusBarStyle: UIStatusBarStyle { .lightContent }

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = UIColor(named: "Fundo")

        let config = WKWebViewConfiguration()
        config.allowsInlineMediaPlayback = true
        config.mediaTypesRequiringUserActionForPlayback = []
        config.applicationNameForUserAgent = "OVI/1.0"
        // A página só fala com o iPhone no endereço do OVI, e é isto que libera o funcionamento sem internet.
        config.limitsNavigationsToAppBoundDomains = Site.endereco.scheme == "https"
        config.userContentController.addScriptMessageHandler(ponte, contentWorld: .page, name: "ovi")
        config.userContentController.addUserScript(WKUserScript(source: Ponte.roteiro, injectionTime: .atDocumentStart, forMainFrameOnly: true))

        web = WKWebView(frame: view.bounds, configuration: config)
        web.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        web.isOpaque = false
        web.backgroundColor = .clear
        web.scrollView.contentInsetAdjustmentBehavior = .never
        web.scrollView.bounces = false
        web.navigationDelegate = self
        web.uiDelegate = self
        #if DEBUG
        web.isInspectable = true
        #endif
        view.addSubview(web)
        ponte.web = web
        montarFalha()
        abrir()
    }

    @objc private func abrir() {
        falha.isHidden = true
        web.isHidden = false
        web.load(URLRequest(url: Site.endereco))
    }

    private func montarFalha() {
        let olhos = UIImageView(image: UIImage(named: "OlhosFechados"))
        olhos.contentMode = .scaleAspectFit
        olhos.heightAnchor.constraint(equalToConstant: 140).isActive = true
        let texto = UILabel()
        texto.text = "Não consegui abrir o OVI. Confira a internet e tente de novo."
        texto.textColor = .white
        texto.font = .preferredFont(forTextStyle: .body)
        texto.adjustsFontForContentSizeCategory = true
        texto.textAlignment = .center
        texto.numberOfLines = 0
        var estilo = UIButton.Configuration.filled()
        estilo.title = "Tentar de novo"
        estilo.baseBackgroundColor = UIColor(red: 0.99, green: 0.31, blue: 0.1, alpha: 1)
        estilo.baseForegroundColor = .black
        estilo.cornerStyle = .capsule
        estilo.buttonSize = .large
        let botao = UIButton(configuration: estilo)
        botao.addTarget(self, action: #selector(abrir), for: .touchUpInside)
        [olhos, texto, botao].forEach(falha.addArrangedSubview)
        falha.axis = .vertical
        falha.spacing = 24
        falha.isHidden = true
        falha.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(falha)
        NSLayoutConstraint.activate([
            falha.centerYAnchor.constraint(equalTo: view.centerYAnchor),
            falha.leadingAnchor.constraint(equalTo: view.layoutMarginsGuide.leadingAnchor, constant: 16),
            falha.trailingAnchor.constraint(equalTo: view.layoutMarginsGuide.trailingAnchor, constant: -16),
        ])
    }

    private func mostrarFora(_ url: URL) {
        if ["http", "https"].contains(url.scheme) { present(SFSafariViewController(url: url), animated: true) }
        else if ["mailto", "tel"].contains(url.scheme) { UIApplication.shared.open(url) }
    }
}

extension Navegador: WKNavigationDelegate {
    func webView(_ web: WKWebView, decidePolicyFor acao: WKNavigationAction, decisionHandler decidir: @escaping (WKNavigationActionPolicy) -> Void) {
        let url = acao.request.url
        if acao.shouldPerformDownload { return decidir(Site.eh(url) || url?.scheme == "blob" ? .download : .cancel) }
        if Site.eh(url) || url?.absoluteString == "about:blank" { return decidir(.allow) }
        // Sem quadro de destino é "abrir em outra aba": quem cuida é o createWebViewWith.
        if acao.targetFrame == nil { return decidir(.allow) }
        if let url, acao.targetFrame?.isMainFrame == true { mostrarFora(url) }
        decidir(.cancel)
    }
    func webView(_ web: WKWebView, decidePolicyFor resposta: WKNavigationResponse, decisionHandler decidir: @escaping (WKNavigationResponsePolicy) -> Void) {
        let tipo = (resposta.response as? HTTPURLResponse)?.value(forHTTPHeaderField: "Content-Disposition") ?? ""
        decidir(tipo.lowercased().hasPrefix("attachment") || !resposta.canShowMIMEType ? .download : .allow)
    }
    func webView(_ web: WKWebView, navigationAction: WKNavigationAction, didBecome baixa: WKDownload) { baixa.delegate = self }
    func webView(_ web: WKWebView, navigationResponse: WKNavigationResponse, didBecome baixa: WKDownload) { baixa.delegate = self }
    /// Página nova: até ela avisar que está pronta, os atalhos esperam.
    func webView(_ web: WKWebView, didCommit navegacao: WKNavigation!) { Destino.atual.aoMudar = nil }
    func webView(_ web: WKWebView, didFailProvisionalNavigation navegacao: WKNavigation!, withError erro: Error) {
        let e = erro as NSError
        // Trocar de página no meio do caminho ou virar download não é falha.
        if e.code == NSURLErrorCancelled || (e.domain == "WebKitErrorDomain" && e.code == 102) { return }
        web.isHidden = true
        falha.isHidden = false
    }
    func webViewWebContentProcessDidTerminate(_ web: WKWebView) { abrir() }
}

extension Navegador: WKUIDelegate {
    func webView(_ web: WKWebView, createWebViewWith config: WKWebViewConfiguration, for acao: WKNavigationAction, windowFeatures: WKWindowFeatures) -> WKWebView? {
        if let url = acao.request.url { mostrarFora(url) }
        return nil
    }
    /// O iPhone já pergunta uma vez por conta própria; aqui só entra o endereço do OVI.
    func webView(_ web: WKWebView, requestMediaCapturePermissionFor origem: WKSecurityOrigin, initiatedByFrame quadro: WKFrameInfo, type: WKMediaCaptureType, decisionHandler decidir: @escaping (WKPermissionDecision) -> Void) {
        decidir(Site.eh(origem) ? .grant : .deny)
    }
    func webView(_ web: WKWebView, runJavaScriptAlertPanelWithMessage texto: String, initiatedByFrame quadro: WKFrameInfo, completionHandler pronto: @escaping () -> Void) {
        let caixa = UIAlertController(title: nil, message: texto, preferredStyle: .alert)
        caixa.addAction(UIAlertAction(title: "OK", style: .default) { _ in pronto() })
        present(caixa, animated: true)
    }
    func webView(_ web: WKWebView, runJavaScriptConfirmPanelWithMessage texto: String, initiatedByFrame quadro: WKFrameInfo, completionHandler pronto: @escaping (Bool) -> Void) {
        let caixa = UIAlertController(title: nil, message: texto, preferredStyle: .alert)
        caixa.addAction(UIAlertAction(title: "Cancelar", style: .cancel) { _ in pronto(false) })
        caixa.addAction(UIAlertAction(title: "Continuar", style: .default) { _ in pronto(true) })
        present(caixa, animated: true)
    }
}

extension Navegador: WKDownloadDelegate {
    func download(_ baixa: WKDownload, decideDestinationUsing resposta: URLResponse, suggestedFilename nome: String, completionHandler decidir: @escaping (URL?) -> Void) {
        let pasta = FileManager.default.temporaryDirectory.appending(path: UUID().uuidString)
        try? FileManager.default.createDirectory(at: pasta, withIntermediateDirectories: true)
        let destino = pasta.appending(path: (nome as NSString).lastPathComponent)
        arquivos[ObjectIdentifier(baixa)] = destino
        decidir(destino)
    }
    func downloadDidFinish(_ baixa: WKDownload) {
        guard let arquivo = arquivos.removeValue(forKey: ObjectIdentifier(baixa)) else { return }
        let folha = UIActivityViewController(activityItems: [arquivo], applicationActivities: nil)
        folha.completionWithItemsHandler = { _, _, _, _ in try? FileManager.default.removeItem(at: arquivo.deletingLastPathComponent()) }
        folha.popoverPresentationController?.sourceView = view
        present(folha, animated: true)
    }
    func download(_ baixa: WKDownload, didFailWithError erro: Error, resumeData: Data?) {
        arquivos.removeValue(forKey: ObjectIdentifier(baixa))
        let caixa = UIAlertController(title: nil, message: "Não consegui baixar o arquivo. Tente de novo.", preferredStyle: .alert)
        caixa.addAction(UIAlertAction(title: "OK", style: .default))
        present(caixa, animated: true)
    }
}
