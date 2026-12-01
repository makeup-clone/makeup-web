import {baseApi} from "./baseApi.ts";
import type {IConfirmCode} from "../interfaces/IAuth/IConfirmCode.ts";

export const emailVerificationApi = baseApi.injectEndpoints({
    endpoints: (build) => ({
        requestCode: build.mutation<void, string>({
            query: (email) => ({
                url: 'auth/request-code',
                method: 'POST',
                body: {email},
            }),
            invalidatesTags: ['Auth']
        }),

        confirmCode: build.mutation<void, IConfirmCode>({
            query: (body) => ({
                url: 'auth/confirm-code',
                method: 'POST',
                body,
            }),
            invalidatesTags: ['Auth']
        }),
    }),
});

export const  {
    useRequestCodeMutation,
    useConfirmCodeMutation,
} = emailVerificationApi;