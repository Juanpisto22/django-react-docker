import React, { useEffect, useState } from "react";
import axios from "axios";
import { BASE_URL } from "../config/api";

const API = `${BASE_URL}/api/productos/`;

const Inventario = () => {
    const [productos, setProductos] = useState([]);
    const [nuevoProducto, setNuevoProducto] = useState({
        codigo: "",
        nombre: "",
        descripcion: "",
        cantidad: 0,
        posicion_bodega: "",
    });

    const token = localStorage.getItem("access_token");

    useEffect(() => {
        obtenerProductos();
    }, []);

    const obtenerProductos = async () => {
        try {
            const response = await axios.get(API, {
                headers: { Authorization: `Bearer ${token}` },
            });
            setProductos(response.data);
        } catch (error) {
            console.error("Error al obtener productos", error);
        }
    };

    const handleChange = (e) => {
        setNuevoProducto({
            ...nuevoProducto,
            [e.target.name]: e.target.value,
        });
    };

    const agregarProducto = async (e) => {
        e.preventDefault();
        try {
            await axios.post(API, nuevoProducto, {
                headers: { Authorization: `Bearer ${token}` },
            });
            setNuevoProducto({
                codigo: "",
                nombre: "",
                descripcion: "",
                cantidad: 0,
                posicion_bodega: "",
            });
            obtenerProductos();
        } catch (error) {
            console.error("Error al agregar producto", error);
        }
    };

    const eliminarProducto = async (id) => {
        try {
            await axios.delete(`${API}${id}/`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            obtenerProductos();
        } catch (error) {
            console.error("Error al eliminar producto", error);
        }
    };

    const posicionesBodega = [
        "A-1", "A-2", "A-3", "A-4", "A-5", "A-6", "A-7", "A-8",
        "B-1", "B-2", "B-3", "B-4", "B-5", "B-6", "B-7", "B-8",
        "C-1", "C-2", "C-3", "C-4", "C-5", "C-6", "C-7", "C-8",
    ];

    return (
        <div className="vp-screen min-h-screen px-4 py-8">
            <div className="mx-auto max-w-5xl">
                <div className="mb-6 text-center">
                    <p className="text-sm font-semibold uppercase text-cyan-200/70">
                        VisionPick
                    </p>
                    <h2 className="vp-title text-4xl font-black">Inventario</h2>
                </div>

                <form
                    onSubmit={agregarProducto}
                    className="vp-panel vp-appear mb-6 grid grid-cols-1 gap-4 rounded-lg p-5 md:grid-cols-3"
                >
                    <input className="vp-focus rounded-md border border-slate-500/40 bg-slate-950/70 p-3 text-slate-50" type="text" name="codigo" placeholder="Codigo" value={nuevoProducto.codigo} onChange={handleChange} />
                    <input className="vp-focus rounded-md border border-slate-500/40 bg-slate-950/70 p-3 text-slate-50" type="text" name="nombre" placeholder="Nombre" value={nuevoProducto.nombre} onChange={handleChange} />
                    <input className="vp-focus rounded-md border border-slate-500/40 bg-slate-950/70 p-3 text-slate-50" type="text" name="descripcion" placeholder="Descripcion" value={nuevoProducto.descripcion} onChange={handleChange} />
                    <input className="vp-focus rounded-md border border-slate-500/40 bg-slate-950/70 p-3 text-slate-50" type="number" name="cantidad" placeholder="Cantidad" value={nuevoProducto.cantidad} onChange={handleChange} />
                    <select className="vp-focus rounded-md border border-slate-500/40 bg-slate-950/70 p-3 text-slate-50" name="posicion_bodega" value={nuevoProducto.posicion_bodega} onChange={handleChange} required>
                        <option value="">Selecciona una posicion</option>
                        {posicionesBodega.map((pos) => (
                            <option key={pos} value={pos}>
                                {pos}
                            </option>
                        ))}
                    </select>
                    <button type="submit" className="vp-primary vp-focus rounded-md px-4 py-3 font-black transition">
                        Agregar
                    </button>
                </form>

                <h3 className="mb-2 text-xl font-semibold text-slate-100">Productos</h3>
                <div className="vp-panel overflow-x-auto rounded-lg">
                    <table className="min-w-full text-slate-100">
                        <thead>
                            <tr className="bg-slate-950/70 text-left text-cyan-100">
                                <th className="p-3">Codigo</th>
                                <th className="p-3">Nombre</th>
                                <th className="p-3">Descripcion</th>
                                <th className="p-3">Cantidad</th>
                                <th className="p-3">Posicion</th>
                                <th className="p-3">Accion</th>
                            </tr>
                        </thead>
                        <tbody>
                            {productos.map((prod) => (
                                <tr key={prod.id} className="border-t border-slate-700/60 hover:bg-cyan-300/5">
                                    <td className="p-3">{prod.codigo}</td>
                                    <td className="p-3">{prod.nombre}</td>
                                    <td className="p-3">{prod.descripcion}</td>
                                    <td className="p-3">{prod.cantidad}</td>
                                    <td className="p-3">{prod.posicion_bodega}</td>
                                    <td className="p-3">
                                        <button
                                            onClick={() => eliminarProducto(prod.id)}
                                            className="vp-focus rounded-md bg-rose-500 px-3 py-2 font-bold text-white hover:bg-rose-600"
                                        >
                                            Eliminar
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default Inventario;
