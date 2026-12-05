const { createProxyMiddleware } = require("http-proxy-middleware");

module.exports = function configureProxy(app) {
    app.use(
        "/api",
        createProxyMiddleware({
            target: "https://localhost:8000",
            changeOrigin: false,
            secure: false,
        })
    );
};
