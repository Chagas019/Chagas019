import UserNotifications

/// Lembretes marcados no próprio iPhone: tocam com o app fechado e sem internet.
enum Avisos {
    static let teste = "teste"
    private static let chave = "avisosLigados"
    private static var central: UNUserNotificationCenter { .current() }
    private static var ligados: Bool {
        get { UserDefaults.standard.bool(forKey: chave) }
        set { UserDefaults.standard.set(newValue, forKey: chave) }
    }

    static func situacao(_ pronto: @escaping (String) -> Void) {
        central.getNotificationSettings { ajustes in
            let texto = switch ajustes.authorizationStatus {
            case .denied: "bloqueado"
            case .authorized, .provisional, .ephemeral: ligados ? "ligado" : "desligado"
            default: "desligado"
            }
            DispatchQueue.main.async { pronto(texto) }
        }
    }
    static func ligar(_ pronto: @escaping (String) -> Void) {
        central.requestAuthorization(options: [.alert, .sound]) { pode, _ in
            ligados = pode
            situacao(pronto)
        }
    }
    static func desligar() {
        ligados = false
        central.removeAllPendingNotificationRequests()
        central.removeAllDeliveredNotifications()
    }
    static func testar(_ pronto: @escaping (String?) -> Void) {
        let aviso = UNMutableNotificationContent()
        aviso.title = "OVI"
        aviso.body = "Funcionou! É assim que eu te aviso."
        aviso.sound = .default
        central.add(UNNotificationRequest(identifier: teste, content: aviso, trigger: UNTimeIntervalNotificationTrigger(timeInterval: 5, repeats: false))) { erro in
            DispatchQueue.main.async { pronto(erro == nil ? nil : "O iPhone não aceitou o aviso.") }
        }
    }

    /// Troca todos os lembretes marcados pelos que a página mandou. Devolve quantos ficaram.
    static func marcar(_ itens: [[String: Any]], _ pronto: @escaping (Int) -> Void) {
        let pedidos = ligados ? Self.pedidos(itens, agora: Date()) : []
        central.getPendingNotificationRequests { antigos in
            let novos = Set(pedidos.map(\.identifier))
            central.removePendingNotificationRequests(withIdentifiers: antigos.map(\.identifier).filter { $0 != teste && !novos.contains($0) })
            pedidos.forEach { central.add($0) }
            DispatchQueue.main.async { pronto(pedidos.count) }
        }
    }
    static func pedidos(_ itens: [[String: Any]], agora: Date) -> [UNNotificationRequest] {
        // O iPhone guarda no máximo 64.
        itens.prefix(60).compactMap { item in
            guard let id = item["id"] as? String, let titulo = item["titulo"] as? String, let em = (item["em"] as? NSNumber)?.doubleValue else { return nil }
            let falta = em - agora.timeIntervalSince1970
            guard falta > 1 else { return nil }
            let aviso = UNMutableNotificationContent()
            aviso.title = item["tipo"] as? String == "compromisso" ? "OVI: compromisso" : "OVI: lembrete"
            aviso.body = titulo
            aviso.sound = .default
            return UNNotificationRequest(identifier: "item-\(id)", content: aviso, trigger: UNTimeIntervalNotificationTrigger(timeInterval: falta, repeats: false))
        }
    }
}
