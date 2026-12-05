import React from "react";

class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false };
    }

    static getDerivedStateFromError(error) {
        // ignoramos el error específico del escáner POR QUE NO DEJA PASAAAAAR
        if (
            typeof error?.message === "string" &&
            error.message.includes("Cannot stop, scanner is not running or paused")
        ) {
            return { hasError: false }; // NO mostrar error
        }
        return { hasError: true };
    }

    componentDidCatch(error, errorInfo) {
        // console.error("ErrorBoundary atrapó:", error, errorInfo);
    }

    render() {
        if (this.state.hasError) {
            return <div>¡Ocurrió un error inesperado!</div>;
        }
        return this.props.children;
    }
}

export default ErrorBoundary;
