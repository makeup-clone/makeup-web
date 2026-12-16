import { z } from "zod";
import type { TFunction } from "i18next";

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const productVariantSchema = (t: TFunction<"validation">) => z
    .object({
        sku: z.string().trim().min(1, t("admin.products.variant.skuRequired")).max(100, t("admin.products.variant.skuTooLong")),
        volume: z.string().trim().max(100, t("admin.products.variant.volumeTooLong")),
        price: z
            .number({ error: t("admin.products.variant.priceNumber") })
            .positive(t("admin.products.variant.pricePositive")),
        oldPrice: z.number({ error: t("admin.products.variant.oldPriceNumber") }).positive(t("admin.products.variant.oldPricePositive")).nullable(),
        quantity: z
            .number({ error: t("admin.products.variant.quantityNumber") })
            .int(t("admin.products.variant.quantityInt"))
            .min(0, t("admin.products.variant.quantityNonNegative")),
    })
    .refine((v) => v.oldPrice === null || v.oldPrice > v.price, {
        message: t("admin.products.variant.oldPriceGreaterThanCurrent"),
        path: ["oldPrice"],
    });

export const productSchema = (t: TFunction<"validation">) => {
    const variantSchema = productVariantSchema(t);

    return z
        .object({
            name: z.string().trim().min(2, t("common.minChars", {count: 2})).max(200, t("common.maxChars", {count: 200})),
            urlSlug: z
                .string()
                .trim()
                .min(2, t("common.slugRequired"))
                .max(255, t("common.slugTooLong"))
                .regex(SLUG_REGEX, t("common.slugInvalid")),
            brandId: z.number({error: t("admin.products.brandRequired")}).int().positive(t("admin.products.brandRequired")),
            categoryId: z.number({error: t("admin.products.categoryRequired")}).int().positive(t("admin.products.categoryRequired")),
            shortDescription: z.string().max(500, t("admin.products.shortDescriptionMax", {count: 500})),
            description: z.string().max(10000, t("admin.products.descriptionMax", {count: 10000})),
            directionsForUse: z.string().max(5000, t("admin.products.directionsMax", {count: 5000})),
            variants: z.array(variantSchema).min(1, t("admin.products.variantsMin")),
            imagesCount: z.number().max(10, t("admin.products.imagesMax", {count: 10})),
        })
        .refine(
            (p) => new Set(p.variants.map((v) => v.sku.trim().toLowerCase())).size === p.variants.length,
            {message: t("admin.products.duplicateSku"), path: ["variants"]}
        );
}