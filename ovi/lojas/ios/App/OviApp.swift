import AppIntents
import SwiftUI
import UserNotifications

@main
struct OviApp: App {
    @UIApplicationDelegateAdaptor(Delegado.self) private var delegado
    var body: some Scene {
        WindowGroup {
            Tela()
                .ignoresSafeArea()
                .background(Color("Fundo").ignoresSafeArea())
                // Só o widget usa este endereço. Ele não é registrado no sistema, então outros apps não conseguem abri-lo.
                .onOpenURL { if $0.scheme == "ovi-interno", let tela = Destino.Tela(rawValue: $0.host() ?? "") { Destino.atual.ir(tela) } }
        }
    }
}

struct Tela: UIViewControllerRepresentable {
    func makeUIViewController(context: Context) -> Navegador { Navegador() }
    func updateUIViewController(_ tela: Navegador, context: Context) {}
}

final class Delegado: NSObject, UIApplicationDelegate, UNUserNotificationCenterDelegate {
    func application(_ app: UIApplication, didFinishLaunchingWithOptions opcoes: [UIApplication.LaunchOptionsKey: Any]? = nil) -> Bool {
        UNUserNotificationCenter.current().delegate = self
        return true
    }
    /// Com o app aberto, a própria tela já mostra o lembrete.
    func userNotificationCenter(_ central: UNUserNotificationCenter, willPresent aviso: UNNotification, withCompletionHandler pronto: @escaping (UNNotificationPresentationOptions) -> Void) {
        pronto(aviso.request.identifier == Avisos.teste ? [.banner, .sound] : [])
    }
    func userNotificationCenter(_ central: UNUserNotificationCenter, didReceive resposta: UNNotificationResponse, withCompletionHandler pronto: @escaping () -> Void) {
        let abrirAgenda = resposta.notification.request.identifier != Avisos.teste
        DispatchQueue.main.async {
            if abrirAgenda { Destino.atual.ir(.agenda) }
            pronto()
        }
    }
}

struct FrasesDaSiri: AppShortcutsProvider {
    static var appShortcuts: [AppShortcut] {
        AppShortcut(intent: FalarComOvi(), phrases: ["Falar com \(.applicationName)", "Falar com o \(.applicationName)", "Chamar o \(.applicationName)"], shortTitle: "Falar", systemImageName: "mic.fill")
        AppShortcut(intent: MeuDia(), phrases: ["Meu dia com \(.applicationName)", "Meu dia com o \(.applicationName)"], shortTitle: "Meu dia", systemImageName: "sun.max.fill")
        AppShortcut(intent: AbrirAgenda(), phrases: ["Abrir a agenda do \(.applicationName)", "Minha agenda no \(.applicationName)"], shortTitle: "Agenda", systemImageName: "calendar")
    }
}
