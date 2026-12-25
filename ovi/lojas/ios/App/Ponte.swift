import WebKit

/// Atende os pedidos da página (src/lib/nativo.ts) e completa o que o iPhone não oferece aos sites: vibração e fala em texto.
final class Ponte: NSObject, WKScriptMessageHandlerWithReply {
    weak var web: WKWebView?
    private let voz = Voz()
    private let vibracao = Vibracao()

    override init() {
        super.init()
        voz.avisar = { [weak self] tipo, valor in self?.chamar("window.__oviVoz(tipo, valor)", ["tipo": tipo, "valor": valor]) }
    }

    private func chamar(_ codigo: String, _ dados: [String: Any]) {
        web?.callAsyncJavaScript(codigo, arguments: dados, in: nil, in: .page, completionHandler: nil)
    }

    func userContentController(_ controle: WKUserContentController, didReceive mensagem: WKScriptMessage, replyHandler responder: @escaping (Any?, String?) -> Void) {
        guard mensagem.frameInfo.isMainFrame, Site.eh(mensagem.frameInfo.securityOrigin),
              let pedido = mensagem.body as? [String: Any], let nome = pedido["nome"] as? String else { return responder(nil, "Pedido recusado.") }
        let dados = pedido["dados"]
        switch nome {
        case "pronto":
            Destino.atual.aoMudar = { [weak self] tela in
                self?.chamar("window.dispatchEvent(new CustomEvent('ovi:nativo', { detail: tela }))", ["tela": tela.rawValue])
            }
            responder(Destino.atual.retirar()?.rawValue ?? NSNull(), nil)
        case "vibrar":
            vibracao.tocar((dados as? [NSNumber] ?? []).map(\.doubleValue))
            responder(NSNull(), nil)
        case "voz.comecar":
            voz.comecar(idioma: dados as? String ?? "pt-BR")
            responder(NSNull(), nil)
        case "voz.parar":
            voz.parar()
            responder(NSNull(), nil)
        case "voz.cancelar":
            voz.cancelar()
            responder(NSNull(), nil)
        case "avisos": Avisos.situacao { responder($0, nil) }
        case "avisos.ligar": Avisos.ligar { responder($0, nil) }
        case "avisos.desligar":
            Avisos.desligar()
            responder(NSNull(), nil)
        case "avisos.testar": Avisos.testar { responder(NSNull(), $0) }
        case "lembretes": Avisos.marcar(dados as? [[String: Any]] ?? []) { responder($0, nil) }
        default: responder(nil, "Não conheço esse pedido.")
        }
    }

    static let roteiro = """
    (() => {
      const pedir = (nome, dados) => window.webkit.messageHandlers.ovi.postMessage({ nome, dados });
      navigator.vibrate = (p) => { pedir('vibrar', [].concat(p)).catch(() => {}); return true };
      let atual = null;
      class Reconhecedor {
        constructor() { this.lang = 'pt-BR'; this.interimResults = false; this.continuous = false }
        start() { atual = this; pedir('voz.comecar', this.lang).catch(() => window.__oviVoz('erro', 'network')) }
        stop() { if (atual === this) pedir('voz.parar').catch(() => {}) }
        abort() {
          if (atual !== this) return;
          atual = null;
          pedir('voz.cancelar').catch(() => {});
          setTimeout(() => { this.onerror?.({ error: 'aborted' }); this.onend?.() });
        }
      }
      Object.defineProperty(window, '__oviVoz', { value: (tipo, valor) => {
        const r = atual;
        if (!r) return;
        if (tipo === 'fala') r.onspeechstart?.();
        else if (tipo === 'texto') r.onresult?.({ results: [Object.assign([{ transcript: valor }], { isFinal: false })] });
        else if (tipo === 'erro') { atual = null; r.onerror?.({ error: valor }); r.onend?.() }
        else if (tipo === 'fim') { atual = null; r.onspeechend?.(); r.onend?.() }
      } });
      window.SpeechRecognition = window.webkitSpeechRecognition = Reconhecedor;
    })();
    """
}
