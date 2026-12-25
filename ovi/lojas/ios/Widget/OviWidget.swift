import AppIntents
import SwiftUI
import WidgetKit

struct Momento: TimelineEntry {
    let date: Date
    let dormindo: Bool
    /// Para onde ele olha, de -1 a 1.
    let olhar: CGPoint
}

struct Relogio: TimelineProvider {
    func momento(_ data: Date) -> Momento {
        let partes = Calendar.current.dateComponents([.hour, .minute], from: data), hora = partes.hour ?? 12
        // Muda a cada meia hora, sempre do mesmo jeito para a mesma hora.
        let olhares: [CGPoint] = [.init(x: -0.1, y: 0), .init(x: -0.8, y: -0.4), .init(x: 0.6, y: -0.8), .init(x: -0.4, y: 0.7), .init(x: 0.8, y: 0.2)]
        return Momento(date: data, dormindo: hora >= 23 || hora < 6, olhar: olhares[(hora * 2 + (partes.minute ?? 0) / 30) % olhares.count])
    }
    func placeholder(in contexto: Context) -> Momento { Momento(date: .now, dormindo: false, olhar: .zero) }
    func getSnapshot(in contexto: Context, completion pronto: @escaping (Momento) -> Void) { pronto(placeholder(in: contexto)) }
    func getTimeline(in contexto: Context, completion pronto: @escaping (Timeline<Momento>) -> Void) {
        let meia = 1800.0, inicio = (Date.now.timeIntervalSince1970 / meia).rounded(.down) * meia
        pronto(Timeline(entries: (0..<24).map { momento(Date(timeIntervalSince1970: inicio + Double($0) * meia)) }, policy: .atEnd))
    }
}

/// O desenho nunca muda: só as pupilas se movem.
struct Olhos: View {
    let momento: Momento
    var body: some View {
        GeometryReader { espaco in
            let lado = min(espaco.size.width, espaco.size.height) / 550
            ZStack {
                if momento.dormindo { imagem("OlhosFechados") } else {
                    imagem("OlhosBase")
                    imagem("PupilaEsq").offset(desvio(momento.olhar.x < 0 ? 60 : 6, lado))
                    imagem("PupilaDir").offset(desvio(momento.olhar.x < 0 ? 28 : 24, lado))
                }
            }
            .frame(width: espaco.size.width, height: espaco.size.height)
        }
        .accessibilityLabel(momento.dormindo ? "OVI dormindo" : "OVI acordado")
    }
    private func imagem(_ nome: String) -> some View { Image(nome).resizable().scaledToFit() }
    private func desvio(_ alcance: Double, _ lado: Double) -> CGSize {
        CGSize(width: momento.olhar.x * alcance * lado, height: momento.olhar.y * (momento.olhar.y < 0 ? 30 : 90) * lado)
    }
}

struct Botao<I: AppIntent>: View {
    let acao: I, icone: String, nome: String
    var body: some View {
        Button(intent: acao) {
            Label(nome, systemImage: icone).font(.subheadline.weight(.semibold)).frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
        }
        .buttonStyle(.borderedProminent)
        .tint(Color(red: 0.24, green: 0.1, blue: 0.05))
    }
}

struct Rosto: View {
    @Environment(\.widgetFamily) private var tamanho
    let momento: Momento
    var body: some View {
        Group {
            switch tamanho {
            case .accessoryCircular:
                ZStack { AccessoryWidgetBackground(); Olhos(momento: momento).padding(8) }
            case .systemMedium:
                HStack(spacing: 14) {
                    Olhos(momento: momento)
                    VStack(spacing: 8) {
                        Botao(acao: FalarComOvi(), icone: "mic.fill", nome: "Falar")
                        Botao(acao: MeuDia(), icone: "sun.max.fill", nome: "Meu dia")
                        Botao(acao: AbrirAgenda(), icone: "calendar", nome: "Agenda")
                    }
                }
            default: Olhos(momento: momento).padding(6)
            }
        }
        .widgetURL(tamanho == .systemMedium ? nil : URL(string: "ovi-interno://voz"))
        .containerBackground(Color(red: 0.06, green: 0.024, blue: 0.012), for: .widget)
    }
}

@main
struct OviWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "olhos", provider: Relogio()) { Rosto(momento: $0) }
            .configurationDisplayName("OVI")
            .description("Os olhos do OVI na sua tela. Toque para falar com ele.")
            .supportedFamilies([.systemSmall, .systemMedium, .accessoryCircular])
    }
}
