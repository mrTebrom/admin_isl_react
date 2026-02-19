import {
    fetchBaseQuery,
    type BaseQueryFn,
    type FetchArgs,
    type FetchBaseQueryError,
} from '@reduxjs/toolkit/query/react';
import type { RootState } from '../store';
import { setAccessToken, clearAuth, setUser } from '../store/reducer/auth';
import type { AuthResponse } from '../types/auth';

const rawBaseQuery = fetchBaseQuery({
    baseUrl: '/api',
    credentials: 'include', // httpOnly refresh cookie уедет
    prepareHeaders: (headers, { getState }) => {
        const token = (getState() as RootState).user.accessToken;
        if (token) headers.set('authorization', `Bearer ${token}`);
        return headers;
    },
});

// При 401: пробуем refresh, кладём новый access/user и повторяем исходный запрос
export const baseQueryWithReauth: BaseQueryFn<
    string | FetchArgs,
    unknown,
    FetchBaseQueryError
> = async (args, api, extraOptions) => {
    let result = await rawBaseQuery(args, api, extraOptions);

    if (result.error?.status === 401) {
        const refresh = await rawBaseQuery(
            { url: 'auth/refresh', method: 'POST' },
            api,
            extraOptions,
        );

        if (refresh.data) {
            const data = refresh.data as AuthResponse;
            api.dispatch(setAccessToken(data.accessToken));
            if (data.user) api.dispatch(setUser(data.user));
            result = await rawBaseQuery(args, api, extraOptions);
        } else {
            api.dispatch(clearAuth());
        }
    }

    return result;
};

// чтобы можно было импортить и именованно, и по дефолту
export default baseQueryWithReauth;
