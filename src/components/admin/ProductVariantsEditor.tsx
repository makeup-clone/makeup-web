import {Plus, Trash} from "lucide-react";
import type {ProductFormErrors, ProductVariantRow} from "../../interfaces/IProduct/IProductForm.ts";
import {createEmptyVariant} from "../../utils/createEmptyVariant.ts";

interface ProductVariantsEditorProps {
    variants: ProductVariantRow[];
    onChange: (variants: ProductVariantRow[]) => void;
    errors: ProductFormErrors;
}

type VariantField = "sku" | "volume" | "price" | "oldPrice" | "quantity";

const COLUMNS: { field: VariantField; label: string; placeholder: string; type: string; step?: string }[] = [
    { field: "sku", label: "SKU *", placeholder: "LOREAL-TEL-BLACK", type: "text" },
    { field: "volume", label: "Об'єм / відтінок", placeholder: "50 мл", type: "text" },
    { field: "price", label: "Ціна, ₴ *", placeholder: "416.00", type: "number", step: "0.01" },
    { field: "oldPrice", label: "Стара ціна, ₴", placeholder: "—", type: "number", step: "0.01" },
    { field: "quantity", label: "Кількість *", placeholder: "0", type: "number", step: "1" },
];

export const ProductVariantsEditor = ({variants, onChange, errors}: ProductVariantsEditorProps) => {
    const update = (key: string, field: VariantField, value: string) =>
        onChange(variants.map((v) => (v.key === key ? { ...v, [field]: value } : v)));

    const remove = (key: string) => onChange(variants.filter((v) => v.key !== key));

    return (
        <div className="space-y-3">
            {variants.map((variant, index) => {
                const rowErrors = COLUMNS
                    .map((c) => errors[`variants.${index}.${c.field}`])
                    .filter(Boolean);

                return (
                    <div key={variant.key} className="rounded-xl border border-sand bg-white p-3">
                        <div className="grid grid-cols-2 gap-2 sm:grid-cols-[1.4fr_1fr_0.8fr_0.8fr_0.7fr_auto] sm:items-end">
                            {COLUMNS.map((c) => {
                                const hasError = Boolean(errors[`variants.${index}.${c.field}`]);
                                return (
                                    <label key={c.field} className="flex flex-col gap-1 text-xs font-medium text-olive">
                                        {c.label}
                                        <input
                                            type={c.type}
                                            step={c.step}
                                            min={c.type === "number" ? "0" : undefined}
                                            value={variant[c.field]}
                                            placeholder={c.placeholder}
                                            onChange={(e) => update(variant.key, c.field, e.target.value)}
                                            className={`h-10 w-full rounded-full border bg-white px-3 text-sm font-normal text-olive-dark outline-none transition ${
                                                hasError ? "border-red-400" : "border-sand hover:border-olive-light"
                                            }`}
                                        />
                                    </label>
                                );
                            })}

                            <button
                                type="button"
                                onClick={() => remove(variant.key)}
                                disabled={variants.length === 1}
                                aria-label="Видалити варіант"
                                title={variants.length === 1 ? "Товар має містити хоча б один варіант" : "Видалити варіант"}
                                className="col-span-2 flex h-10 cursor-pointer items-center justify-center rounded-full border border-danger/30 px-3 text-danger transition hover:bg-danger/15 disabled:cursor-not-allowed disabled:opacity-40 sm:col-span-1"
                            >
                                <Trash className="size-4"/>
                            </button>
                        </div>

                        {rowErrors.length > 0 && (
                            <p role="alert" className="mt-2 text-xs text-red-500">{rowErrors.join(". ")}</p>
                        )}
                    </div>
                );
            })}

            {errors.variants && <p role="alert" className="text-xs text-red-500">{errors.variants}</p>}

            <button
                type="button"
                onClick={() => onChange([...variants, createEmptyVariant()])}
                className="flex cursor-pointer items-center gap-2 rounded-full border border-olive/40 bg-white px-4 py-2 text-xs font-medium text-olive-dark transition hover:bg-cream"
            >
                <Plus className="size-4"/>
                Додати варіант
            </button>
        </div>
    );
};
