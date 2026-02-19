//src/service/leader.service.ts
import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQueryWithReauth } from '../hooks/axios';
import type { LeaderModel } from '../types/leader.type';

export const leaderAPI = createApi({
    reducerPath: 'leaderAPI',
    baseQuery: baseQueryWithReauth,
    tagTypes: ['Leader'],
    endpoints: (build) => ({
        getLeaders: build.query<LeaderModel[], void>({
            query: () => ({ url: '/leader', method: 'GET' }),
            providesTags: ['Leader'],
        }),
        createLeader: build.mutation<
            LeaderModel,
            { productId: number; order: number }
        >({
            query: (body) => ({ url: '/leader', method: 'POST', body }),
            invalidatesTags: ['Leader'],
        }),
        reorderLeader: build.mutation<
            LeaderModel,
            { id: number; order: number }
        >({
            query: ({ id, order }) => ({
                url: `/leader/${id}/reorder`,
                method: 'PATCH',
                body: { order },
            }),
            invalidatesTags: ['Leader'],
        }),
        deleteLeader: build.mutation<void, number>({
            query: (id) => ({ url: `/leader/${id}`, method: 'DELETE' }),
            invalidatesTags: ['Leader'],
        }),
    }),
});

export const {
    useGetLeadersQuery,
    useCreateLeaderMutation,
    useDeleteLeaderMutation,
    useReorderLeaderMutation,
} = leaderAPI;
