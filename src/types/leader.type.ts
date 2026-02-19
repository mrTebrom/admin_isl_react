import type { ProductModel } from './product.type';

export interface LeaderModel {
    id: number;
    productId: number;
    order: number;
    createdAt: string; // ISO
    updatedAt: string; // ISO
    product?: ProductModel;
}

export interface CreateLeaderRequest {
    productId: number;
    /** необязательно: если не указать — бэкенд может поставить в конец */
    order: number;
}

export interface UpdateLeaderRequest {
    productId?: number;
    order?: number;
}

export interface ReorderLeaderRequest {
    id: number;
    order: number;
}
