// src/store/slice/authSlice.ts
import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { IUser } from '../../types/auth';

interface AuthState {
    user: IUser | null;
    accessToken: string | null;
    initialized: boolean; // прошли первичную попытку auth (refresh/me)
    roles?: string[]; // добавлено поле для ролей пользователя
}

const initialState: AuthState = {
    user: null,
    accessToken: null,
    initialized: false,
};

const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        setAccessToken(state, action: PayloadAction<string | null>) {
            state.accessToken = action.payload;
            state.initialized = true;
        },
        setUser(state, action: PayloadAction<IUser | null>) {
            state.user = action.payload;
            state.initialized = true;
        },
        clearAuth() {
            return initialState;
        },
        markInitialized(state) {
            state.initialized = true;
        },
    },
});

export const { setAccessToken, setUser, clearAuth, markInitialized } =
    authSlice.actions;
export default authSlice.reducer;
