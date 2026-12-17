import {Plus, Trash} from "lucide-react";
import { useTranslation } from "react-i18next";
import type {ProductFormErrors, ProductVariantRow} from "../../interfaces/IProduct/IProductForm.ts";
import {createEmptyVariant} from "../../utils/createEmptyVariant.ts";
import {useMemo} from "react";

interface ProductVariantsEditorProps {
    variants: ProductVariantRow[];
    onChange: (variants: ProductVariantRow[]) => void;
    errors: ProductFormErrors;
}

interface VariantColumn {
    field: VariantField;
    label: string;
    placeholder: string;
    type: string;
    step?: string;
}

type VariantField = "sku" | "volume" | "price" | "oldPrice" | "quantity";

export const ProductVariantsEditor = ({variants, onChange, errors}: ProductVariantsEditorProps) => {
    const { t } = useTranslation("admin");

    const columns = useMemo<VariantColumn[]>(
        () => [
            {
                field: "sku",
                label: t("variantsEditor.columns.sku.label"),
                placeholder: t("variantsEditor.columns.sku.placeholder"),
                type: "text",
            },
            {
                field: "volume",
                label: t("variantsEditor.columns.volume.label"),
                placeholder: t("variantsEditor.columns.volume.placeholder"),
                type: "text",
            },
            {
                field: "price",
                label: t("variantsEditor.columns.price.label"),
                placeholder: t("variantsEditor.columns.price.placeholder"),
                type: "number",
                step: "0.01",
            },
            {
                field: "oldPrice",
                label: t("variantsEditor.columns.oldPrice.label"),
                placeholder: t("variantsEditor.columns.oldPrice.placeholder"),
                type: "number",
                step: "0.01",
            },
            {
                field: "quantity",
                label: t("variantsEditor.columns.quantity.label"),
                placeholder: t("variantsEditor.columns.quantity.placeholder"),
                type: "number",
                step: "1",
            },
        ],
        [t],
    );

    const update = (key: string, field: VariantField, value: string) =>
        onChange(variants.map((v) => (v.key === key ? { ...v, [field]: value } : v)));

    const remove = (key: string) => onChange(variants.filter((v) => v.key !== key));

    return (
        <div className="space-y-3">
            {variants.map((variant, index) => {
                const rowErrors = columns
                    .map((c) => errors[`variants.${index}.${c.field}`])
                    .filter(Boolean);

                return (
                    <div key={variant.key} className="rounded-xl border border-sand bg-white p-3">
                        <div className="grid grid-cols-2 gap-2 sm:grid-cols-[1.4fr_1fr_0.8fr_0.8fr_0.7fr_auto] sm:items-end">
                            {columns.map((c) => {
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
                                aria-label={t("variantsEditor.actions.remove")}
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
                {t("variantsEditor.actions.addVariant")}
            </button>
        </div>
    );
};
