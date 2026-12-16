import {z} from "zod";
import type { TFunction } from "i18next";

export const createForgotPasswordSchema = (t: TFunction<"validation">) => ({
    step1Schema: z.object({
        email: z
            .string()
            .trim()
            .min(1, t("auth.emailRequired"))
            .email(t("auth.emailInvalid")),
    }),

    step2Schema: z.object({
        code: z
            .string()
            .trim()
            .length(6, t("auth.codeLength"))
            .regex(/^\d{6}$/, t("auth.codeDigitsOnly")),
    }),
    step3Schema: z.object({
        newPassword: z
            .string()
            .min(1, t("auth.newPasswordRequired"))
            .min(8, t("auth.newPasswordMinLength", { count: 8 })),
        confirmPassword: z.string().min(1, t("auth.confirmNewPasswordRequired")),
    }).refine((data) => data.newPassword === data.confirmPassword, {
        path: ["confirmPassword"],
        message: t("auth.passwordsMismatch"),
    })
})
