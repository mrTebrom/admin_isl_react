// Типы для пользователей
export interface User {
    id: number;
    name: string;
    username: string;
    email: string;
    phone: string;
    website: string;
    company: {
        name: string;
        catchPhrase: string;
        bs: string;
    };
    address: {
        street: string;
        suite: string;
        city: string;
        zipcode: string;
        geo: {
            lat: string;
            lng: string;
        };
    };
}

// Типы для постов
export interface Post {
    id: number;
    title: string;
    body: string;
    userId: number;
}

// Типы для создания поста
export interface CreatePostRequest {
    title: string;
    body: string;
    userId: number;
}

// Типы для ответа API
export interface ApiResponse<T> {
    data: T;
    status: number;
    message?: string;
}
