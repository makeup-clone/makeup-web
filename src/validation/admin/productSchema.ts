import { z } from "zod";

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const productVariantSchema = z
    .object({
        sku: z.string().trim().min(1, "SKU обов'язковий").max(100, "SKU занадто довгий"),
        volume: z.string().trim().max(100, "Об'єм занадто довгий"),
        price: z
            .number({ error: "Ціна має бути числом" })
            .positive("Ціна має бути більшою за 0"),
        oldPrice: z.number({ error: "Стара ціна має бути числом" }).positive("Стара ціна має бути більшою за 0").nullable(),
        quantity: z
            .number({ error: "Кількість має бути числом" })
            .int("Кількість має бути цілим числом")
            .min(0, "Кількість не може бути від'ємною"),
    })
    .refine((v) => v.oldPrice === null || v.oldPrice > v.price, {
        message: "Стара ціна має бути більшою за поточну",
        path: ["oldPrice"],
    });

export const productSchema = z
    .object({
        name: z.string().trim().min(2, "Назва має містити щонайменше 2 символи").max(200, "Назва занадто довга (максимум 200 символів)"),
        urlSlug: z
            .string()
            .trim()
            .min(2, "URL-слаг обов'язковий")
            .max(255, "URL-слаг занадто довгий")
            .regex(SLUG_REGEX, "Використовуйте лише малі латинські літери, цифри та дефіси"),
        brandId: z.number({ error: "Оберіть бренд" }).int().positive("Оберіть бренд"),
        categoryId: z.number({ error: "Оберіть категорію" }).int().positive("Оберіть категорію"),
        shortDescription: z.string().max(500, "Короткий опис занадто довгий (максимум 500 символів)"),
        description: z.string().max(10000, "Опис занадто довгий (максимум 10000 символів)"),
        directionsForUse: z.string().max(5000, "Спосіб застосування занадто довгий (максимум 5000 символів)"),
        variants: z.array(productVariantSchema).min(1, "Додайте хоча б один варіант"),
        imagesCount: z.number().max(10, "Не більше 10 зображень"),
    })
    .refine(
        (p) => new Set(p.variants.map((v) => v.sku.trim().toLowerCase())).size === p.variants.length,
        { message: "SKU варіантів не повинні повторюватися", path: ["variants"] }
    );
