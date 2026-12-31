const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export const api = {
    publicKey: `${API_BASE_URL}/api/push/public-key`,
    subscribe: `${API_BASE_URL}/api/push/subscribe`,
    send: `${API_BASE_URL}/api/push/send`,
};