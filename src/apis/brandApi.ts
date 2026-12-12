import {baseApi} from "./baseApi.ts";
import type {IBrand} from "../interfaces/IBrand.ts";

export const brandApi = baseApi.injectEndpoints({
    endpoints: (build) => ({
        getBrands: build.query<IBrand[], void>({
            query: () => 'brands',
            providesTags: ['Brand'],
        }),
    }),
});

export const { useGetBrandsQuery } = brandApi;
