import AVFoundation
import Speech

/// Fala em texto do iPhone. Quando o aparelho sabe português sozinho, o áudio não sai dele.
/// Tudo acontece na fila principal, menos o bloco que recebe o áudio.
final class Voz: NSObject {
    /// (tipo, valor): "fala", "texto", "erro" ou "fim".
    var avisar: ((String, String) -> Void)?

    private let motor = AVAudioEngine()
    private var pedido: SFSpeechAudioBufferRecognitionRequest?
    private var tarefa: SFSpeechRecognitionTask?
    private var espera: Timer?
    private var texto = ""
    /// Muda a cada escuta: respostas atrasadas da anterior são ignoradas.
    private var vez = 0

    func comecar(idioma: String) {
        cancelar()
        let minha = vez
        SFSpeechRecognizer.requestAuthorization { situacao in
            AVAudioApplication.requestRecordPermission { microfone in
                DispatchQueue.main.async {
                    guard minha == self.vez else { return }
                    guard situacao == .authorized, microfone else { return self.falhar("not-allowed") }
                    self.escutar(idioma, minha)
                }
            }
        }
    }

    private func escutar(_ idioma: String, _ minha: Int) {
        guard let reconhecedor = SFSpeechRecognizer(locale: Locale(identifier: idioma)) else { return falhar("language-not-supported") }
        guard reconhecedor.isAvailable else { return falhar("network") }
        do {
            let sessao = AVAudioSession.sharedInstance()
            try sessao.setCategory(.playAndRecord, mode: .default, options: [.defaultToSpeaker, .allowBluetoothHFP, .duckOthers])
            try sessao.setActive(true)
            let entrada = motor.inputNode, formato = entrada.outputFormat(forBus: 0)
            guard formato.sampleRate > 0, formato.channelCount > 0 else { return falhar("audio-capture") }
            let novo = SFSpeechAudioBufferRecognitionRequest()
            novo.shouldReportPartialResults = true
            novo.addsPunctuation = true
            novo.requiresOnDeviceRecognition = reconhecedor.supportsOnDeviceRecognition
            entrada.installTap(onBus: 0, bufferSize: 1024, format: formato) { som, _ in novo.append(som) }
            pedido = novo
            motor.prepare()
            try motor.start()
            tarefa = reconhecedor.recognitionTask(with: novo) { resultado, erro in
                let ouvido = resultado?.bestTranscription.formattedString, acabou = resultado?.isFinal ?? false
                DispatchQueue.main.async {
                    guard minha == self.vez else { return }
                    if let ouvido, !ouvido.isEmpty {
                        if self.texto.isEmpty { self.avisar?("fala", "") }
                        self.texto = ouvido
                        self.avisar?("texto", ouvido)
                        // Parou de falar por um instante: a frase acabou.
                        if !acabou { self.esperar(1.4) }
                    }
                    // Erro sem nenhum texto costuma ser só silêncio.
                    if acabou || erro != nil { self.encerrar() }
                }
            }
            esperar(8)
        } catch { falhar("audio-capture") }
    }

    private func esperar(_ segundos: TimeInterval) {
        espera?.invalidate()
        espera = Timer.scheduledTimer(withTimeInterval: segundos, repeats: false) { [weak self] _ in self?.parar() }
    }

    /// Para de gravar e espera um pouco pelo texto final.
    func parar() {
        guard motor.isRunning else { return }
        soltarMicrofone()
        pedido?.endAudio()
        let minha = vez
        DispatchQueue.main.asyncAfter(deadline: .now() + 1.5) { if minha == self.vez { self.encerrar() } }
    }
    func cancelar() {
        vez += 1
        soltarMicrofone()
        tarefa?.cancel()
        tarefa = nil
        pedido = nil
        texto = ""
    }
    private func encerrar() { cancelar(); avisar?("fim", "") }
    private func falhar(_ erro: String) { cancelar(); avisar?("erro", erro) }

    private func soltarMicrofone() {
        espera?.invalidate()
        espera = nil
        guard motor.isRunning else { return }
        motor.stop()
        motor.inputNode.removeTap(onBus: 0)
        // Devolve o som normal, para o OVI responder em voz alta e a música voltar.
        try? AVAudioSession.sharedInstance().setCategory(.playback, mode: .default, options: [.mixWithOthers])
        try? AVAudioSession.sharedInstance().setActive(false, options: .notifyOthersOnDeactivation)
    }
}
