// import type {IRegisterRequest} from "../interfaces/IAuth/IRegisterRequest.ts";
import type {ILoginRequest} from "../interfaces/IAuth/ILoginRequest.ts";
import type {IProfile} from "../interfaces/IAuth/IProfile.ts";
import {baseApi} from "./baseApi.ts";
import type {IGoogleLoginRequest} from "../interfaces/IAuth/IGoogleLoginRequest.ts";
import type {IResetPasswordReset} from "../interfaces/IAuth/IResetPasswordReset.ts";

export const authApi = baseApi.injectEndpoints({
    endpoints: (build) => ({
        register: build.mutation<void, FormData>({
            query: (body) => ({
                url: 'auth/register',
                method: 'POST',
                body,
            }),
            invalidatesTags: ['Auth']
        }),

        login: build.mutation<void, ILoginRequest>({
            query: (body) => ({
                url: 'auth/login',
                method: 'POST',
                body,
            }),
            invalidatesTags: ['Auth'],
        }),

        googleLogin: build.mutation<void, IGoogleLoginRequest>({
            query: (body) => ({
                url: 'auth/google-login',
                method: 'POST',
                body,
            }),
            invalidatesTags: ['Auth'],
        }),

        logout: build.mutation<void, void>({
            query: () => ({
                url: 'auth/logout',
                method: 'POST',
            }),
            invalidatesTags: ['Auth']
        }),

        profile: build.query<IProfile, void>({
            query: () => 'auth/profile',
            providesTags: ['Auth']
        }),

        resetPasswordRequestCode: build.mutation<void, string>({
            query: (email) => ({
                url: 'auth/reset-password/request-code',
                method: 'POST',
                body: {email},
            }),
        }),

        resetPassword: build.mutation<void, IResetPasswordReset>({
            query: (body) => ({
                url: 'auth/reset-password/reset',
                method: 'POST',
                body,
            }),
            invalidatesTags: ['Auth']
        }),

        refresh: build.mutation<void, void>({
            query: () => ({
                url: 'auth/refresh',
                method: 'POST',
            }),
            invalidatesTags: ['Auth']
        }),
    }),
});

export const {
    useResetPasswordRequestCodeMutation,
    useResetPasswordMutation,
    useGoogleLoginMutation,
    useRegisterMutation,
    useRefreshMutation,
    useLoginMutation,
    useLogoutMutation,
    useProfileQuery,
} = authApi;