export interface SliderModel {
    id: number;
    image: string;
    link: string;
    alt: string;
    createdAt: string;
    updatedAt: string;
}

export interface CreateSliderRequest {
    image: string;
    link: string;
    alt: string;
}
