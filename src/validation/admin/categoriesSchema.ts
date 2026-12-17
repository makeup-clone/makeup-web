import { z } from "zod";
import type {TFunction} from "i18next";

export const categoriesSchema = (t: TFunction<"validation">) => z.object({
    name: z
        .string()
        .trim()
        .min(2, t("common.minChars", { count: 2 }))
        .max(100, t("common.maxChars", { count: 100 })),
    urlSlug: z
        .string()
        .trim()
        .min(2, t("common.slugRequired"))
        .max(100, t("common.slugTooLong"))
        .regex(
            /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
            t("common.slugInvalidExample")
        ),
    priority: z
        .number({ error: t("admin.categories.priorityNumber")})
        .int(t("admin.categories.priorityInt"))
        .min(0, t("admin.categories.priorityNonNegative")),
    parentId: z.number().int().positive().nullable(),
});