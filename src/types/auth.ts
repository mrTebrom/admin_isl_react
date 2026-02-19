// src/types/auth.ts
export interface IUser {
    id: number;
    email: string;
    phone: string;
    username?: string | null;
    roleId: number;
}

export interface LoginPayload {
    email?: string;
    phone?: string;
    password: string;
}

export interface AuthResponse {
    user: IUser;
    accessToken: string;
    message?: string;
}
