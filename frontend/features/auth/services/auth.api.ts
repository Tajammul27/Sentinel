import api from "@/lib/axios";

interface AuthCredentials {
    email: string;
    password: string;
}

export async function loginUser(credentials: AuthCredentials) {
    const response = await api.post("/auth/login", credentials);
    return response.data;
}

export async function registerUser(credentials: AuthCredentials) {
    const response = await api.post("/auth/register", credentials);
    return response.data;
}