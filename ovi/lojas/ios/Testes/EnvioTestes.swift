import WebKit
import XCTest
@testable import OVI

/// O que a página envia (login, conversa, ajustes) precisa chegar inteiro ao servidor.
final class EnvioTestes: XCTestCase {
    @MainActor private func enviar(_ web: WKWebView, _ nome: String) async throws -> Int {
        for _ in 0..<60 {
            if !web.isLoading, (try? await web.evaluateJavaScript("location.protocol.startsWith('http') && document.readyState === 'complete'")) as? Bool == true { break }
            try await Task.sleep(for: .milliseconds(500))
        }
        // Falta a senha de propósito: o servidor só consegue responder 400 depois de ler o conteúdo.
        let r = try await web.callAsyncJavaScript("""
        const t = Date.now();
        try {
          const r = await fetch('/api/sessao', { method: 'POST', body: '{"email":"x"}', headers: { 'content-type': 'application/json' }, signal: AbortSignal.timeout(15000) });
          return [r.status, Date.now() - t, String(!!navigator.serviceWorker?.controller)];
        } catch (e) { return [0, Date.now() - t, String(e)] }
        """, arguments: [:], in: nil, contentWorld: .page) as? [Any] ?? []
        print("Test Case: envio \(nome): \(r)")
        return (r.first as? NSNumber)?.intValue ?? -1
    }

    @MainActor func testPeloApp() async throws {
        let tela = Navegador()
        tela.loadViewIfNeeded()
        let status = try await enviar(tela.web, "app")
        XCTAssertEqual(status, 400)
    }
    @MainActor func testNavegadorPuroNoMesmoSite() async throws {
        let web = WKWebView(frame: .init(x: 0, y: 0, width: 400, height: 800))
        web.load(URLRequest(url: Site.endereco))
        let status = try await enviar(web, "puro")
        XCTAssertEqual(status, 400)
    }
    @MainActor func testNavegadorPuroNoSiteReal() async throws {
        let web = WKWebView(frame: .init(x: 0, y: 0, width: 400, height: 800))
        web.load(URLRequest(url: URL(string: "https://ovi-assistente.vercel.app")!))
        let status = try await enviar(web, "real")
        XCTAssertEqual(status, 400)
    }
}
