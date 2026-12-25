import UIKit

/// Traduz o navigator.vibrate da página (milissegundos de vibração e pausa) em toques do iPhone.
@MainActor
final class Vibracao {
    private var fila: Task<Void, Never>?
    private let leve = UIImpactFeedbackGenerator(style: .light)
    private let forte = UIImpactFeedbackGenerator(style: .heavy)

    func tocar(_ padrao: [Double]) {
        fila?.cancel()
        // A página manda 0 para parar.
        let passos = padrao.prefix(200).map { min(max($0, 0), 2000) }
        guard passos.contains(where: { $0 > 0 }) else { return }
        fila = Task {
            for (i, tempo) in passos.enumerated() {
                if Task.isCancelled { return }
                if i.isMultiple(of: 2), tempo > 0 { (tempo < 60 ? leve : forte).impactOccurred() }
                try? await Task.sleep(for: .milliseconds(tempo))
            }
        }
    }
}
