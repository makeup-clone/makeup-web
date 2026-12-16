import {z} from "zod";
import type { TFunction } from "i18next";

export const createRegisterSchema = (t: TFunction<"validation">) => ({
    step1Schema: z.object({
        firstName: z.string().trim().min(1, t("auth.firstNameRequired")),
        // lastName: z.string().trim().min(1, "Введіть прізвище"),
        email: z
            .string()
            .trim()
            .min(1, t("auth.emailRequired"))
            .email(t("auth.emailInvalid")),
    }),

    step2Schema: z.object({
        password: z
            .string()
            .min(1, t("auth.createPassword"))
            .min(8, t("auth.passwordMinLength", { count: 8 })),
        confirmPassword: z.string().min(1, t("auth.confirmPasswordRequired")),
    })
        .refine((data) => data.password === data.confirmPassword, {
            message: t("auth.passwordsMismatch"),
            path: ["confirmPassword"], // куди саме прив'язати цю помилку
        }),

    step3Schema: z.object({
        acceptTerms: z.literal(true, {
            message: t("auth.acceptTermsRequired"),
        }),
        acceptPersonalData: z.literal(true, {
            message: t("auth.acceptPersonalDataRequired"),
        }),
    }),
});