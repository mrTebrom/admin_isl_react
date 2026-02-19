import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type {
    CategoryModel,
    CreateCategoryRequest,
} from '../types/category.type'; // Предполагается, что есть модель ICategory

export const categoryAPI = createApi({
    reducerPath: 'categoryAPI',
    baseQuery: fetchBaseQuery({ baseUrl: '/api/categories' }),
    tagTypes: ['Category'],
    endpoints: (build) => ({
        getAllCategories: build.query<CategoryModel[], void>({
            query: () => ({
                url: `/`,
            }),
            providesTags: () => ['Category'],
        }),
        createCategory: build.mutation<CategoryModel, CreateCategoryRequest>({
            query: (category) => ({
                url: `/`,
                method: 'POST',
                body: category,
            }),
            invalidatesTags: ['Category'],
        }),
        updateCategory: build.mutation<
            CategoryModel,
            { data: CreateCategoryRequest; id: number }
        >({
            query: ({ data, id }) => ({
                url: `/${id}`,
                method: 'PUT',
                body: data,
            }),
            invalidatesTags: ['Category'],
        }),
        deleteCategory: build.mutation<CategoryModel, number>({
            query: (id: number) => ({
                url: `/${id}`,
                method: 'DELETE',
            }),
            invalidatesTags: ['Category'],
        }),
    }),
});

export const {
    useGetAllCategoriesQuery,
    useCreateCategoryMutation,
    useUpdateCategoryMutation,
    useDeleteCategoryMutation,
} = categoryAPI;
