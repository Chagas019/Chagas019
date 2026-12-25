import WebKit
import XCTest
@testable import OVI

final class PonteTestes: XCTestCase {
    /// Abre o OVI de verdade (OVI_SITE) dentro do app e conversa com ele.
    @MainActor func testPaginaEIphoneConversam() async throws {
        let tela = Navegador()
        tela.loadViewIfNeeded()
        for _ in 0..<120 {
            if (try? await tela.web.evaluateJavaScript("!!document.querySelector('.aparelho, form')")) as? Bool == true { break }
            try await Task.sleep(for: .milliseconds(500))
        }
        func rodar(_ codigo: String) async throws -> Any? { try await tela.web.callAsyncJavaScript(codigo, arguments: [:], in: nil, contentWorld: .page) }
        let temVoz = try await rodar("return typeof window.webkitSpeechRecognition === 'function' && navigator.vibrate(10)") as? Bool
        XCTAssertEqual(temVoz, true)
        let avisos = try await rodar("return await webkit.messageHandlers.ovi.postMessage({ nome: 'avisos' })") as? String
        XCTAssertEqual(avisos, "desligado")
        let errado = try await rodar("return await webkit.messageHandlers.ovi.postMessage({ nome: 'x' }).then(() => 'aceitou', () => 'recusou')") as? String
        XCTAssertEqual(errado, "recusou")

        // Um atalho pedido antes de a página estar pronta espera por ela; depois, chega na hora.
        Destino.atual.aoMudar = nil
        Destino.atual.ir(.agenda)
        let primeiro = try await rodar("return await webkit.messageHandlers.ovi.postMessage({ nome: 'pronto' })") as? String
        XCTAssertEqual(primeiro, "agenda")
        _ = try await rodar("window.recebi = ''; addEventListener('ovi:nativo', (e) => { window.recebi = e.detail })")
        Destino.atual.ir(.voz)
        try await Task.sleep(for: .milliseconds(500))
        let segundo = try await rodar("return window.recebi") as? String
        XCTAssertEqual(segundo, "voz")

        // Fala em texto: o que o iPhone reconhece chega no formato que a página espera.
        let ouvido = try await rodar("""
        return await new Promise((ok) => {
          const r = new webkitSpeechRecognition(); let t = '';
          r.onresult = (e) => { t = Array.from(e.results, (x) => x[0].transcript).join('') };
          r.onend = () => ok(t); r.start();
          window.__oviVoz('fala', ''); window.__oviVoz('texto', 'bom dia'); window.__oviVoz('fim', '');
        })
        """) as? String
        XCTAssertEqual(ouvido, "bom dia")
        _ = try await rodar("await webkit.messageHandlers.ovi.postMessage({ nome: 'voz.cancelar' })")
    }

    func testLembretes() {
        let agora = Date(timeIntervalSince1970: 1_000_000)
        let itens: [[String: Any]] = [
            ["id": "a", "titulo": "Tomar água", "tipo": "lembrete", "em": 1_000_060.0],
            ["id": "b", "titulo": "Já passou", "tipo": "lembrete", "em": 999_000.0],
            ["id": "c", "titulo": "Dentista", "tipo": "compromisso", "em": 1_003_600.0],
            ["titulo": "sem id"],
        ]
        let pedidos = Avisos.pedidos(itens, agora: agora)
        XCTAssertEqual(pedidos.map(\.identifier), ["item-a", "item-c"])
        XCTAssertEqual(pedidos[0].content.body, "Tomar água")
        XCTAssertEqual(pedidos[1].content.title, "OVI: compromisso")
        XCTAssertEqual((pedidos[0].trigger as? UNTimeIntervalNotificationTrigger)?.timeInterval ?? 0, 60, accuracy: 0.1)
    }
}
