import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useRef,
    useState,
} from "react";

const VoiceControlContext = createContext(null);

const WEB_SPEECH_ERRORS = {
    "not-allowed": "Permiso de voz bloqueado",
    "service-not-allowed": "Servicio de voz bloqueado",
    "audio-capture": "No se encontro el microfono",
    network: "El reconocimiento web requiere Internet",
    "language-not-supported": "Idioma de voz no soportado",
};

const floatTo16BitPCM = (input) => {
    const output = new Int16Array(input.length);

    for (let index = 0; index < input.length; index += 1) {
        const sample = Math.max(-1, Math.min(1, input[index]));
        output[index] = sample < 0 ? sample * 0x8000 : sample * 0x7fff;
    }

    return output.buffer;
};

export const VoiceControlProvider = ({ children }) => {
    const [voiceEnabled, setVoiceEnabled] = useState(false);
    const [voiceStatus, setVoiceStatus] = useState("Voz inactiva");
    const [voiceEngine, setVoiceEngine] = useState(null);
    const commandHandlerRef = useRef(null);
    const socketRef = useRef(null);
    const streamRef = useRef(null);
    const audioContextRef = useRef(null);
    const audioSourceRef = useRef(null);
    const audioProcessorRef = useRef(null);
    const silentGainRef = useRef(null);
    const browserRecognitionRef = useRef(null);
    const browserRestartTimerRef = useRef(null);
    const shouldListenRef = useRef(false);

    const registerHandler = useCallback((handler) => {
        commandHandlerRef.current = handler;

        return () => {
            if (commandHandlerRef.current === handler) {
                commandHandlerRef.current = null;
            }
        };
    }, []);

    const releaseLocalAudio = useCallback(() => {
        if (audioProcessorRef.current) {
            audioProcessorRef.current.onaudioprocess = null;
            audioProcessorRef.current.disconnect();
            audioProcessorRef.current = null;
        }

        audioSourceRef.current?.disconnect();
        audioSourceRef.current = null;
        silentGainRef.current?.disconnect();
        silentGainRef.current = null;
        streamRef.current?.getTracks().forEach((track) => track.stop());
        streamRef.current = null;

        if (audioContextRef.current) {
            audioContextRef.current.close().catch(() => {});
            audioContextRef.current = null;
        }
    }, []);

    const stopVoice = useCallback(() => {
        shouldListenRef.current = false;
        window.clearTimeout(browserRestartTimerRef.current);

        if (socketRef.current) {
            socketRef.current.onclose = null;
            socketRef.current.close();
            socketRef.current = null;
        }

        if (browserRecognitionRef.current) {
            browserRecognitionRef.current.onend = null;
            try {
                browserRecognitionRef.current.abort();
            } catch (error) {
                console.warn("No se pudo detener el reconocimiento web:", error);
            }
            browserRecognitionRef.current = null;
        }

        releaseLocalAudio();
        setVoiceEnabled(false);
        setVoiceEngine(null);
        setVoiceStatus("Voz inactiva");
    }, [releaseLocalAudio]);

    const startBrowserFallback = useCallback(() => {
        const SpeechRecognition =
            window.SpeechRecognition || window.webkitSpeechRecognition;

        if (!shouldListenRef.current || !SpeechRecognition) {
            setVoiceEnabled(false);
            setVoiceEngine(null);
            setVoiceStatus(
                SpeechRecognition
                    ? "Voz detenida"
                    : "Servidor de voz local no disponible"
            );
            return false;
        }

        const recognition = new SpeechRecognition();
        recognition.lang = "es-CO";
        recognition.continuous = false;
        recognition.interimResults = false;
        browserRecognitionRef.current = recognition;
        setVoiceEngine("web");

        recognition.onstart = () => {
            setVoiceEnabled(true);
            setVoiceStatus("Voz web activa");
        };

        recognition.onresult = (event) => {
            const lastResult = event.results[event.results.length - 1];
            const transcript = lastResult?.[0]?.transcript?.trim() || "";

            if (transcript) {
                setVoiceStatus(`Oido: ${transcript}`);
                commandHandlerRef.current?.(transcript);
            }
        };

        recognition.onerror = (event) => {
            setVoiceStatus(
                WEB_SPEECH_ERRORS[event.error] || `Error de voz: ${event.error}`
            );
            if (event.error !== "no-speech" && event.error !== "aborted") {
                shouldListenRef.current = false;
            }
        };

        recognition.onend = () => {
            if (!shouldListenRef.current) {
                browserRecognitionRef.current = null;
                setVoiceEnabled(false);
                return;
            }

            browserRestartTimerRef.current = window.setTimeout(() => {
                try {
                    recognition.start();
                } catch (error) {
                    browserRecognitionRef.current = null;
                    setVoiceEnabled(false);
                    setVoiceStatus("No se pudo reiniciar la voz web");
                }
            }, 250);
        };

        try {
            recognition.start();
            return true;
        } catch (error) {
            browserRecognitionRef.current = null;
            setVoiceStatus("No se pudo iniciar la voz web");
            return false;
        }
    }, []);

    const startVoice = useCallback(async () => {
        if (
            socketRef.current ||
            browserRecognitionRef.current ||
            streamRef.current
        ) {
            return true;
        }

        if (!window.isSecureContext) {
            setVoiceStatus("La voz requiere HTTPS");
            return false;
        }

        if (!navigator.mediaDevices?.getUserMedia) {
            setVoiceStatus("Este navegador no permite capturar audio");
            return false;
        }

        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!AudioContext) {
            setVoiceStatus("Audio local no soportado");
            return false;
        }

        shouldListenRef.current = true;
        setVoiceStatus("Conectando voz local");

        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                audio: {
                    channelCount: 1,
                    echoCancellation: true,
                    noiseSuppression: true,
                },
                video: false,
            });
            const audioContext = new AudioContext();
            await audioContext.resume();

            streamRef.current = stream;
            audioContextRef.current = audioContext;

            const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
            const voicePort = process.env.REACT_APP_VOICE_PORT || "8000";
            const socket = new WebSocket(
                `${protocol}//${window.location.hostname}:${voicePort}/ws/voice/`
            );
            socket.binaryType = "arraybuffer";
            socketRef.current = socket;

            socket.onopen = () => {
                socket.send(JSON.stringify({
                    type: "start",
                    sampleRate: audioContext.sampleRate,
                }));
            };

            socket.onmessage = (event) => {
                const message = JSON.parse(event.data);

                if (message.type === "ready") {
                    const source = audioContext.createMediaStreamSource(stream);
                    const processor = audioContext.createScriptProcessor(4096, 1, 1);
                    const silentGain = audioContext.createGain();
                    silentGain.gain.value = 0;

                    processor.onaudioprocess = (audioEvent) => {
                        if (socket.readyState !== WebSocket.OPEN) return;
                        const channelData = audioEvent.inputBuffer.getChannelData(0);
                        socket.send(floatTo16BitPCM(channelData));
                    };

                    source.connect(processor);
                    processor.connect(silentGain);
                    silentGain.connect(audioContext.destination);

                    audioSourceRef.current = source;
                    audioProcessorRef.current = processor;
                    silentGainRef.current = silentGain;
                    setVoiceEngine("local");
                    setVoiceEnabled(true);
                    setVoiceStatus("Voz local activa");
                } else if (message.type === "partial") {
                    setVoiceStatus(`Oyendo: ${message.text}`);
                } else if (message.type === "result") {
                    setVoiceStatus(`Oido: ${message.text}`);
                    commandHandlerRef.current?.(message.text);
                } else if (message.type === "error") {
                    setVoiceStatus(message.message || "Error del servidor de voz");
                    socket.close();
                }
            };

            socket.onerror = () => {
                setVoiceStatus("No se pudo conectar con Vosk");
            };

            socket.onclose = () => {
                socketRef.current = null;
                releaseLocalAudio();

                if (shouldListenRef.current) {
                    setVoiceStatus("Vosk no disponible; usando voz web");
                    startBrowserFallback();
                }
            };

            return true;
        } catch (error) {
            releaseLocalAudio();
            setVoiceStatus(
                error.name === "NotAllowedError"
                    ? "Permiso de microfono rechazado"
                    : "No se pudo iniciar el audio local"
            );
            return startBrowserFallback();
        }
    }, [releaseLocalAudio, startBrowserFallback]);

    const toggleVoice = useCallback(() => {
        if (shouldListenRef.current) {
            stopVoice();
        } else {
            startVoice();
        }
    }, [startVoice, stopVoice]);

    useEffect(() => stopVoice, [stopVoice]);

    const value = useMemo(() => ({
        voiceEnabled,
        voiceStatus,
        voiceEngine,
        registerHandler,
        startVoice,
        stopVoice,
        toggleVoice,
    }), [
        registerHandler,
        startVoice,
        stopVoice,
        toggleVoice,
        voiceEnabled,
        voiceEngine,
        voiceStatus,
    ]);

    return (
        <VoiceControlContext.Provider value={value}>
            {children}
        </VoiceControlContext.Provider>
    );
};

export const useVoiceControl = (onCommand, { autoStart = true } = {}) => {
    const voiceControl = useContext(VoiceControlContext);

    if (!voiceControl) {
        throw new Error("useVoiceControl requiere VoiceControlProvider");
    }

    const { registerHandler, startVoice } = voiceControl;

    useEffect(
        () => registerHandler(onCommand),
        [onCommand, registerHandler]
    );

    useEffect(() => {
        if (autoStart) {
            startVoice();
        }
    }, [autoStart, startVoice]);

    return voiceControl;
};
