import React, { useState, useEffect } from "react";
import axios from "axios";
import { BASE_URL } from "../config/api";

const AsignarTarea = () => {
    const [operadores, setOperadores] = useState([]);
    const [productos, setProductos] = useState([]);
    const [compuertas, setCompuertas] = useState([]);
    const [tarea, setTarea] = useState({
        operador: "",
        compuerta: "",
        productos: [],
    });

    const token = localStorage.getItem("access_token");

    useEffect(() => {
        obtenerOperadores();
        obtenerProductos();
        obtenerCompuertas();
    }, []);

    const obtenerCompuertas = async () => {
        try {
            const response = await axios.get(`${BASE_URL}/api/compuertas-disponibles/`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            setCompuertas(response.data);
        } catch (error) {
            console.error("Error al obtener compuertas", error);
        }
    };

    const obtenerOperadores = async () => {
        try {
            const accessToken = localStorage.getItem("access_token");
            if (!accessToken) {
                throw new Error("No se encontro el token de acceso.");
            }

            const response = await axios.get(`${BASE_URL}/api/usuarios/`, {
                headers: { Authorization: `Bearer ${accessToken}` },
            });
            setOperadores(response.data);
        } catch (error) {
            console.error("Error al obtener operadores", error.response?.data || error.message);
        }
    };

    const obtenerProductos = async () => {
        try {
            const response = await axios.get(`${BASE_URL}/api/productos/`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            setProductos(response.data);
        } catch (error) {
            console.error("Error al obtener productos", error);
        }
    };

    const agregarProducto = () => {
        setTarea({
            ...tarea,
            productos: [...tarea.productos, { producto_id: "", cantidad_requerida: 1 }],
        });
    };

    const actualizarProducto = (index, field, value) => {
        const nuevos = [...tarea.productos];
        nuevos[index][field] = value;
        setTarea({ ...tarea, productos: nuevos });
    };

    const enviarTarea = async (e) => {
        e.preventDefault();

        const payload = {
            operador: tarea.operador,
            compuerta: tarea.compuerta,
            productos: tarea.productos.map((p) => ({
                producto_id: Number(p.producto_id),
                cantidad_requerida: Number(p.cantidad_requerida),
            })),
        };

        try {
            await axios.post(`${BASE_URL}/api/tareas/`, payload, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json",
                },
            });
            alert("Tarea asignada exitosamente");
            setTarea({ operador: "", compuerta: "", productos: [] });
        } catch (error) {
            console.error("Error al asignar tarea", error.response?.data || error.message);
            alert("No se pudo asignar la tarea");
        }
    };

    return (
        <div className="vp-screen min-h-screen px-4 py-8">
            <div className="mx-auto max-w-4xl">
                <div className="mb-6 text-center">
                    <p className="text-sm font-semibold uppercase text-cyan-200/70">
                        VisionPick
                    </p>
                    <h2 className="vp-title text-4xl font-black">Asignar tarea</h2>
                </div>

                <form onSubmit={enviarTarea} className="vp-panel vp-appear space-y-4 rounded-lg p-6">
                    <select
                        required
                        className="vp-focus w-full rounded-md border border-slate-500/40 bg-slate-950/70 p-3 text-slate-50"
                        value={tarea.operador}
                        onChange={(e) => setTarea({ ...tarea, operador: e.target.value })}
                    >
                        <option value="">Seleccione un operador</option>
                        {operadores.map((op) => (
                            <option key={op.id} value={op.id}>
                                {op.username} {op.is_active ? "(activo)" : "(inactivo)"}
                            </option>
                        ))}
                    </select>

                    <select
                        required
                        className="vp-focus w-full rounded-md border border-slate-500/40 bg-slate-950/70 p-3 text-slate-50"
                        value={tarea.compuerta}
                        onChange={(e) => setTarea({ ...tarea, compuerta: e.target.value })}
                    >
                        <option value="">Seleccione una compuerta</option>
                        {compuertas.map((c) => (
                            <option key={c.id} value={c.id}>
                                {c.nombre}
                            </option>
                        ))}
                    </select>

                    <h3 className="text-lg font-semibold text-slate-100">Productos</h3>
                    {tarea.productos.map((p, idx) => (
                        <div key={idx} className="flex gap-2">
                            <select
                                className="vp-focus w-2/3 rounded-md border border-slate-500/40 bg-slate-950/70 p-3 text-slate-50"
                                value={p.producto_id}
                                onChange={(e) => actualizarProducto(idx, "producto_id", e.target.value)}
                                required
                            >
                                <option value="">Seleccione un producto</option>
                                {productos.map((prod) => (
                                    <option key={prod.id} value={prod.id}>
                                        {prod.nombre}
                                    </option>
                                ))}
                            </select>
                            <input
                                type="number"
                                min="1"
                                className="vp-focus w-1/3 rounded-md border border-slate-500/40 bg-slate-950/70 p-3 text-slate-50"
                                value={p.cantidad_requerida}
                                onChange={(e) => actualizarProducto(idx, "cantidad_requerida", e.target.value)}
                                required
                            />
                        </div>
                    ))}

                    <div className="flex flex-col gap-3 sm:flex-row">
                        <button
                            type="button"
                            onClick={agregarProducto}
                            className="vp-focus rounded-md border border-cyan-300/30 bg-cyan-400/10 px-4 py-3 font-bold text-cyan-50 transition hover:bg-cyan-400/20"
                        >
                            + Agregar producto
                        </button>

                        <button
                            type="submit"
                            className="vp-primary vp-focus rounded-md px-6 py-3 font-black transition"
                        >
                            Asignar tarea
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AsignarTarea;
