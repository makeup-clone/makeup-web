import {type FormEvent, type ReactNode, useEffect, useMemo, useRef, useState} from "react";
import {Link, useNavigate} from "react-router";
import { useTranslation } from "react-i18next";
import {ArrowLeft, CirclePlus, PencilSparkles, Trash, Wand2} from "lucide-react";
import type {IAdminProduct} from "../../interfaces/IProduct/IAdminProduct.ts";
import type {ProductFormErrors, ProductImageItem, ProductVariantRow} from "../../interfaces/IProduct/IProductForm.ts";
import {useGetCategoriesQuery} from "../../apis/categoryApi.ts";
import {useGetBrandsQuery} from "../../apis/brandApi.ts";
import {
    useCreateProductMutation,
    useDeleteProductMutation,
    useUpdateProductMutation,
} from "../../apis/admin/adminProductApi.ts";
import {productSchema} from "../../validation/admin/productSchema.ts";
import {mapCategoryTreeToOptions} from "../../utils/categoryOptions.ts";
import {getApiErrorMessage} from "../../utils/getApiErrorMessage.ts";
import {slugify} from "../../utils/slugify.ts";
import {SearchableSelect} from "../ui/SearchableSelect.tsx";
import {Input} from "../ui/Input.tsx";
import {ProductImagesEditor} from "./ProductImagesEditor.tsx";
import {ProductVariantsEditor} from "./ProductVariantsEditor.tsx";
import {createEmptyVariant} from "../../utils/createEmptyVariant.ts";

const MAX_IMAGES = 10;
const MAX_FILE_MB = 10;

interface ProductFormState {
    name: string;
    urlSlug: string;
    brandId: number | null;
    categoryId: number | null;
    shortDescription: string;
    description: string;
    directionsForUse: string;
    variants: ProductVariantRow[];
    images: ProductImageItem[];
}

const toFormState = (product: IAdminProduct | null): ProductFormState => ({
    name: product?.name ?? "",
    urlSlug: product?.urlSlug ?? "",
    brandId: product?.brandId ?? null,
    categoryId: product?.categoryId ?? null,
    shortDescription: product?.shortDescription ?? "",
    description: product?.description ?? "",
    directionsForUse: product?.directionsForUse ?? "",
    variants: product?.variants.length
        ? product.variants.map((v) => ({
            key: `v-${v.id}`,
            id: v.id,
            sku: v.sku,
            volume: v.volume,
            price: String(v.price),
            oldPrice: v.oldPrice === null ? "" : String(v.oldPrice),
            quantity: String(v.quantity),
        }))
        : [createEmptyVariant()],
    images: (product?.images ?? []).map((i) => ({ kind: "existing", key: `i-${i.id}`, id: i.id, url: i.imageUrl })),
});

const toNumber = (value: string): number => (value.trim() === "" ? Number.NaN : Number(value));

const revokeNewImages = (images: ProductImageItem[]) =>
    images.forEach((i) => i.kind === "new" && URL.revokeObjectURL(i.url));

const buildFormData = (state: ProductFormState): FormData => {
    const fd = new FormData();
    fd.append("name", state.name.trim());
    fd.append("urlSlug", state.urlSlug.trim());
    fd.append("brandId", String(state.brandId));
    fd.append("categoryId", String(state.categoryId));
    fd.append("shortDescription", state.shortDescription);
    fd.append("description", state.description);
    fd.append("directionsForUse", state.directionsForUse);

    // Кожен варіант передаємо як окремий JSON-об'єкт.
    state.variants.forEach((v) => {
        const variant = {
            id: v.id,
            sku: v.sku.trim(),
            volume: v.volume.trim() || null,
            price: Number(v.price),
            oldPrice: v.oldPrice.trim() !== ""
                ? Number(v.oldPrice)
                : null,
            quantity: Number(v.quantity),
        };

        fd.append("Variants", JSON.stringify(variant));
    });

    state.images.forEach((img) => {
        if (img.kind === "existing") fd.append("existingImageIds", String(img.id));
        else fd.append("newImages", img.file);
    });

    return fd;
};

