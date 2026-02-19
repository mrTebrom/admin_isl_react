// src/types/user.type.ts
export interface UserModel {
    id: string;

    // Имя
    username: string;
    // Почта
    email: string;
    // Телефон
    phone: string;

    // Роль
    roles?: RoleModel[];
}

export interface RoleModel {
    id: string;
    // Название роли
    value: string;
    // Описание роли
    description: string;
}
