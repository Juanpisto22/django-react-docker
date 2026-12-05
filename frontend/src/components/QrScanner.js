import React, { useEffect, useRef, useState, useMemo } from "react";
import { Html5Qrcode, Html5QrcodeScannerState } from "html5-qrcode";

const QrScanner = ({ onScanSuccess, scannerKey = 0 }) => {
    const scannerRef = useRef(null);
    const lastScanned = useRef("");
    const [cameras, setCameras] = useState([]);
    const [selectedCamera, setSelectedCamera] = useState(null);
    const [status, setStatus] = useState("Buscando camaras...");
    const [errorMessage, setErrorMessage] = useState("");

    const regionId = useMemo(() => `qr-reader-${scannerKey}`, [scannerKey]);
    const isSecureCameraContext =
        typeof window === "undefined" ||
        window.isSecureContext ||
        window.location.hostname === "localhost" ||
        window.location.hostname === "127.0.0.1";

    useEffect(() => {
        let isMounted = true;

        if (!isSecureCameraContext) {
            setStatus("Camara bloqueada por HTTP");
            setErrorMessage("Abre la app en localhost o usa HTTPS para permitir la camara.");
            return () => {
                isMounted = false;
            };
        }

        Html5Qrcode.getCameras()
            .then((devices) => {
                if (!isMounted) return;

                if (devices.length) {
                    setCameras(devices);
                    setSelectedCamera(devices.length > 1 ? devices[devices.length - 1].id : devices[0].id);
                    setStatus("Camara detectada");
                    setErrorMessage("");
                } else {
                    setStatus("Sin camaras disponibles");
                    setErrorMessage("No se encontro una camara. Revisa permisos del navegador.");
                }
            })
            .catch((error) => {
                console.error("Error obteniendo camaras:", error);
                if (isMounted) {
                    setStatus("No se pudo acceder a la camara");
                    setErrorMessage(error?.message || "Revisa los permisos de camara del navegador.");
                }
            });

        return () => {
            isMounted = false;
        };
    }, [isSecureCameraContext]);

    useEffect(() => {
        let cancelled = false;

        if (!selectedCamera) return;

        lastScanned.current = "";
        setStatus("Iniciando camara...");
        setErrorMessage("");

        const startScanner = async () => {
            try {
                if (scannerRef.current) {
                    try {
                        if (
                            typeof scannerRef.current.getState === "function" &&
                            scannerRef.current.getState() === Html5QrcodeScannerState.SCANNING
                        ) {
                            await scannerRef.current.stop();
                        }
                    } catch (e) {}

                    try {
                        await scannerRef.current.clear();
                    } catch (e) {}

                    scannerRef.current = null;
                }

                if (cancelled) return;

                const scanner = new Html5Qrcode(regionId);
                scannerRef.current = scanner;

                await scanner.start(
                    selectedCamera,
                    {
                        fps: 10,
                        qrbox: { width: 240, height: 240 },
                        aspectRatio: 1.333,
                    },
                    (decodedText) => {
                        const texto = decodedText?.trim();

                        if (!texto) return;

                        if (texto !== lastScanned.current) {
                            lastScanned.current = texto;
                            onScanSuccess(texto);
                        }
                    },
                    () => {}
                );

                if (!cancelled) {
                    setStatus("Escaner activo");
                    setErrorMessage("");
                }
            } catch (error) {
                console.error("Error iniciando scanner:", error);
                if (!cancelled) {
                    setStatus("No inicio la camara");
                    setErrorMessage(error?.message || "Revisa permisos, HTTPS o que otra app no este usando la camara.");
                }
            }
        };

        startScanner();

        return () => {
            cancelled = true;

            const stopScanner = async () => {
                if (scannerRef.current) {
                    try {
                        if (
                            typeof scannerRef.current.getState === "function" &&
                            scannerRef.current.getState() === Html5QrcodeScannerState.SCANNING
                        ) {
                            await scannerRef.current.stop();
                        }
                    } catch (e) {}

                    try {
                        await scannerRef.current.clear();
                    } catch (e) {}

                    scannerRef.current = null;
                }
            };

            stopScanner();
        };
    }, [selectedCamera, onScanSuccess, regionId]);

    return (
        <div className="vp-qr mx-auto w-full max-w-md">
            <div className="vp-qr-status rounded-md border border-cyan-300/25 bg-slate-950/45 px-4 py-3 text-center">
                <p className="text-sm font-black uppercase text-cyan-100">{status}</p>
                {errorMessage && (
                    <p className="mt-1 text-sm font-semibold text-amber-100">
                        {errorMessage}
                    </p>
                )}
            </div>

            {cameras.length > 1 && (
                <select
                    className="vp-focus vp-qr-select w-full max-w-xs rounded-md border border-cyan-300/30 bg-slate-950/80 p-3 text-cyan-50"
                    value={selectedCamera || ""}
                    onChange={(e) => setSelectedCamera(e.target.value)}
                >
                    {cameras.map((cam) => (
                        <option key={cam.id} value={cam.id}>
                            {cam.label || `Camara ${cam.id}`}
                        </option>
                    ))}
                </select>
            )}

            <div
                id={regionId}
                className="vp-scan-frame vp-qr-frame rounded-lg"
            />
        </div>
    );
};

export default QrScanner;
