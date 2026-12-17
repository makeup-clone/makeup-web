import {z} from "zod";
import type { TFunction } from "i18next";

export const loginSchema= (t: TFunction<"validation">) => z.object({
    email: z
        .string()
        .trim()
        .min(1, t("auth.emailRequired"))
        .email(t("auth.emailInvalid")),
    password: z
        .string()
        .min(1, t("auth.passwordRequired")),
});