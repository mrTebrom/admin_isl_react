import { createApi } from '@reduxjs/toolkit/query/react';
import baseQueryWithReauth from '../hooks/axios';
import type { AuthResponse, LoginPayload, IUser } from '../types/auth';
import { setAccessToken, setUser, clearAuth } from '../store/reducer/auth';

export const authApi = createApi({
    reducerPath: 'authApi',
    baseQuery: baseQueryWithReauth,
    endpoints: (build) => ({
        login: build.mutation<AuthResponse, LoginPayload>({
            query: (body: LoginPayload) => ({
                url: 'auth/login',
                method: 'POST',
                body,
            }),
            async onQueryStarted(
                _arg: LoginPayload,
                { dispatch, queryFulfilled }: any,
            ) {
                try {
                    const { data } = await queryFulfilled;
                    dispatch(setAccessToken(data.accessToken));
                    dispatch(setUser(data.user));
                } catch {}
            },
        }),

        logout: build.mutation<void, void>({
            query: (_: void) => ({ url: 'auth/logout', method: 'POST' }),
            async onQueryStarted(
                _arg: void,
                { dispatch, queryFulfilled }: any,
            ) {
                try {
                    await queryFulfilled;
                } finally {
                    dispatch(clearAuth());
                }
            },
        }),

        // refresh по httpOnly cookie (используем в RequireAuth на старте)
        refresh: build.mutation<AuthResponse, void>({
            query: (_: void) => ({ url: 'auth/refresh', method: 'POST' }),
            async onQueryStarted(
                _arg: void,
                { dispatch, queryFulfilled }: any,
            ) {
                try {
                    const { data } = await queryFulfilled;
                    dispatch(setAccessToken(data.accessToken));
                    dispatch(setUser(data.user));
                } catch {
                    dispatch(clearAuth());
                }
            },
        }),

        me: build.query<IUser, void>({
            query: (_: void) => ({ url: 'auth/me', method: 'GET' }),
            async onQueryStarted(
                _arg: void,
                { dispatch, queryFulfilled }: any,
            ) {
                try {
                    const { data } = await queryFulfilled;
                    dispatch(setUser(data));
                } catch {
                    dispatch(clearAuth());
                }
            },
        }),
    }),
});

export const {
    useLoginMutation,
    useLogoutMutation,
    useMeQuery,
    useLazyMeQuery,
    useRefreshMutation,
} = authApi;
