import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Login from "./components/Login";
import Admin from "./components/Admin";
import Operador from "./components/Operador";
import Inventario from "./components/Inventario";
import TareasOperador from "./components/TareasOperador";
import AsignarTarea from "./components/AsignarTarea";
import PickingView from "./components/PickingView";
import { VoiceControlProvider } from "./hooks/useVoiceControl";

const App = () => {
    return (
        <VoiceControlProvider>
            <Router>
                <Routes>
                    <Route path="/" element={<Login />} />
                    <Route path="/admin" element={<Admin />} />
                    <Route path="/operador" element={<Operador />} />
                    <Route path="/inventario" element={<Inventario />} />
                    <Route path="/tareas" element={<TareasOperador />} />
                    <Route path="/asignar-tarea" element={<AsignarTarea />} />
                    <Route path="/picking/:tareaId" element={<PickingView />} />
                </Routes>
            </Router>
        </VoiceControlProvider>
    );
};

export default App;
