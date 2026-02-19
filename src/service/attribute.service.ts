import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQueryWithReauth } from '../hooks/axios';

export type AttributeType = 'BOOLEAN' | 'STRING' | 'NUMBER';

export type CreateAttributePayload = {
    code: string;
    name: string;
    type: AttributeType;
    unit?: string | null;
    stringOptions?: string[];
    minNumber?: number | null;
    maxNumber?: number | null;
    stepNumber?: number | null;
};

export interface AttributeModel {
    id: number;
    code: string;
    name: string;
    type: AttributeType;
    unit?: string | null;
    stringOptions: string[];
    minNumber?: number | null;
    maxNumber?: number | null;
    stepNumber?: number | null;
}

export interface CategoryAttributeRow {
    categoryId: number;
    attributeId: number;
    isRequired: boolean;
    isFilterable: boolean;
    sortOrder: number;
    attribute: AttributeModel;
}

// вместо union с void — используем undefined
type SearchParams = Partial<{
    q: string;
    type: AttributeType;
    take: number;
    skip: number;
}>;

export const attributeAPI = createApi({
    reducerPath: 'attributeAPI',
    baseQuery: baseQueryWithReauth,
    tagTypes: ['Attribute', 'CategoryAttributes'],
    endpoints: (build) => ({
        // Справочник атрибутов
        getAttributes: build.query<AttributeModel[], SearchParams | undefined>({
            query: (params) => {
                const queryParams: Record<string, any> | undefined = params
                    ? { ...params }
                    : undefined;
                return {
                    url: '/attributes',
                    method: 'GET',
                    params: queryParams,
                };
            },
            providesTags: ['Attribute'],
        }),

        // Привязки атрибутов к категории
        getCategoryAttributes: build.query<CategoryAttributeRow[], number>({
            query: (categoryId) => ({
                url: `/categories/${categoryId}/attributes`,
                method: 'GET',
            }),
            providesTags: ['CategoryAttributes'],
        }),

        bindCategoryAttribute: build.mutation<
            CategoryAttributeRow,
            {
                categoryId: number;
                attributeId: number;
                isRequired?: boolean;
                isFilterable?: boolean;
                sortOrder?: number;
            }
        >({
            query: ({
                categoryId,
                attributeId,
                isRequired,
                isFilterable,
                sortOrder,
            }) => ({
                url: `/categories/${categoryId}/attributes`,
                method: 'POST',
                body: { attributeId, isRequired, isFilterable, sortOrder },
            }),
            invalidatesTags: ['CategoryAttributes'],
        }),

        updateCategoryAttribute: build.mutation<
            CategoryAttributeRow,
            {
                categoryId: number;
                attributeId: number;
                isRequired?: boolean;
                isFilterable?: boolean;
                sortOrder?: number;
            }
        >({
            query: ({ categoryId, attributeId, ...body }) => ({
                url: `/categories/${categoryId}/attributes/${attributeId}`,
                method: 'PATCH',
                body,
            }),
            invalidatesTags: ['CategoryAttributes'],
        }),

        unbindCategoryAttribute: build.mutation<
            void,
            { categoryId: number; attributeId: number }
        >({
            query: ({ categoryId, attributeId }) => ({
                url: `/categories/${categoryId}/attributes/${attributeId}`,
                method: 'DELETE',
            }),
            invalidatesTags: ['CategoryAttributes'],
        }),
        createAttribute: build.mutation<AttributeModel, CreateAttributePayload>(
            {
                query: (body) => ({ url: '/attributes', method: 'POST', body }),
                invalidatesTags: ['Attribute'],
            },
        ),
    }),
});

export const {
    useGetAttributesQuery,
    useGetCategoryAttributesQuery,
    useBindCategoryAttributeMutation,
    useUpdateCategoryAttributeMutation,
    useUnbindCategoryAttributeMutation,
    useCreateAttributeMutation,
} = attributeAPI;
