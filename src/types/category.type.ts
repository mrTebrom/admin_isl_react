export interface CategoryModel {
    id: number;
    name: string;
    icon: string;
    _count: {
        products: number;
    };
}

export interface CreateCategoryRequest {
    name: string;
    icon: string;
}
