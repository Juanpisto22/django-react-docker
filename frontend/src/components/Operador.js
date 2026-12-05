import React, { useCallback, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import { normalizeVoiceText } from "../config/spanishNumbers";
import { useVoiceControl } from "../hooks/useVoiceControl";

const Operador = () => {
    const tareasRef = useRef(null);
    const navigate = useNavigate();

    const handleVoiceCommand = useCallback((transcript) => {
        const command = normalizeVoiceText(transcript);

        if (
            command.includes("tarea") ||
            command.includes("continuar") ||
            command.includes("siguiente")
        ) {
            navigate("/tareas");
        }
    }, [navigate]);

    const { voiceEnabled, voiceStatus, toggleVoice } =
        useVoiceControl(handleVoiceCommand);

    useEffect(() => {
        tareasRef.current?.focus();
    }, []);

    const handleKeyDown = (e) => {
        if (e.key === "Enter" || e.key === " ") {
            e.currentTarget.click();
        }
    };

    return (
        <div className="vp-screen flex min-h-screen flex-col items-center justify-center px-4">
            <div className="vp-panel vp-appear w-full max-w-md rounded-lg p-7">
                <div className="mb-6 text-center">
                    <p className="text-sm font-semibold uppercase text-cyan-200/70">
                        VisionPick
                    </p>
                    <h2 className="vp-title text-3xl font-black">Modo operador</h2>
                    <p className="mt-2 text-slate-300">
                        Listo para tomar la siguiente tarea.
                    </p>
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

                <Link
                    ref={tareasRef}
                    to="/tareas"
                    tabIndex={0}
                    aria-label="Ver tareas"
                    onKeyDown={handleKeyDown}
                    className="vp-primary vp-focus block w-full rounded-md px-4 py-4 text-center text-lg font-black transition"
                >
                    Ver tareas
                </Link>
            </div>
        </div>
    );
};

export default Operador;
