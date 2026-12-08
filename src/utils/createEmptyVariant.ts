import type {ProductVariantRow} from "../interfaces/IProduct/IProductForm.ts";

export const createEmptyVariant = (): ProductVariantRow => ({
    key: crypto.randomUUID(),
    id: null,
    sku: "",
    volume: "",
    price: "",
    oldPrice: "",
    quantity: "0",
});
