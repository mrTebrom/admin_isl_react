import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export interface GlobalDiscont {
    id: number;
    discont: 'discont' | 'invisible';
    discountMode: 'PERCENT' | 'FIXED';
    value: string; // Prisma.Decimal сериализуется как строка
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface CreateGlobalDiscontDto {
    discont?: 'discont' | 'invisible';
    discountMode?: 'PERCENT' | 'FIXED';
    value: number;
    isActive?: boolean;
}

export const globalDiscontAPI = createApi({
    reducerPath: 'globalDiscontAPI',
    baseQuery: fetchBaseQuery({
        baseUrl: '/api/global-discont',
        prepareHeaders: (headers) => {
            const token = localStorage.getItem('token');
            if (token) {
                headers.set('authorization', `Bearer ${token}`);
            }
            return headers;
        },
    }),
    tagTypes: ['GlobalDiscont'],
    endpoints: (build) => ({
        getCurrentDiscont: build.query<GlobalDiscont | null, void>({
            query: () => `/current`,
            providesTags: ['GlobalDiscont'],
        }),
        createDiscont: build.mutation<GlobalDiscont, CreateGlobalDiscontDto>({
            query: (body) => ({
                url: '',
                method: 'POST',
                body,
            }),
            invalidatesTags: ['GlobalDiscont'],
        }),
        deleteDiscont: build.mutation<void, number>({
            query: (id) => ({
                url: `/${id}`,
                method: 'DELETE',
            }),
            invalidatesTags: ['GlobalDiscont'],
        }),
    }),
});

export const {
    useGetCurrentDiscontQuery,
    useCreateDiscontMutation,
    useDeleteDiscontMutation,
} = globalDiscontAPI;
