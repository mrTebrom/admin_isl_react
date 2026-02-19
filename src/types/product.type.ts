import type { CategoryModel } from './category.type';

export interface ProductModel {
    id: number;
    title: string;
    images: string[];
    description?: string | null;
    categoryId: number;
    price: number | string; // Prisma Decimal может прийти строкой
    category?: CategoryModel; // приходит при include: { category: true }
    createdAt?: string;
    updatedAt?: string;

    // Поля для вариантов товаров
    isVariantParent?: boolean;
    parentId?: number | null;
    variantName?: string | null;
    sku?: string | null;
    stock?: number;
    variants?: ProductModel[];
    parent?: ProductModel;
}

export interface Paginated<T> {
    items: T[];
    total: number;
    page: number;
    limit: number;
    pages: number;
}

export interface CreateProductRequest {
    title: string;
    images: string[];
    description?: string;
    categoryId: number;
    price: number;
}

export type UpdateProductRequest = Partial<CreateProductRequest>;
