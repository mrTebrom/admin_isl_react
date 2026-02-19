// src/service/product.service.ts
import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQueryWithReauth } from '../hooks/axios';
import type { ProductModel, CreateProductRequest, UpdateProductRequest, Paginated } from '../types/product.type';

// локально объявим enum-типы (чтобы не плодить импорты)
export type AttributeType = 'BOOLEAN' | 'STRING' | 'NUMBER';

type SetProductAttrsPayload = {
    productId: number;
    items: Array<
        | { code: string; type: AttributeType; value: boolean }
        | { code: string; type: AttributeType; value: string }
        | { code: string; type: AttributeType; value: number }
    >;
};

export interface ProductDetail extends ProductModel {
    attributes?: Array<{
        attributeId: number;
        valueBoolean?: boolean | null;
        valueString?: string | null;
        valueNumber?: number | null;
    }>;
}

export const productAPI = createApi({
    reducerPath: 'productAPI',
    baseQuery: baseQueryWithReauth,
    tagTypes: ['Product'],
    endpoints: (build) => ({
        // ─── CRUD товара ─────────────────────────────────────────────────────────
        getProduct: build.query<ProductDetail, number>({
            query: (id) => ({ url: `/product/${id}`, method: 'GET' }),
            providesTags: (_res, _err, id) => [{ type: 'Product', id }],
        }),

        getProducts: build.query<
            Paginated<ProductModel>,
            {
                page?: number;
                limit?: number;
                categoryId?: number;
                search?: string;
            } | void
        >({
            query: (params) =>
                params === undefined ? { url: 'product', method: 'GET' } : { url: 'product', method: 'GET', params },
            providesTags: (result) =>
                result
                    ? [
                          { type: 'Product', id: 'LIST' },
                          ...result.items.map((p) => ({
                              type: 'Product' as const,
                              id: p.id,
                          })),
                      ]
                    : [{ type: 'Product', id: 'LIST' }],
        }),

        getProductById: build.query<ProductModel, number>({
            query: (id) => ({ url: `product/${id}` }),
            providesTags: (result, _error, id) =>
                result ? [{ type: 'Product', id: result.id }] : [{ type: 'Product', id }],
        }),

        createProduct: build.mutation<ProductModel, CreateProductRequest>({
            query: (body) => ({ url: 'product', method: 'POST', body }),
            invalidatesTags: [{ type: 'Product', id: 'LIST' }],
        }),

        updateProduct: build.mutation<ProductModel, { id: number; data: UpdateProductRequest }>({
            query: ({ id, data }) => ({
                url: `product/${id}`,
                method: 'PATCH',
                body: data,
            }),
            invalidatesTags: (result) => [
                ...(result?.id ? [{ type: 'Product' as const, id: result.id }] : []),
                { type: 'Product', id: 'LIST' },
            ],
        }),

        deleteProduct: build.mutation<{ success: true }, number>({
            query: (id) => ({ url: `product/${id}`, method: 'DELETE' }),
            invalidatesTags: (_res: unknown, _err: unknown, id) => [
                { type: 'Product', id },
                { type: 'Product', id: 'LIST' },
            ],
        }),

        // ─── АТРИБУТЫ ТОВАРА (важно: plural в пути) ─────────────────────────────
        getProductAttributes: build.query<any, number>({
            // бек: @Controller('products/:productId/attributes')
            query: (productId) => ({
                url: `/product/${productId}/attributes`,
                method: 'GET',
            }),
            providesTags: (_r, _e, productId) => [{ type: 'Product', id: productId }],
        }),

        setProductAttributes: build.mutation<any, SetProductAttrsPayload>({
            query: ({ productId, items }) => ({
                url: `/product/${productId}/attributes`,
                method: 'POST',
                body: { items },
            }),
            invalidatesTags: (_r, _e, { productId }) => [{ type: 'Product', id: productId }],
        }),

        // ─── ВАРИАНТЫ ТОВАРА ─────────────────────────────────────────────────────
        getProductVariants: build.query<ProductModel[], number>({
            query: (productId) => ({
                url: `/product/${productId}/variants`,
                method: 'GET',
            }),
            providesTags: (_r, _e, productId) => [{ type: 'Product', id: productId }],
        }),

        createProductVariant: build.mutation<
            ProductModel,
            {
                parentId: number;
                data: {
                    variantName: string;
                    price: number;
                    sku?: string;
                    stock?: number;
                    description?: string;
                    images?: string[];
                };
            }
        >({
            query: ({ parentId, data }) => ({
                url: `/product/${parentId}/variants`,
                method: 'POST',
                body: data,
            }),
            invalidatesTags: (_r, _e, { parentId }) => [
                { type: 'Product', id: parentId },
                { type: 'Product', id: 'LIST' },
            ],
        }),

        updateProductVariant: build.mutation<
            ProductModel,
            {
                variantId: number;
                data: {
                    variantName?: string;
                    price?: number;
                    sku?: string;
                    stock?: number;
                    description?: string;
                    images?: string[];
                };
            }
        >({
            query: ({ variantId, data }) => ({
                url: `/product/variants/${variantId}`,
                method: 'PATCH',
                body: data,
            }),
            invalidatesTags: [{ type: 'Product', id: 'LIST' }],
        }),

        deleteProductVariant: build.mutation<{ success: true }, number>({
            query: (variantId) => ({
                url: `/product/variants/${variantId}`,
                method: 'DELETE',
            }),
            invalidatesTags: [{ type: 'Product', id: 'LIST' }],
        }),
    }),
});

export const {
    useGetProductsQuery,
    useGetProductByIdQuery,
    useCreateProductMutation,
    useUpdateProductMutation,
    useDeleteProductMutation,
    useGetProductQuery,

    // АТРИБУТЫ:
    useGetProductAttributesQuery,
    useSetProductAttributesMutation,

    // ВАРИАНТЫ:
    useGetProductVariantsQuery,
    useCreateProductVariantMutation,
    useUpdateProductVariantMutation,
    useDeleteProductVariantMutation,
} = productAPI;
