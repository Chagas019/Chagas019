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
    /// Como na loja: site real, com a navegação presa a ele.
    @MainActor func testComoNaLoja() async throws {
        let antes = Site.endereco
        Site.endereco = Site.real
        defer { Site.endereco = antes }
        let tela = Navegador()
        tela.loadViewIfNeeded()
        let status = try await enviar(tela.web, "loja")
        XCTAssertEqual(status, 400)
        let ponte = try await tela.web.callAsyncJavaScript("return typeof window.webkitSpeechRecognition === 'function' && await webkit.messageHandlers.ovi.postMessage({ nome: 'avisos' })", arguments: [:], in: nil, contentWorld: .page) as? String
        XCTAssertEqual(ponte, "desligado")
    }
}
