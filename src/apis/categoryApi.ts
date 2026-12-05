import type {ICategory} from "../interfaces/ICategoty/ICategory.ts";
import {baseApi} from "./baseApi.ts";

export const categoryApi = baseApi.injectEndpoints({
    endpoints: (build) => ({
        getCategories: build.query<ICategory[], void>({
            query: () => 'categories',
            providesTags: ['Category'],
        }),
    }),
});

export const { useGetCategoriesQuery } = categoryApi;