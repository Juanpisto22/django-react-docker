import React, { useCallback, useEffect, useState, useRef } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { BASE_URL } from "../config/api";
import { getCompuertaNombre } from "../config/tarea";
import { requestAppFullscreen } from "../config/fullscreen";
import { normalizeVoiceText } from "../config/spanishNumbers";
import { useVoiceControl } from "../hooks/useVoiceControl";

const tiempoDesde = (fecha) => {
    const ahora = new Date();
    const creada = new Date(fecha);
    const diffMs = ahora - creada;

    const segundos = Math.floor(diffMs / 1000);
    const minutos = Math.floor(segundos / 60);
    const horas = Math.floor(minutos / 60);
    const dias = Math.floor(horas / 24);

    if (dias > 0) return `${dias} dia${dias > 1 ? "s" : ""}`;
    if (horas > 0) return `${horas} hora${horas > 1 ? "s" : ""}`;
    if (minutos > 0) return `${minutos} minuto${minutos > 1 ? "s" : ""}`;
    return "Ahora";
};

const TareasOperador = () => {
    const [tarea, setTarea] = useState(null);
    const token = localStorage.getItem("access_token");
    const empezarRef = useRef(null);
    const navigate = useNavigate();

    useEffect(() => {
        obtenerTarea();
    }, []);

    useEffect(() => {
        if (tarea && empezarRef.current) {
            empezarRef.current.focus();
        }
    }, [tarea]);

    const obtenerTarea = async () => {
        try {
            const response = await axios.get(`${BASE_URL}/api/tareas/`, {
                headers: { Authorization: `Bearer ${token}` },
            });

            const pendientesOrdenadas = response.data
                .filter((t) => t.estado === "pendiente")
                .sort((a, b) => new Date(a.fecha_creacion) - new Date(b.fecha_creacion));

            if (pendientesOrdenadas.length > 0) {
                setTarea(pendientesOrdenadas[0]);
            }
        } catch (error) {
            console.error("Error al obtener tareas", error);
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === "Enter" || e.key === " ") {
            e.currentTarget.click();
        }
    };

    const handleStartPicking = useCallback(async () => {
        if (!tarea?.id) return;

        await requestAppFullscreen();
        navigate(`/picking/${tarea.id}`);
    }, [navigate, tarea]);

    const handleVoiceCommand = useCallback((transcript) => {
        const command = normalizeVoiceText(transcript);

        if (
            command.includes("iniciar") ||
            command.includes("empezar") ||
            command.includes("picking") ||
            command.includes("continuar")
        ) {
            handleStartPicking();
        }
    }, [handleStartPicking]);

    const { voiceEnabled, voiceStatus, toggleVoice } =
        useVoiceControl(handleVoiceCommand);

    const compuertaNombre = getCompuertaNombre(tarea);

    return (
        <div className="vp-screen min-h-screen px-4 py-8">
            <div className="mx-auto max-w-4xl">
                <div className="mb-7 text-center">
                    <p className="text-sm font-semibold uppercase text-cyan-200/70">
                        VisionPick
                    </p>
                    <h2 className="vp-title text-4xl font-black">Tarea activa</h2>
                    <div className="vp-voice-control justify-center">
                        <button
                            type="button"
                            onClick={toggleVoice}
                            className="vp-focus vp-voice-button"
                        >
                            {voiceEnabled ? "Voz ON" : "Voz OFF"}
                        </button>
                        <span>{voiceStatus}</span>
                    </div>
                </div>

                {!tarea ? (
                    <div className="vp-panel vp-appear rounded-lg p-8 text-center">
                        <div className="vp-pulse mx-auto mb-4 h-3 w-3 rounded-full bg-emerald-300" />
                        <p className="text-xl font-bold text-slate-100">
                            No hay tareas pendientes.
                        </p>
                    </div>
                ) : (
                    <div className="vp-panel vp-appear rounded-lg border-l-4 border-cyan-300 p-6">
                        <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                            <div>
                                <p className="text-sm font-semibold uppercase text-cyan-200/70">
                                    Prioridad de entrada
                                </p>
                                <h3 className="text-3xl font-black text-white">
                                    Tarea #{tarea.id}
                                </h3>
                            </div>

                            <span className="rounded-full border border-amber-300/40 bg-amber-300/12 px-4 py-2 text-sm font-black text-amber-100">
                                Pendiente
                            </span>
                        </div>

                        <div className="mb-5 grid gap-3 md:grid-cols-2">
                            <div className="rounded-md border border-slate-600/50 bg-slate-950/45 p-4">
                                <p className="text-xs font-bold uppercase text-slate-400">
                                    Compuerta
                                </p>
                                <p className="text-2xl font-black text-cyan-100">
                                    {compuertaNombre}
                                </p>
                            </div>
                            <div className="rounded-md border border-slate-600/50 bg-slate-950/45 p-4">
                                <p className="text-xs font-bold uppercase text-slate-400">
                                    Creada hace
                                </p>
                                <p className="text-2xl font-black text-emerald-100">
                                    {tiempoDesde(tarea.fecha_creacion)}
                                </p>
                            </div>
                        </div>

                        <ul className="mb-5 space-y-2 text-slate-200">
                            {(tarea.productos_detalle ?? []).map((pt, idx) => (
                                <li
                                    key={idx}
                                    className="rounded-md border border-slate-700/70 bg-slate-950/35 px-4 py-3"
                                >
                                    <span className="font-bold text-white">
                                        {pt.producto.nombre}
                                    </span>
                                    <span className="ml-2 text-cyan-100">
                                        Cantidad: {pt.cantidad_requerida}
                                    </span>
                                </li>
                            ))}
                        </ul>

                        <button
                            ref={empezarRef}
                            type="button"
                            tabIndex={0}
                            aria-label="Empezar tarea"
                            onClick={handleStartPicking}
                            onKeyDown={handleKeyDown}
                            className="vp-primary vp-focus block w-full rounded-md px-4 py-4 text-center text-xl font-black transition"
                        >
                            Empezar picking
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default TareasOperador;
