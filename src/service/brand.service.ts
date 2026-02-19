import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQueryWithReauth } from '../hooks/axios';

import type { BrandModel, CreateBrandRequest } from '../types/brand.type'; // Предполагается, что есть модель ICategory
export const brandAPI = createApi({
    reducerPath: 'brandAPI',
    baseQuery: baseQueryWithReauth,
    tagTypes: ['Brand'],
    endpoints: (build) => ({
        getBrands: build.query<BrandModel[], void>({
            query: () => ({ url: 'brands', method: 'GET' }),
            providesTags: ['Brand'],
        }),
        createBrand: build.mutation<BrandModel, CreateBrandRequest>({
            query: (body) => ({ url: 'brands', method: 'POST', body }),
            invalidatesTags: ['Brand'],
        }),
        updateBrand: build.mutation<
            BrandModel,
            { id: number; data: Partial<CreateBrandRequest> }
        >({
            query: ({ id, data }) => ({
                url: `brands/${id}`,
                method: 'PATCH',
                body: data,
            }),
            invalidatesTags: ['Brand'],
        }),
        deleteBrand: build.mutation<{ success: true }, number>({
            query: (id) => ({ url: `brands/${id}`, method: 'DELETE' }),
            invalidatesTags: ['Brand'],
        }),
    }),
});

export const {
    useGetBrandsQuery,
    useCreateBrandMutation,
    useUpdateBrandMutation,
    useDeleteBrandMutation,
} = brandAPI;
