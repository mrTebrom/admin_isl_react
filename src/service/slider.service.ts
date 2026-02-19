import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQueryWithReauth } from '../hooks/axios';
import type { SliderModel, CreateSliderRequest } from '../types/slider.type';

export const sliderAPI = createApi({
    reducerPath: 'sliderAPI',
    baseQuery: baseQueryWithReauth,
    tagTypes: ['Slider'],
    endpoints: (build) => ({
        getSliders: build.query<SliderModel[], void>({
            query: () => ({ url: 'sliders', method: 'GET' }),
            providesTags: ['Slider'],
        }),

        createSlider: build.mutation<SliderModel, CreateSliderRequest>({
            query: (body) => ({ url: 'sliders', method: 'POST', body }),
            invalidatesTags: ['Slider'],
        }),

        updateSlider: build.mutation<
            SliderModel,
            { id: number; data: Partial<CreateSliderRequest> }
        >({
            query: ({ id, data }) => ({
                url: `sliders/${id}`,
                method: 'PATCH',
                body: data,
            }),
            invalidatesTags: ['Slider'],
        }),

        deleteSlider: build.mutation<{ success: true }, number>({
            query: (id) => ({ url: `sliders/${id}`, method: 'DELETE' }),
            invalidatesTags: ['Slider'],
        }),
    }),
});

export const {
    useGetSlidersQuery,
    useCreateSliderMutation,
    useUpdateSliderMutation,
    useDeleteSliderMutation,
} = sliderAPI;
