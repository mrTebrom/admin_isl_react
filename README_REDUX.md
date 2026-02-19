# Redux Toolkit + RTK Query в Админ Панели

Этот проект демонстрирует интеграцию Redux Toolkit и RTK Query для управления состоянием админ панели с аутентификацией.

## 🚀 Возможности

- **Аутентификация администратора** с JWT токенами
- **Защищенные маршруты** с автоматической проверкой авторизации
- **RTK Query** для работы с API
- **Persistent state** через localStorage
- **TypeScript** поддержка
- **Ant Design** UI компоненты

## 📁 Структура проекта

```
src/
├── store/
│   ├── index.ts          # Основной store
│   ├── authSlice.ts      # Slice для аутентификации
│   ├── authApi.ts        # API endpoints для auth
│   ├── api.ts            # Основные API endpoints
│   ├── types.ts          # TypeScript типы
│   └── hooks.ts          # Типизированные хуки
├── components/
│   ├── LoginForm.tsx     # Форма входа
│   ├── ProtectedRoute.tsx # Защищенные маршруты
│   ├── UserInfo.tsx      # Информация о пользователе
│   ├── UsersList.tsx     # Список пользователей
│   └── CreatePost.tsx    # Создание постов
└── views/
    └── Dashboard.tsx     # Главная панель
```

## 🔧 Установка и запуск

1. Установите зависимости:

```bash
yarn install
```

2. Запустите проект:

```bash
yarn dev
```

3. Откройте http://localhost:5173

## 🔐 Демо доступ

Для демонстрации используйте любые данные:

- **Логин**: admin
- **Пароль**: password123

## 🛠 Основные компоненты

### Store (Redux)

#### authSlice.ts

Управляет состоянием аутентификации:

- `loginStart` - начало процесса входа
- `loginSuccess` - успешный вход
- `loginFailure` - ошибка входа
- `logout` - выход из системы
- `checkAuth` - проверка токена

#### authApi.ts

API endpoints для аутентификации:

- `login` - вход в систему
- `logout` - выход из системы
- `refreshToken` - обновление токена
- `getCurrentUser` - получение текущего пользователя

### Компоненты

#### LoginForm

Форма входа с валидацией и обработкой ошибок.

#### ProtectedRoute

Компонент для защиты маршрутов:

- Автоматически перенаправляет неавторизованных пользователей
- Проверяет токен при загрузке
- Показывает состояние загрузки

#### Dashboard

Главная панель администратора с:

- Информацией о пользователе
- Меню пользователя
- Функцией выхода
- Демо компонентами

## 🔄 Жизненный цикл аутентификации

1. **Вход**: Пользователь вводит логин/пароль
2. **API запрос**: Отправляется на сервер
3. **Ответ**: Получаем токен и данные пользователя
4. **Сохранение**: Токен сохраняется в localStorage
5. **Перенаправление**: Пользователь попадает в Dashboard
6. **Выход**: Токен удаляется, пользователь перенаправляется на страницу входа

## 🎯 Использование в компонентах

### Хуки для аутентификации

```typescript
import { useAuth, useAuthUser, useIsAuthenticated } from '../store/hooks';

const MyComponent = () => {
 const { isAuthenticated, isLoading } = useAuth();
 const user = useAuthUser();

 if (isLoading) return <Spin />;
 if (!isAuthenticated) return <Navigate to='/' />;

 return <div>Добро пожаловать, {user?.username}!</div>;
};
```

### API мутации

```typescript
import { useLoginMutation, useLogoutMutation } from '../store/authApi';

const LoginComponent = () => {
 const [login, { isLoading }] = useLoginMutation();
 const [logout] = useLogoutMutation();

 const handleLogin = async (credentials) => {
  try {
   await login(credentials).unwrap();
   // Успешный вход
  } catch (error) {
   // Обработка ошибки
  }
 };
};
```

## 🔒 Безопасность

- Токены сохраняются в localStorage
- Автоматическая проверка токена при загрузке
- Защищенные маршруты
- Автоматический выход при повреждении данных

## 🚀 Расширение функционала

### Добавление новых API endpoints

```typescript
// В api.ts или authApi.ts
export const api = createApi({
 // ... конфигурация
 endpoints: (builder) => ({
  getUsers: builder.query<User[], void>({
   query: () => 'users',
  }),
  createUser: builder.mutation<User, CreateUserRequest>({
   query: (user) => ({
    url: 'users',
    method: 'POST',
    body: user,
   }),
  }),
 }),
});
```

### Добавление новых состояний

```typescript
// В authSlice.ts или новом slice
const newSlice = createSlice({
 name: 'newFeature',
 initialState: {
  /* ... */
 },
 reducers: {
  // ... reducers
 },
});
```

## 📝 Примечания

- Для продакшена замените мок API на реальные endpoints
- Настройте правильные URL для API
- Добавьте обработку ошибок сети
- Реализуйте refresh token механизм
- Добавьте логирование действий пользователя

## 🤝 Поддержка

При возникновении вопросов или проблем:

1. Проверьте консоль браузера
2. Убедитесь, что все зависимости установлены
3. Проверьте правильность импортов
4. Убедитесь, что TypeScript типы корректны
