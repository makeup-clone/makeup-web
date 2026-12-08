export type ProductImageItem =
    | { kind: "existing"; key: string; id: number; url: string }
    | { kind: "new"; key: string; file: File; url: string };

export interface ProductVariantRow {
    key: string;
    id: number | null;
    sku: string;
    volume: string;
    price: string;
    oldPrice: string;
    quantity: string;
}

// Помилки форми: ключ — шлях поля ("name", "variants.0.price")
export type ProductFormErrors = Record<string, string>;
