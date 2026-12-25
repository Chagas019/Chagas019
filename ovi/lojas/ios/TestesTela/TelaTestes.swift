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
        pular.tap()
        XCTAssertTrue(web.buttons["Abrir menu"].waitForExistence(timeout: 20))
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
