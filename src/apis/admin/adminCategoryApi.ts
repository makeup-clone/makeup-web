import {baseApi} from "../baseApi.ts";

export interface ICategory {
    id: number;
    name: string;
    urlSlug: string;
    priority: number;
    parentId: number | null;
    children?: ICategory[];
}

export interface ICategoryUpsert {
    name: string;
    urlSlug: string;
    priority: number;
    parentId: number | null;
}

export interface IUpdateCategoryArgs {
    id: number;
    body: ICategoryUpsert;
}

export const adminCategoryApi = baseApi.injectEndpoints({
    endpoints: (build) => ({
        getCategoryById: build.query<ICategory, number>({
            query: (id) => `admin/categories/${id}`,
            providesTags: ['Category'],
        }),

        createCategory: build.mutation<ICategory, ICategoryUpsert>({
            query: (body) => ({
                url: 'admin/categories',
                method: 'POST',
                body,
            }),
            invalidatesTags: ['Category'],
        }),

        updateCategory: build.mutation<ICategory, IUpdateCategoryArgs>({
            query: ({ id, body }) => ({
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