import { z } from "zod";

export const categoriesSchema = z.object({
    name: z
        .string()
        .trim()
        .min(2, "Назва має містити щонайменше 2 символи")
        .max(100, "Назва занадто довга (максимум 100 символів)"),
    urlSlug: z
        .string()
        .trim()
        .min(2, "URL-слаг обов'язковий")
        .max(100, "URL-слаг занадто довгий")
        .regex(
            /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
            "Використовуйте лише малі латинські літери, цифри та дефіси (наприклад, face-care)"
        ),
    priority: z
        .number({ error: "Пріоритет має бути числом" })
        .int("Пріоритет має бути цілим числом")
        .min(0, "Пріоритет не може бути від'ємним"),
    parentId: z.number().int().positive().nullable(),
});