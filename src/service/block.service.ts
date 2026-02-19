import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQueryWithReauth } from '../hooks/axios';

export interface BlockModel {
    id: number;
    name: string;
    slug: string;
    isActive: boolean;
    description?: string | null;
    // createdAt/updatedAt — если возвращаешь
}

export interface BlockProductRow {
    blockId: number;
    productId: number;
    order: number;
    block: BlockModel;
}

export type CreateBlockDto = {
    name: string;
    slug: string;
    isActive?: boolean;
    description?: string | null;
};

export type UpdateBlockDto = Partial<CreateBlockDto>;

export const blockAPI = createApi({
    reducerPath: 'blockAPI',
    baseQuery: baseQueryWithReauth,
    tagTypes: ['Blocks', 'ProductBlocks'],
    endpoints: (build) => ({
        getBlocks: build.query<BlockModel[], void>({
            query: () => ({ url: '/blocks', method: 'GET' }),
            providesTags: ['Blocks'],
        }),
        createBlock: build.mutation<BlockModel, CreateBlockDto>({
            query: (body) => ({ url: '/blocks', method: 'POST', body }),
            invalidatesTags: ['Blocks'],
        }),
        updateBlock: build.mutation<
            BlockModel,
            { id: number; data: UpdateBlockDto }
        >({
            query: ({ id, data }) => ({
                url: `/blocks/${id}`,
                method: 'PATCH',
                body: data,
            }),
            invalidatesTags: ['Blocks'],
        }),
        deleteBlock: build.mutation<void, number>({
            query: (id) => ({ url: `/blocks/${id}`, method: 'DELETE' }),
            invalidatesTags: ['Blocks'],
        }),

        // Блоки конкретного товара
        getProductBlocks: build.query<BlockProductRow[], number>({
            query: (productId) => ({
                url: `/products/${productId}/blocks`,
                method: 'GET',
            }),
            providesTags: (_res, _err, productId) => [
                { type: 'ProductBlocks', id: productId },
            ],
        }),
        // Привязать товар к блоку
        bindProductToBlock: build.mutation<
            BlockProductRow,
            { productId: number; blockId: number; order?: number }
        >({
            query: ({ productId, blockId, order }) => ({
                url: `/blocks/${blockId}/products`,
                method: 'POST',
                body: { productId, order },
            }),
            invalidatesTags: (_res, _err, { productId }) => [
                { type: 'ProductBlocks', id: productId },
            ],
        }),
        // Обновить order товара в блоке
        updateProductInBlock: build.mutation<
            BlockProductRow,
            { productId: number; blockId: number; order: number }
        >({
            query: ({ productId, blockId, order }) => ({
                url: `/blocks/${blockId}/products/${productId}`,
                method: 'PATCH',
                body: { order },
            }),
            invalidatesTags: (_res, _err, { productId }) => [
                { type: 'ProductBlocks', id: productId },
            ],
        }),
        // Отвязать товар от блока
        unbindProductFromBlock: build.mutation<
            void,
            { productId: number; blockId: number }
        >({
            query: ({ productId, blockId }) => ({
                url: `/blocks/${blockId}/products/${productId}`,
                method: 'DELETE',
            }),
            invalidatesTags: (_res, _err, { productId }) => [
                { type: 'ProductBlocks', id: productId },
            ],
        }),
    }),
});

export const {
    useGetBlocksQuery,
    useCreateBlockMutation,
    useUpdateBlockMutation,
    useDeleteBlockMutation,
    useGetProductBlocksQuery,
    useBindProductToBlockMutation,
    useUpdateProductInBlockMutation,
    useUnbindProductFromBlockMutation,
} = blockAPI;
