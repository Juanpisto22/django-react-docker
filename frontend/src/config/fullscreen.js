export const requestAppFullscreen = async () => {
    const element = document.documentElement;

    if (document.fullscreenElement) return true;

    try {
        if (element.requestFullscreen) {
            await element.requestFullscreen();
            return true;
        }

        if (element.webkitRequestFullscreen) {
            element.webkitRequestFullscreen();
            return true;
        }
    } catch (error) {
        console.warn("No se pudo activar pantalla completa:", error);
    }

    return false;
};
