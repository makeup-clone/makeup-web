import {z} from "zod";
import type { TFunction } from "i18next";

export const createEmailVerificationSchema = (t: TFunction<"validation">) => ({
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
});
