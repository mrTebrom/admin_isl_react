// src/types/discount.type.ts

export const DiscountType = {
    DISCONT: 'discont',
    INVISIBLE: 'invisible',
} as const;

export const DiscountMode = {
    PERCENT: 'PERCENT',
    FIXED: 'FIXED',
} as const;

export type DiscountType = typeof DiscountType[keyof typeof DiscountType];
export type DiscountMode = typeof DiscountMode[keyof typeof DiscountMode];

export interface GlobalDiscount {
    id: number;
    discont: DiscountType;
    discountMode: DiscountMode;
    value: number | string;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface CreateDiscountDto {
    discont?: DiscountType;
    discountMode?: DiscountMode;
    value: number;
    isActive?: boolean;
}
