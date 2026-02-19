export interface BrandModel {
    id: number;
    name: string;
    image: string; // относительный путь, напр. "/uploads/xxx.png"
}

export interface CreateBrandRequest {
    name: string;
    image: string; // относительный путь с /api/uploads ответа
}
