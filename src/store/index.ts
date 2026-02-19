// src/store/index.ts
import { configureStore } from '@reduxjs/toolkit';
import { setupListeners } from '@reduxjs/toolkit/query';
import userReducer from './reducer/auth';
import { categoryAPI } from '../service/category.service';
import { authApi } from '../service/auth.service';
import { productAPI } from '../service/product.service';
import { brandAPI } from '../service/brand.service';
import { sliderAPI } from '../service/slider.service';
import { leaderAPI } from '../service/leader.service';
import { attributeAPI } from '../service/attribute.service';
import { blockAPI } from '../service/block.service';
import { globalDiscontAPI } from '../service/globalDiscont.service';

export const store = configureStore({
    reducer: {
        user: userReducer,

        [authApi.reducerPath]: authApi.reducer,
        [categoryAPI.reducerPath]: categoryAPI.reducer,
        [productAPI.reducerPath]: productAPI.reducer,
        [brandAPI.reducerPath]: brandAPI.reducer,
        [sliderAPI.reducerPath]: sliderAPI.reducer,
        [leaderAPI.reducerPath]: leaderAPI.reducer,
        [attributeAPI.reducerPath]: attributeAPI.reducer,
        [blockAPI.reducerPath]: blockAPI.reducer,
        [globalDiscontAPI.reducerPath]: globalDiscontAPI.reducer,
    },
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware()
            .concat(categoryAPI.middleware)
            .concat(authApi.middleware)
            .concat(productAPI.middleware)
            .concat(brandAPI.middleware)
            .concat(sliderAPI.middleware)
            .concat(leaderAPI.middleware)
            .concat(attributeAPI.middleware)
            .concat(blockAPI.middleware)
            .concat(globalDiscontAPI.middleware),
});

setupListeners(store.dispatch);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
