export interface IResetPasswordReset {
    email: string
    code: string
    newPassword: string
    rememberMe: boolean
}