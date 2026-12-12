import {baseApi} from "../baseApi.ts";
import type {IPagedResult} from "../../interfaces/IPagedResult.ts";
import type {
    IAdminProduct,
    IAdminProductFilter,
    IAdminProductListItem,
    IProductUpdate,
} from "../../interfaces/IProduct/IAdminProduct.ts";

export const adminProductApi = baseApi.injectEndpoints({
    endpoints: (build) => ({
        getAdminProducts: build.query<IPagedResult<IAdminProductListItem>, IAdminProductFilter>({
            query: ({search, categoryId, brandId, page, pageSize}) => ({
                url: 'admin/products',
                params: {
                    page,
                    pageSize,
                    ...(search ? {search} : {}),
                    ...(categoryId ? {categoryId} : {}),
                    ...(brandId ? {brandId} : {}),
                },
            }),
            providesTags: ['Product'],
        }),

        getAdminProductById: build.query<IAdminProduct, number>({
            query: (id) => `admin/products/${id}`,
            providesTags: ['Product'],
        }),

        createProduct: build.mutation<IAdminProduct, FormData>({
            query: (body) => ({
                url: 'admin/products',
                method: 'POST',
                body,
            }),
            invalidatesTags: ['Product'],
        }),

        updateProduct: build.mutation<IAdminProduct, IProductUpdate>({
            query: ({id, body}) => ({
                url: `admin/products/${id}`,
                method: 'PUT',
                body,
            }),
            invalidatesTags: ['Product'],
        }),

        deleteProduct: build.mutation<void, number>({
            query: (id) => ({
                url: `admin/products/${id}`,
                method: 'DELETE',
            }),
            invalidatesTags: ['Product'],
        }),
    }),
});

export const {
    useGetAdminProductsQuery,
    useGetAdminProductByIdQuery,
    useCreateProductMutation,
    useUpdateProductMutation,
    useDeleteProductMutation,
} = adminProductApi;
