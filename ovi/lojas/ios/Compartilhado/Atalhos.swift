import AppIntents

/// Para onde o app deve ir quando abre pelo widget, pela Siri ou por uma notificação.
@MainActor
final class Destino {
    static let atual = Destino()
    /// Os mesmos nomes que o site entende (ver App.tsx).
    enum Tela: String { case voz, agenda, dia }

    private var pendente: Tela?
    /// Ligado quando a página já está pronta para receber.
    var aoMudar: ((Tela) -> Void)?

    func ir(_ tela: Tela) {
        if let aoMudar { aoMudar(tela) } else { pendente = tela }
    }
    func retirar() -> Tela? {
        defer { pendente = nil }
        return pendente
    }
}

struct FalarComOvi: AppIntent {
    static let title: LocalizedStringResource = "Falar com o OVI"
    static let description = IntentDescription("Abre o OVI já escutando você.")
    static let openAppWhenRun = true
    @MainActor func perform() async throws -> some IntentResult {
        Destino.atual.ir(.voz)
        return .result()
    }
}

struct AbrirAgenda: AppIntent {
    static let title: LocalizedStringResource = "Abrir a agenda do OVI"
    static let description = IntentDescription("Mostra seus lembretes, tarefas e compromissos.")
    static let openAppWhenRun = true
    @MainActor func perform() async throws -> some IntentResult {
        Destino.atual.ir(.agenda)
        return .result()
    }
}

struct MeuDia: AppIntent {
    static let title: LocalizedStringResource = "Meu dia com o OVI"
    static let description = IntentDescription("O OVI resume o que você tem para hoje.")
    static let openAppWhenRun = true
    @MainActor func perform() async throws -> some IntentResult {
        Destino.atual.ir(.dia)
        return .result()
    }
}
