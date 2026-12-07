import {baseApi} from "../baseApi.ts";
import type {ICategory} from "../../interfaces/ICategoty/ICategory.ts";
import type {ICategoryUpdate} from "../../interfaces/ICategoty/ICategoryUpdate.ts";

export const adminCategoryApi = baseApi.injectEndpoints({
    endpoints: (build) => ({
        getCategoryById: build.query<ICategory, number>({
            query: (id) => `admin/categories/${id}`,
            providesTags: ['Category'],
        }),

        createCategory: build.mutation<ICategory, FormData>({
            query: (body) => ({
                url: 'admin/categories',
                method: 'POST',
                body,
            }),
            invalidatesTags: ['Category'],
        }),

        updateCategory: build.mutation<ICategory, ICategoryUpdate>({
            query: ({id, body}) => ({
                url: `admin/categories/${id}`,
                method: 'PUT',
                body,
            }),
            invalidatesTags: ['Category'],
        }),

        deleteCategory: build.mutation<void, number>({
            query: (id) => ({
                url: `admin/categories/${id}`,
                method: 'DELETE',
            }),
            invalidatesTags: ['Category'],
        }),
    }),
});

export const {
    useGetCategoryByIdQuery,
    useLazyGetCategoryByIdQuery,
    useCreateCategoryMutation,
    useUpdateCategoryMutation,
    useDeleteCategoryMutation,
} = adminCategoryApi;