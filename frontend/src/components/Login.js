import React, { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { BASE_URL } from "../config/api";
import { normalizeVoiceText } from "../config/spanishNumbers";
import { useVoiceControl } from "../hooks/useVoiceControl";

const Login = () => {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [hostCopied, setHostCopied] = useState(false);
    const [microphoneStatus, setMicrophoneStatus] = useState("Solicitando microfono");
    const [microphoneGranted, setMicrophoneGranted] = useState(false);
    const microphoneRequestedRef = useRef(false);
    const usernameRef = useRef(null);
    const navigate = useNavigate();
    const deviceHost = window.location.host;

    const requestMicrophonePermission = useCallback(async () => {
        if (!window.isSecureContext) {
            setMicrophoneStatus("El microfono requiere HTTPS");
            return;
        }

        if (!navigator.mediaDevices?.getUserMedia) {
            setMicrophoneStatus("Microfono no disponible");
            return;
        }

        setMicrophoneStatus("Esperando permiso");

        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            stream.getTracks().forEach((track) => track.stop());
            setMicrophoneGranted(true);
            setMicrophoneStatus("Microfono autorizado");
        } catch (error) {
            console.error("No se pudo autorizar el microfono:", error);
            setMicrophoneGranted(false);
            setMicrophoneStatus(
                error.name === "NotAllowedError"
                    ? "Permiso de microfono rechazado"
                    : "No se pudo acceder al microfono"
            );
        }
    }, []);

    useEffect(() => {
        if (!microphoneRequestedRef.current) {
            microphoneRequestedRef.current = true;
            requestMicrophonePermission();
        }
    }, [requestMicrophonePermission]);

    const copyDeviceHost = async () => {
        try {
            await navigator.clipboard.writeText(deviceHost);
            setHostCopied(true);
            window.setTimeout(() => setHostCopied(false), 2000);
        } catch (error) {
            console.error("No se pudo copiar la direccion:", error);
        }
    };

    const performLogin = useCallback(async () => {
        if (!username || !password) {
            usernameRef.current?.focus();
            return;
        }

        try {
            const response = await axios.post(`${BASE_URL}/api/token/`, {
                username,
                password,
            });

            localStorage.setItem("access_token", response.data.access);
            localStorage.setItem("refresh_token", response.data.refresh);
            localStorage.setItem("role", response.data.role);

            if (response.data.role === "administrador") {
                navigate("/admin");
            } else if (response.data.role === "operador") {
                navigate("/operador");
            } else {
                alert("No tienes un rol asignado valido.");
            }
        } catch (error) {
            console.error(error);
            alert("Error de autenticacion.");
        }
    }, [navigate, password, username]);

    const handleVoiceCommand = useCallback((transcript) => {
        const command = normalizeVoiceText(transcript);

        if (
            command.includes("iniciar sesion") ||
            command.includes("ingresar") ||
            command.includes("entrar")
        ) {
            performLogin();
        }
    }, [performLogin]);

    const { voiceEnabled, voiceStatus, toggleVoice } = useVoiceControl(
        handleVoiceCommand,
        { autoStart: microphoneGranted }
    );

    const handleLogin = (e) => {
        e.preventDefault();
        performLogin();
    };

    return (
        <div className="vp-screen flex items-center justify-center px-4 py-8">
            <div className="fixed right-3 top-3 z-10 flex items-center gap-2 rounded-md border border-cyan-300/25 bg-slate-950/80 px-3 py-2 shadow-lg backdrop-blur">
                <div className="min-w-0">
                    <p className="text-xs font-bold uppercase text-cyan-100/60">
                        IP del servidor
                    </p>
                    <code className="block max-w-48 overflow-hidden text-ellipsis whitespace-nowrap text-sm font-bold text-cyan-100">
                        {deviceHost}
                    </code>
                </div>
                <button
                    type="button"
                    onClick={copyDeviceHost}
                    className="vp-focus flex-none rounded border border-cyan-300/30 bg-cyan-300/10 px-2 py-1 text-xs font-bold text-cyan-100"
                >
                    {hostCopied ? "Copiado" : "Copiar"}
                </button>
            </div>

            <div className="vp-panel vp-appear w-full max-w-sm rounded-lg p-7">
                <div className="mb-7 text-center">
                    <div className="vp-float mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full border border-cyan-300/40 bg-cyan-300/10 text-3xl font-black text-cyan-100">
                        VP
                    </div>
                    <h1 className="vp-title text-4xl font-black">VisionPick</h1>
                    <p className="mt-2 text-sm font-medium text-cyan-100/75">
                        Picking asistido por vision
                    </p>
                    <div className="mt-4 flex items-center justify-center gap-2 text-xs font-bold">
                        <span
                            className={`h-2 w-2 rounded-full ${
                                voiceEnabled ? "bg-green-400" : "bg-amber-300"
                            }`}
                        />
                        <span className={voiceEnabled ? "text-green-200" : "text-amber-200"}>
                            {microphoneGranted ? voiceStatus : microphoneStatus}
                        </span>
                        {microphoneGranted ? (
                            <button
                                type="button"
                                onClick={toggleVoice}
                                className="vp-focus rounded border border-cyan-200/30 bg-cyan-200/10 px-2 py-1 text-cyan-100"
                            >
                                {voiceEnabled ? "Voz ON" : "Voz OFF"}
                            </button>
                        ) : (
                            <button
                                type="button"
                                onClick={requestMicrophonePermission}
                                className="vp-focus rounded border border-amber-200/30 bg-amber-200/10 px-2 py-1 text-amber-100"
                            >
                                Permitir
                            </button>
                        )}
                    </div>
                </div>

                <form onSubmit={handleLogin}>
                    <div className="mb-4">
                        <label className="mb-1 block text-sm font-semibold text-slate-200">
                            Usuario
                        </label>
                        <input
                            ref={usernameRef}
                            type="text"
                            placeholder="Usuario"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            className="vp-focus w-full rounded-md border border-slate-500/40 bg-slate-950/70 px-4 py-3 text-slate-50 placeholder:text-slate-500"
                            required
                        />
                    </div>
                    <div className="mb-6">
                        <label className="mb-1 block text-sm font-semibold text-slate-200">
                            Contrasena
                        </label>
                        <input
                            type="password"
                            placeholder="Contrasena"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="vp-focus w-full rounded-md border border-slate-500/40 bg-slate-950/70 px-4 py-3 text-slate-50 placeholder:text-slate-500"
                            required
                        />
                    </div>
                    <button
                        type="submit"
                        className="vp-primary vp-focus w-full rounded-md py-3 text-base font-bold transition"
                    >
                        Iniciar sesion
                    </button>
                </form>
            </div>
        </div>
    );
};

console.log("BASE_URL:", BASE_URL);

export default Login;
