export const getCompuertaNombre = (tarea) => {
    if (!tarea) return "Sin compuerta";

    if (tarea.compuerta_detalle?.nombre) return tarea.compuerta_detalle.nombre;
    if (tarea.compuerta_nombre) return tarea.compuerta_nombre;
    if (typeof tarea.compuerta === "object" && tarea.compuerta?.nombre) {
        return tarea.compuerta.nombre;
    }
    if (tarea.compuerta !== undefined && tarea.compuerta !== null && tarea.compuerta !== "") {
        return String(tarea.compuerta);
    }

    return "Sin compuerta";
};
