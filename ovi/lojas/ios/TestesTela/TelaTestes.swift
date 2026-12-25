import XCTest

final class TelaTestes: XCTestCase {
    func testAbreEUsa() throws {
        continueAfterFailure = false
        let app = XCUIApplication()
        app.launchEnvironment["OVI_SITE"] = ProcessInfo.processInfo.environment["OVI_SITE"] ?? "http://localhost:3210"
        app.launch()
        let web = app.webViews.firstMatch
        let pular = web.buttons["Pular apresentação"]
        XCTAssertTrue(pular.waitForExistence(timeout: 60), "a página abre dentro do app")
        foto("0-boas-vindas")
        // O simulador não tem placa de vídeo: enquanto o 3D carrega, a página pode perder um toque.
        sleep(15)
        let menu = web.buttons["Abrir menu"]
        var toques = 0
        let inicio = Date()
        while !menu.exists, toques < 3 {
            pular.tap()
            toques += 1
            _ = menu.waitForExistence(timeout: 45)
        }
        print("Test Case: a apresentação fechou com \(toques) toque(s), em \(Int(-inicio.timeIntervalSinceNow)) s")
        if !menu.exists { foto("falha-depois-do-toque") }
        XCTAssertTrue(menu.exists, "o toque em Pular apresentação funciona")
        sleep(8)
        foto("1-olhos")
        web.buttons["Abrir menu"].tap()
        XCTAssertTrue(web.buttons["Agenda"].firstMatch.waitForExistence(timeout: 10))
        foto("2-menu")
        web.buttons["Agenda"].firstMatch.tap()
        sleep(2)
        foto("3-agenda")
    }
    private func foto(_ nome: String) {
        let anexo = XCTAttachment(screenshot: XCUIScreen.main.screenshot())
        anexo.name = nome
        anexo.lifetime = .keepAlways
        add(anexo)
    }
}