const FIELD_CLASS = "w-full rounded-2xl border bg-white px-4 py-2.5 text-sm text-olive-dark outline-none transition";
const fieldBorder = (error?: string) => (error ? "border-red-400" : "border-sand hover:border-olive-light");

const FormSection = ({title, children}: { title: string; children: ReactNode }) => (
    <div className="rounded-xl border border-sand bg-cream-light p-4 sm:p-5">
        <h2 className="mb-3 text-sm font-semibold text-olive-dark">{title}</h2>
        {children}
    </div>
);

const FieldError = ({message}: { message?: string }) =>
    message ? <p role="alert" className="mt-1 text-xs text-red-500">{message}</p> : null;

interface ProductFormProps {
    product: IAdminProduct | null;
}

export const ProductForm = ({product}: ProductFormProps) => {
    const navigate = useNavigate();
    const isEdit = product !== null;

    const { t } = useTranslation("admin");
    const { t: tValidation } = useTranslation("validation");
    const schema = useMemo(() => productSchema(tValidation), [tValidation]);

    const [state, setState] = useState<ProductFormState>(() => toFormState(product));
    const [errors, setErrors] = useState<ProductFormErrors>({});
    const [submitError, setSubmitError] = useState<string | null>(null);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);
    const [shakeKey, setShakeKey] = useState(0);

    const { data: categories = [] } = useGetCategoriesQuery();
    const { data: brands = [] } = useGetBrandsQuery();
    const [createProduct, { isLoading: isCreating }] = useCreateProductMutation();
    const [updateProduct, { isLoading: isUpdating }] = useUpdateProductMutation();
    const [deleteProduct, { isLoading: isDeleting }] = useDeleteProductMutation();
    const isBusy = isCreating || isUpdating || isDeleting;

    const categoryOptions = useMemo(() => mapCategoryTreeToOptions(categories), [categories]);
    const brandOptions = useMemo(() => brands.map((b) => ({ value: b.id, label: b.name })), [brands]);

    // Звільняємо object URL нових зображень при виході зі сторінки
    const imagesRef = useRef(state.images);
    useEffect(() => {
        imagesRef.current = state.images;
    }, [state.images]);
    useEffect(() => () => revokeNewImages(imagesRef.current), []);

    useEffect(() => {
        if (!successMessage) return;
        const timer = window.setTimeout(() => setSuccessMessage(null), 3500);
        return () => window.clearTimeout(timer);
    }, [successMessage]);

    const setField = <K extends keyof ProductFormState>(field: K, value: ProductFormState[K]) => {
        setState((prev) => ({ ...prev, [field]: value }));
        setErrors((prev) => {
            if (!prev[field]) return prev;
            const next = { ...prev };
            delete next[field];
            return next;
        });
    };

    const validate = (): boolean => {
        const result = schema.safeParse({
            name: state.name,
            urlSlug: state.urlSlug,
            brandId: state.brandId ?? 0,
            categoryId: state.categoryId ?? 0,
            shortDescription: state.shortDescription,
            description: state.description,
            directionsForUse: state.directionsForUse,
            variants: state.variants.map((v) => ({
                sku: v.sku,
                volume: v.volume,
                price: toNumber(v.price),
                oldPrice: v.oldPrice.trim() === "" ? null : toNumber(v.oldPrice),
                quantity: toNumber(v.quantity),
            })),
            imagesCount: state.images.length,
        });

        if (result.success) {
            setErrors({});
            return true;
        }

        const mapped: ProductFormErrors = {};
        for (const issue of result.error.issues) {
            const path = issue.path.join(".");
            if (!mapped[path]) mapped[path] = issue.message;
        }
        setErrors(mapped);
        setShakeKey((k) => k + 1);
        return false;
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setSubmitError(null);
        if (!validate()) return;

        const body = buildFormData(state);

        try {
            if (isEdit) {
                const updated = await updateProduct({ id: product.id, body }).unwrap();
                revokeNewImages(state.images);
                setState(toFormState(updated));
                setSuccessMessage(t("productForm.toast.updated", { name: updated.name }));
            } else {
                const created = await createProduct(body).unwrap();
                navigate(`/admin/products/${created.id}`, { replace: true });
            }
        } catch (err) {
            setSubmitError(getApiErrorMessage(err, isEdit ? t("productForm.errors.updateFailed") : t("productForm.errors.createFailed")));
            setShakeKey((k) => k + 1);
        }
    };

    const handleDelete = async () => {
        if (!product || !window.confirm(t("productForm.confirmDelete", { name: product.name }))) return;

        try {
            await deleteProduct(product.id).unwrap();
            navigate("/admin/products", { replace: true });
        } catch (err) {
            setSubmitError(getApiErrorMessage(err, t("productForm.errors.deleteFailed")));
        }
    };

    return (
        <form onSubmit={handleSubmit} noValidate className="space-y-5 font-manrope">
            <header className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <Link to="/admin/products" className="mb-2 flex items-center gap-1 text-xs text-olive/70 transition hover:text-olive-dark">
                        <ArrowLeft className="size-3.5"/>
                        {t("productForm.backToList")}
                    </Link>
                    <h1 className="text-3xl text-olive-dark sm:text-4xl">
                        {isEdit ? t("productForm.titleEdit") : t("productForm.titleCreate")}
                    </h1>
                    {isEdit && (
                        <p className="mt-1 text-sm text-olive/70">
                            {t("productForm.meta", {
                                id: product.id,
                                rating: product.averageRating.toFixed(1),
                                reviewsCount: product.reviewsCount,
                            })}
                        </p>
                    )}
                </div>
            </header>

            <FormSection title={t("productForm.sections.basic")}>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                        <Input
                            id="product-name"
                            label={t("productForm.fields.nameLabel")}
                            labelClassName="text-xs font-medium text-olive"
                            className={`py-2.5 ${fieldBorder(errors.name)}`}
                            placeholder={t("productForm.fields.namePlaceholder")}
                            value={state.name}
                            onChange={(e) => setField("name", e.target.value)}
                            error={errors.name}
                            shakeKey={shakeKey}
                            disableErrors
                            disableFocusRing
                        />
                        <FieldError message={errors.name}/>
                    </div>

                    <div>
                        <div className="flex items-end gap-2">
                            <Input
                                id="product-slug"
                                label={t("productForm.fields.slugLabel")}
                                labelClassName="text-xs font-medium text-olive"
                                containerClassName="flex-1"
                                className={`py-2.5 ${fieldBorder(errors.urlSlug)}`}
                                placeholder="telescopic-mascara"
                                value={state.urlSlug}
                                onChange={(e) => setField("urlSlug", e.target.value)}
                                error={errors.urlSlug}
                                shakeKey={shakeKey}
                                disableErrors
                                disableFocusRing
                            />
                            <button
                                type="button"
                                onClick={() => setField("urlSlug", slugify(state.name))}
                                disabled={!state.name.trim()}
                                title={t("productForm.fields.generateSlugTitle")}
                                aria-label={t("productForm.fields.generateSlugAria")}
                                className="flex h-11 w-11 cursor-pointer items-center rounded-full border border-sand bg-white px-3 text-olive transition hover:bg-cream disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                <Wand2 className="size-4"/>
                            </button>
                        </div>
                        <FieldError message={errors.urlSlug}/>
                    </div>

                    <div>
                        <label className="mb-1 block text-xs font-medium text-olive">Бренд *</label>
                        <SearchableSelect
                            options={brandOptions}
                            value={state.brandId}
                            onChange={(v) => setField("brandId", v)}
                            placeholder={t("productForm.fields.brandPlaceholder")}
                            searchPlaceholder={t("productForm.fields.brandSearchPlaceholder")}
                        />
                        <FieldError message={errors.brandId}/>
                    </div>

                    <div>
                        <label className="mb-1 block text-xs font-medium text-olive">Категорія *</label>
                        <SearchableSelect
                            options={categoryOptions}
                            value={state.categoryId}
                            onChange={(v) => setField("categoryId", v)}
                            placeholder={t("productForm.fields.categoryPlaceholder")}
                            searchPlaceholder={t("productForm.fields.categorySearchPlaceholder")}
                        />
                        <FieldError message={errors.categoryId}/>
                    </div>
                </div>
            </FormSection>

            <FormSection title={t("productForm.sections.description")}>
                <div className="space-y-3">
                    {([
                        ["shortDescription", t("productForm.fields.shortDescriptionLabel"), 2],
                        ["description", t("productForm.fields.descriptionLabel"), 6],
                        ["directionsForUse", t("productForm.fields.directionsForUseLabel"), 3],
                    ] as const).map(([field, label, rows]) => (
                        <label key={field} className="block text-xs font-medium text-olive">
                            {label}
                            <textarea
                                rows={rows}
                                value={state[field]}
                                onChange={(e) => setField(field, e.target.value)}
                                className={`mt-1 resize-y font-normal ${FIELD_CLASS} ${fieldBorder(errors[field])}`}
                            />
                            <FieldError message={errors[field]}/>
                        </label>
                    ))}
                </div>
            </FormSection>

            <FormSection title={t("productForm.sections.variants")}>
                <ProductVariantsEditor
                    variants={state.variants}
                    onChange={(variants) => setField("variants", variants)}
                    errors={errors}
                />
            </FormSection>

            <FormSection title={t("productForm.sections.images")}>
                <ProductImagesEditor
                    images={state.images}
                    onChange={(images) => setField("images", images)}
                    maxImages={MAX_IMAGES}
                    maxFileMb={MAX_FILE_MB}
                    error={errors.imagesCount}
                    onFileError={setSubmitError}
                />
            </FormSection>

            <div className="sticky bottom-0 flex flex-wrap items-center justify-end gap-2 rounded-xl border border-sand bg-white/95 p-3 backdrop-blur">
                {submitError && <p role="alert" className="me-auto text-xs text-red-500">{submitError}</p>}
                {successMessage && (
                    <p role="status" className="me-auto rounded-full border border-emerald-300 bg-emerald-50 px-4 py-2 text-xs font-medium text-emerald-700">
                        {successMessage}
                    </p>
                )}

                {isEdit && (
                    <button
                        type="button"
                        onClick={handleDelete}
                        disabled={isBusy}
                        className="flex cursor-pointer items-center gap-2 rounded-full border border-danger/30 bg-white px-4 py-2.5 text-xs font-medium text-danger transition hover:bg-danger/15 disabled:cursor-not-allowed disabled:opacity-70"
                    >
                        <Trash className="size-4"/>
                        {isDeleting ? t("productForm.actions.deleting") : t("productForm.actions.delete")}
                    </button>
                )}

                <button
                    type="submit"
                    disabled={isBusy}
                    className="flex cursor-pointer items-center gap-2 rounded-full bg-olive px-5 py-2.5 text-xs font-medium text-cream-light transition hover:bg-olive-light disabled:cursor-not-allowed disabled:opacity-70"
                >
                    {isEdit ? <PencilSparkles className="size-4"/> : <CirclePlus className="size-4"/>}
                    {isEdit
                        ? (isUpdating ? t("productForm.actions.saving") : t("productForm.actions.saveChanges"))
                        : (isCreating ? t("productForm.actions.creating") : t("productForm.actions.createProduct"))}
                </button>
            </div>
        </form>
    );
};
