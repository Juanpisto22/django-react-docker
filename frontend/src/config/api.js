const configuredBackend = process.env.REACT_APP_BACKEND?.trim();

export const BASE_URL = configuredBackend || "";
