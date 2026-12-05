import React from "react";
import { useNavigate } from "react-router-dom";

const Admin = () => {
    const navigate = useNavigate();

    return (
        <div className="vp-screen flex min-h-screen items-center justify-center px-4">
            <div className="vp-panel vp-appear w-full max-w-md rounded-lg p-8 text-center">
                <div className="mb-6">
                    <p className="text-sm font-semibold uppercase text-cyan-200/70">
                        VisionPick
                    </p>
                    <h2 className="vp-title text-3xl font-black">Panel administrador</h2>
                </div>

                <div className="flex flex-col gap-4">
                    <button
                        onClick={() => navigate("/inventario")}
                        className="vp-focus rounded-md border border-cyan-300/30 bg-cyan-400/10 py-3 font-bold text-cyan-50 transition hover:bg-cyan-400/20"
                    >
                        Ver productos
                    </button>

                    <button
                        onClick={() => navigate("/asignar-tarea")}
                        className="vp-primary vp-focus rounded-md py-3 font-bold transition"
                    >
                        Asignar tareas
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Admin;
