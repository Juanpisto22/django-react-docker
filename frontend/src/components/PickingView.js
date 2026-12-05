import React, { useEffect, useState, useCallback, useRef } from "react";
import axios from "axios";
import { useParams, useNavigate, Link } from "react-router-dom";
import QrScanner from "./QrScanner";
import { BASE_URL } from "../config/api";
import { getCompuertaNombre } from "../config/tarea";
import { requestAppFullscreen } from "../config/fullscreen";
import {
    normalizeVoiceText,
    parseSpokenNumber,
} from "../config/spanishNumbers";
import { useVoiceControl } from "../hooks/useVoiceControl";

const PickingView = () => {
    const { tareaId } = useParams();
    const navigate = useNavigate();

    const [tarea, setTarea] = useState(null);
    const [step, setStep] = useState("ubicacion");
    const [productoIndex, setProductoIndex] = useState(0);
    const [mensaje, setMensaje] = useState("");
    const [finalizado, setFinalizado] = useState(false);
    const [scannerKey, setScannerKey] = useState(0);
    const [siguienteTarea, setSiguienteTarea] = useState(null);
    const [consultandoSiguiente, setConsultandoSiguiente] = useState(false);

    const token = localStorage.getItem("access_token");
    const bloqueoHastaRef = useRef(0);
    const continuarRef = useRef(null);
    const volverMenuRef = useRef(null);

    const bloquearLectura = (ms = 1200) => {
        bloqueoHastaRef.current = Date.now() + ms;
    };

    const puedeLeer = () => Date.now() >= bloqueoHastaRef.current;

    const reiniciarScanner = () => {
        setScannerKey((prev) => prev + 1);
    };

    const handleKeyDown = (e) => {
        if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            e.currentTarget.click();
        }
    };

    useEffect(() => {
        const obtenerTarea = async () => {
            try {
                const response = await axios.get(`${BASE_URL}/api/tareas/${tareaId}/`, {
                    headers: { Authorization: `Bearer ${token}` },
                });

                setTarea(response.data);
            } catch (error) {
                console.error("Error al cargar la tarea", error);
                setMensaje("Error al cargar la tarea");
            }
        };

        if (tareaId && token) {
            obtenerTarea();
        }
    }, [tareaId, token]);

    useEffect(() => {
        if (finalizado) {
            if (siguienteTarea?.id && continuarRef.current) {
                continuarRef.current.focus();
            } else if (volverMenuRef.current) {
                volverMenuRef.current.focus();
            }
        }
    }, [finalizado, siguienteTarea, consultandoSiguiente]);

    const productoActual = tarea?.productos_detalle?.[productoIndex];

    const normalizar = (texto) => (texto || "").trim().toUpperCase();

    const buscarSiguienteTarea = async () => {
        try {
            setConsultandoSiguiente(true);

            const response = await axios.get(`${BASE_URL}/api/tareas/`, {
                headers: { Authorization: `Bearer ${token}` },
            });

            const lista = Array.isArray(response.data)
                ? response.data
                : response.data.results || [];

            const tareasPendientes = lista.filter((item) => (
                Number(item.id) !== Number(tarea.id) &&
                Number(item.operador) === Number(tarea.operador) &&
                String(item.estado).toLowerCase() === "pendiente"
            ));

            setSiguienteTarea(tareasPendientes.length > 0 ? tareasPendientes[0] : null);
        } catch (error) {
            console.error("Error buscando siguiente tarea", error);
            setSiguienteTarea(null);
        } finally {
            setConsultandoSiguiente(false);
        }
    };

    const finalizarTarea = async () => {
        try {
            await axios.put(
                `${BASE_URL}/api/tareas/${tarea.id}/completar/`,
                {},
                { headers: { Authorization: `Bearer ${token}` } }
            );

            setFinalizado(true);
            await buscarSiguienteTarea();
        } catch (error) {
            console.error("Error al finalizar tarea", error);
            setMensaje("Error al finalizar la tarea");
        }
    };

    const validarPaso = useCallback((data) => {
        if (!puedeLeer()) return;
        if (!productoActual && step !== "compuerta") return;

        const valorEscaneado = normalizar(data);

        if (step === "ubicacion") {
            const ubicacionEsperada = normalizar(productoActual?.producto?.posicion_bodega);

            if (valorEscaneado === ubicacionEsperada) {
                setMensaje("Ubicacion confirmada");
                setStep("producto");
                bloquearLectura(1500);
            } else {
                setMensaje("Ubicacion incorrecta");
            }
        } else if (step === "producto") {
            const codigoEsperado = normalizar(productoActual?.producto?.codigo);

            if (valorEscaneado === codigoEsperado) {
                setMensaje("Producto confirmado");
                setStep("cantidad");
                bloquearLectura(1200);
            } else {
                setMensaje("Producto incorrecto");
            }
        } else if (step === "compuerta") {
            const compuertaEsperada = normalizar(getCompuertaNombre(tarea));

            if (valorEscaneado === compuertaEsperada) {
                setMensaje("Compuerta confirmada");
                finalizarTarea();
            } else {
                setMensaje("Compuerta incorrecta");
            }
        }
    }, [productoActual, step, tarea]);

    const confirmarCantidad = () => {
        if (!tarea?.productos_detalle?.length) return;

        if (productoIndex + 1 < tarea.productos_detalle.length) {
            setProductoIndex((prev) => prev + 1);
            setStep("ubicacion");
            setMensaje("");
            bloquearLectura(1200);
            reiniciarScanner();
        } else {
            setStep("compuerta");
            setMensaje(`Dirigete a la compuerta: ${getCompuertaNombre(tarea)}`);
            bloquearLectura(1200);
            reiniciarScanner();
        }
    };

    const continuarConSiguiente = () => {
        if (siguienteTarea?.id) {
            requestAppFullscreen();
            navigate(`/picking/${siguienteTarea.id}`);
            window.location.reload();
        }
    };

    const handleVoiceCommand = (transcript) => {
        const command = normalizeVoiceText(transcript);

        if (command.includes("pantalla")) {
            requestAppFullscreen();
            return;
        }

        if (command.includes("volver") || command.includes("menu")) {
            navigate("/operador");
            return;
        }

        if (
            finalizado &&
            siguienteTarea?.id &&
            (command.includes("continuar") || command.includes("siguiente"))
        ) {
            continuarConSiguiente();
            return;
        }

        if (step === "cantidad") {
            const spokenQuantity = parseSpokenNumber(command);
            const requiredQuantity = Number(productoActual?.cantidad_requerida);

            if (spokenQuantity === null) {
                setMensaje("No se entendio la cantidad. Dila nuevamente.");
                return;
            }

            if (spokenQuantity !== requiredQuantity) {
                setMensaje(
                    `Cantidad incorrecta: se escucho ${spokenQuantity}, se requieren ${requiredQuantity}.`
                );
                return;
            }

            setMensaje(`Cantidad ${spokenQuantity} confirmada`);
            confirmarCantidad();
            return;
        }

        setMensaje("Comando de voz no reconocido");
    };

    const { voiceEnabled, voiceStatus, toggleVoice } =
        useVoiceControl(handleVoiceCommand);

    const stepLabel = {
        ubicacion: "Ubicacion",
        producto: "Producto",
        cantidad: "Cantidad",
        compuerta: "Compuerta",
    }[step];

    let instruccion = "";
    let datoPrincipal = "";
    const compuertaNombre = getCompuertaNombre(tarea);

    if (step === "ubicacion") {
        instruccion = "Escanea la ubicacion";
        datoPrincipal = productoActual?.producto?.posicion_bodega;
    } else if (step === "producto") {
        instruccion = "Escanea el producto";
        datoPrincipal = productoActual?.producto?.codigo;
    } else if (step === "cantidad") {
        instruccion = "Di la cantidad tomada";
        datoPrincipal = `${productoActual?.cantidad_requerida} unidad(es)`;
    } else if (step === "compuerta") {
        instruccion = "Escanea la compuerta";
        datoPrincipal = compuertaNombre;
    }

    if (!tarea) {
        return (
            <div className="vp-screen flex min-h-screen items-center justify-center px-4">
                <div className="vp-panel vp-appear rounded-lg p-8 text-center">
                    <div className="vp-pulse mx-auto mb-5 h-4 w-4 rounded-full bg-cyan-300" />
                    <p className="text-2xl font-black text-white">Cargando tarea...</p>
                </div>
            </div>
        );
    }

    if (finalizado) {
        return (
            <div className="vp-screen flex min-h-screen items-center justify-center px-4 py-8">
                <div className="vp-panel vp-appear w-full max-w-md rounded-lg p-8 text-center">
                    <p className="text-sm font-semibold uppercase text-emerald-200/80">
                        VisionPick
                    </p>
                    <h2 className="vp-title mb-5 text-4xl font-black">Tarea completada</h2>

                    {consultandoSiguiente ? (
                        <p className="text-lg font-semibold text-slate-200">
                            Consultando siguiente tarea...
                        </p>
                    ) : siguienteTarea ? (
                        <div className="flex flex-col gap-3">
                            <p className="font-semibold text-slate-200">
                                Hay otra tarea pendiente.
                            </p>
                            <button
                                ref={continuarRef}
                                onClick={continuarConSiguiente}
                                onKeyDown={handleKeyDown}
                                tabIndex={0}
                                className="vp-primary vp-focus rounded-md px-6 py-4 text-lg font-black transition"
                            >
                                Continuar
                            </button>
                            <Link
                                ref={volverMenuRef}
                                to="/operador"
                                onKeyDown={handleKeyDown}
                                tabIndex={0}
                                className="vp-focus rounded-md border border-slate-500/50 px-6 py-3 font-bold text-slate-100"
                            >
                                Volver al menu
                            </Link>
                        </div>
                    ) : (
                        <Link
                            ref={volverMenuRef}
                            to="/operador"
                            onKeyDown={handleKeyDown}
                            tabIndex={0}
                            className="vp-primary vp-focus block rounded-md px-6 py-4 text-lg font-black transition"
                        >
                            Volver al menu
                        </Link>
                    )}
                </div>
            </div>
        );
    }

    const debeMostrarScanner = step === "ubicacion" || step === "producto" || step === "compuerta";

    return (
        <div className="vp-screen vp-picking-screen">
            <div className="vp-picking-shell">
                <div className="vp-picking-header text-center">
                    <p className="text-sm font-semibold uppercase text-cyan-200/70">
                        VisionPick
                    </p>
                    <h1 className="vp-title text-4xl font-black">{stepLabel}</h1>
                </div>

                <div className="vp-panel vp-appear vp-picking-panel">
                    <div className="vp-picking-content">
                        {debeMostrarScanner && (
                            <div className="vp-picking-scanner">
                                <QrScanner
                                    key={scannerKey}
                                    scannerKey={scannerKey}
                                    onScanSuccess={validarPaso}
                                />
                            </div>
                        )}

                        <div className="vp-picking-info">
                            <p className="vp-picking-instruction">
                                {instruccion}
                            </p>
                            <p className="vp-picking-main-data">
                                {datoPrincipal}
                            </p>
                            {productoActual?.producto?.nombre && step !== "compuerta" && (
                                <p className="vp-picking-product">
                                    {productoActual.producto.nombre}
                                </p>
                            )}

                            <div className="vp-picking-stats">
                                <div className="vp-picking-stat">
                                    <p>Tarea</p>
                                    <strong>#{tarea.id}</strong>
                                </div>
                                <div className="vp-picking-stat">
                                    <p>Item</p>
                                    <strong>
                                        {productoIndex + 1}/{tarea.productos_detalle?.length || 1}
                                    </strong>
                                </div>
                                <div className="vp-picking-stat">
                                    <p>Compuerta</p>
                                    <strong>{compuertaNombre}</strong>
                                </div>
                            </div>

                            <div className="vp-voice-control">
                                <button
                                    type="button"
                                    onClick={toggleVoice}
                                    className="vp-focus vp-voice-button"
                                >
                                    {voiceEnabled ? "Voz ON" : "Voz OFF"}
                                </button>
                                <span>{voiceStatus}</span>
                            </div>

                            {mensaje && (
                                <div className="vp-picking-message">
                                    {mensaje}
                                </div>
                            )}

                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PickingView;
