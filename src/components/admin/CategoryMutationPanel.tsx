import {type FormEvent, useEffect, useMemo, useState} from "react";
import { useTranslation } from "react-i18next";
import type {ICategory} from "../../interfaces/ICategoty/ICategory.ts";
import {SearchableSelect, type SelectOption} from "../ui/SearchableSelect.tsx";
import {useCreateCategoryMutation, useUpdateCategoryMutation} from "../../apis/admin/adminCategoryApi.ts";
import {categoriesSchema} from "../../validation/admin/categoriesSchema.ts";
import {z} from "zod";
import {Input} from "../ui/Input.tsx";
import {CirclePlus, PencilSparkles, LucideRefreshCw, Trash} from "lucide-react";

interface CategoryMutationPanelProps {
    categories: ICategory[];
    selectedCategory?: ICategory | null;
    onSelectCategory?: (category: ICategory | null) => void;
    onDelete?: (category: ICategory) => void;
}

interface CategoryErrors {
    name: string | undefined;
    urlSlug: string | undefined;
    priority: string | undefined;
    parentId: string| undefined;
}

const INITIAL_CATEGORY_ERRORS: CategoryErrors = {
    name: undefined,
    urlSlug: undefined,
    priority: undefined,
    parentId: undefined,
}

const mapCategoriesToOptions = (
    categories: ICategory[],
    disabledId?: number | null,
    depth = 0
): SelectOption<number>[] =>
    categories.flatMap((c) => [
        {
            value: c.id,
            label: c.name,
            subtitle: `/${c.urlSlug}`,
            searchText: c.urlSlug,
            depth,
            disabled: disabledId !== null && c.id === disabledId,
        },
        ...mapCategoriesToOptions(c.children ?? [], disabledId, depth + 1),
    ]);

export const CategoryMutationPanel = ({
                                          categories,
                                          selectedCategory = null,
                                          onSelectCategory,
                                          onDelete,
                                      }: CategoryMutationPanelProps) => {
    const { t } = useTranslation("admin");
    const { t: tValidation } = useTranslation("validation");
    const schema = useMemo(() => categoriesSchema(tValidation), [tValidation]);
    const [name, setName] = useState(selectedCategory?.name ?? "");
    const [urlSlug, setUrlSlug] = useState(selectedCategory?.urlSlug ?? "");
    const [priority, setPriority] = useState<string>(
        selectedCategory?.priority !== undefined ? String(selectedCategory.priority) : ""
    );
    const [parentId, setParentId] = useState<number | null>(selectedCategory?.parentId ?? null);
    const [categoryErrors, setCategoryErrors] = useState<CategoryErrors>(INITIAL_CATEGORY_ERRORS);
    const [submitError, setSubmitError] = useState<string | null>(null);
    const [shakeKey, setShakeKey] = useState(0);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);

    const [createCategory, { isLoading: isCreating}] = useCreateCategoryMutation();
    const [updateCategory, { isLoading: isUpdating}] = useUpdateCategoryMutation();

    const categoryOptions = useMemo(
        () => mapCategoriesToOptions(categories, selectedCategory?.id ?? null),
        [categories, selectedCategory?.id]
    );


    useEffect(() => {
        if (!successMessage) return;

        const timer = window.setTimeout(() => {
            setSuccessMessage(null);
        }, 3500);

        return () => window.clearTimeout(timer);
    }, [successMessage]);

    const mapCategoryZodErrors = (error: z.ZodError): Partial<CategoryErrors> => {
        const mapped: Partial<CategoryErrors> = {};

        for (const issue of error.issues) {
            const field = issue.path[0] as keyof CategoryErrors | undefined;
            if (field && !mapped[field]) {
                mapped[field] = issue.message;
            }
        }

        return mapped;
    };

    const clearFieldError = (field: keyof CategoryErrors) => {
        setCategoryErrors((prev) => ({ ...prev, [field]: undefined }));
    };

    const handleClear = () => {
        setName("");
        setUrlSlug("");
        setPriority("");
        setParentId(null);
        onSelectCategory?.(null);
    };

    const handleCreate = async () => {
        setSubmitError(null);

        const parsedPriority = priority.trim() === "" ? Number.NaN : Number(priority);
        const result = schema.safeParse({
            name,
            urlSlug,
            priority: parsedPriority,
            parentId,
        });

        if (!result.success) {
            setCategoryErrors({
                name: undefined,
                urlSlug: undefined,
                priority: undefined,
                parentId: undefined,
                ...mapCategoryZodErrors(result.error),
            });

            setShakeKey((prev) => prev + 1);
            return;
        }

        setCategoryErrors(INITIAL_CATEGORY_ERRORS);

        const formData = new FormData();
        formData.append("name", name);
        formData.append("urlSlug", urlSlug);
        formData.append("priority", priority);
        if (parentId !== null && parentId !== undefined) {
            formData.append("parentId", String(parentId));
        }

        try {
            const created = await createCategory(formData).unwrap();
            handleClear();
            setSuccessMessage(
                created?.name
                    ? t("mutationPanel.toast.createdWithName", { name: created.name })
                    : t("mutationPanel.toast.createdDefault")
            );
        } catch (err) {

            const data = (err as { data?: { message?: string | string[]; error?: string } })?.data;
            const message = Array.isArray(data?.message)
                ? data.message[0]
                : data?.message || data?.error || t("mutationPanel.errors.createFailed");

            setSubmitError(message);
            setShakeKey((prev) => prev + 1);
            return
        }
    };

    const handleUpdate = async () => {
        setSubmitError(null);

        const parsedPriority = priority.trim() === "" ? Number.NaN : Number(priority);
        const result = schema.safeParse({
            name,
            urlSlug,
            priority: parsedPriority,
            parentId,
        });

        if (!result.success) {
            setCategoryErrors({
                name: undefined,
                urlSlug: undefined,
                priority: undefined,
                parentId: undefined,
                ...mapCategoryZodErrors(result.error),
            });

            setShakeKey((prev) => prev + 1);
            return;
        }

        setCategoryErrors(INITIAL_CATEGORY_ERRORS);

        const formData = new FormData();
        formData.append("name", name);
        formData.append("urlSlug", urlSlug);
        formData.append("priority", priority);
        if (parentId !== null && parentId !== undefined) {
            formData.append("parentId", String(parentId));
        }

        try {
            if (selectedCategory) {
                const updated = await updateCategory({id: selectedCategory.id, body:formData}).unwrap();
                handleClear();
                // Повідомлення на цей час, для оновлення не будуть працювати,
                // тому що оновлення працює поки існує selectedCategory,
                // а коли стається оновлення, відбувається очистка полів,
                // в тому числі очистка selectedCategory, а коли змінюється selectedCategory,
                // міняється ключ в компоненті всієї панелі, ця зміна ключа компонента заставляє
                // перемальовувати всю панель, разом із внутрішніми елементами.
                // Тому навіть якщо повідомлення про успішне оновлення категорії,
                // записується та виводиться, воно в цей же момент перемальовується і
                // онулюється до початкового стейту, тобто до null.
                // TODO: Зробити систему виводу системних повідомлень.
                setSuccessMessage(
                    updated?.name
                        ? t("mutationPanel.toast.updatedWithName", { name: updated.name })
                        : t("mutationPanel.toast.updatedDefault")
                );
            }
        } catch (err) {

            const data = (err as { data?: { message?: string | string[]; error?: string } })?.data;
            const message = Array.isArray(data?.message)
                ? data.message[0]
                : data?.message || data?.error || t("mutationPanel.errors.updateFailed");

            setSubmitError(message);
            setShakeKey((prev) => prev + 1);
            return
        }
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        if (!selectedCategory) {
            await handleCreate();
        } else if (selectedCategory) {
            await handleUpdate();
        }
    };

    const findCategoryById = (items: ICategory[], targetId: number): ICategory | null => {
        for (const item of items) {
            if (item.id === targetId) return item;

            if (item.children?.length) {
                const foundInChildren = findCategoryById(item.children, targetId);
                if (foundInChildren) return foundInChildren;
            }
        }
        return null;
    };

    return (
        <div className="mt-6 rounded-xl border border-sand bg-cream-light p-4 font-manrope sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-sand/70 pb-3">
                <div>
                    <h2 className="text-sm font-semibold text-olive-dark">
                        {selectedCategory ?
                            <span>
                                {t("mutationPanel.titleEdit", { name: selectedCategory.name })}
                                <span className="text-olive/65"> id:{selectedCategory.id}</span>
                            </span>
                            : t("mutationPanel.titleManage")}
                    </h2>
                    <p className="text-xs text-olive/65">
                        {t("mutationPanel.subtitle")}
                    </p>
                </div>

                <div>
                    {/*<label className="mb-1 block text-xs font-medium text-olive">*/}
                    {/*    Батьківська категорія*/}
                    {/*</label>*/}
                    <SearchableSelect
                        options={categoryOptions}
                        value={selectedCategory?.id ?? null}
                        onChange={(id) => {
                            const found = id === null ? null : findCategoryById(categories, id);
                            onSelectCategory?.(found);
                        }}
                        placeholder={t("mutationPanel.selectForEditPlaceholder")}
                        clearOptionLabel={t("mutationPanel.clearSelectOption")}
                        className="w-70"
                        dropDownButtonClassName="px-4 py-2.5 text-xs"
                    />
                </div>

                <button
                    type="button"
                    onClick={handleClear}
                    className="flex gap-2 items-center cursor-pointer rounded-full border border-sand bg-white px-4 py-2.5 text-xs text-olive transition hover:bg-cream"
                >
                    <LucideRefreshCw size="16"/>
                    {t("mutationPanel.clearForm")}
                </button>
            </div>

            <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-4">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-[1.4fr_1.4fr_0.5fr_1.5fr]">
                    {/* Назва */}
                    <div>
                        <Input
                            className={`bg-white px-4 py-2.5 text-sm text-olive-dark outline-none transition
                                ${categoryErrors.name ?
                                    "border-red-400" :
                                    "border-sand hover:border-olive-light"
                                }`}
                            id="category-name"
                            labelClassName="text-xs font-medium text-olive"
                            placeholder={t("mutationPanel.fields.namePlaceholder")}
                            label={t("mutationPanel.fields.nameLabel")}
                            type="text"
                            required
                            value={name}
                            onChange={(e) => {
                                setName(e.target.value);
                                clearFieldError("name");
                            }}
                            shakeKey={shakeKey}
                            error={categoryErrors.name}
                            disableErrors={true}
                            disableFocusRing={true}
                        />
                    </div>

                    {/* URL-слаг */}
                    <div>
                        <Input
                            className={`bg-white px-4 py-2.5 text-sm text-olive-dark outline-none transition
                                ${categoryErrors.name ?
                                    "border-red-400" :
                                    "border-sand hover:border-olive-light"
                                }`}
                            labelClassName="text-xs font-medium text-olive"
                            id="category-slug"
                            placeholder="face-care"
                            label={t("mutationPanel.fields.slugLabel")}
                            type="text"
                            required
                            value={urlSlug}
                            onChange={(e) => {
                                setUrlSlug(e.target.value);
                                clearFieldError("urlSlug");
                            }}
                            shakeKey={shakeKey}
                            error={categoryErrors.urlSlug}
                            disableErrors={true}
                            disableFocusRing={true}
                        />
                    </div>

                    {/* Пріоритет */}
                    <div>
                        <Input
                            className={`bg-white px-4 py-2.5 text-sm text-olive-dark outline-none transition
                                ${categoryErrors.priority
                                    ? "border-red-400"
                                    : "border-sand hover:border-olive-light"
                                }`}
                            labelClassName="text-xs font-medium text-olive"
                            id="category-priority"
                            placeholder="1"
                            label={t("mutationPanel.fields.priorityPlaceholder")}
                            type="number"
                            min="1"
                            value={priority}
                            onChange={(e) => {
                                setPriority(e.target.value);
                                clearFieldError("priority");
                            }}
                            shakeKey={shakeKey}
                            error={categoryErrors.priority}
                            disableErrors={true}
                            disableFocusRing={true}
                        />
                    </div>

                    {/* Батьківська категорія */}
                    <div>
                        <label className="mb-1 block text-xs font-medium text-olive">
                            {t("mutationPanel.fields.parentLabel")}
                        </label>
                        <SearchableSelect
                            options={categoryOptions}
                            value={parentId}
                            onChange={setParentId}
                            placeholder={t("mutationPanel.fields.parentPlaceholder")}
                            clearOptionLabel={t("mutationPanel.fields.parentClearOption")}
                            searchPlaceholder={t("mutationPanel.fields.parentSearchPlaceholder")}
                        />
                    </div>


                </div>

                <div>
                    {categoryErrors.name && (
                        <p role="alert"
                           className="text-xs leading-snug text-red-500"
                        >
                            {categoryErrors.name}
                        </p>
                    )}
                    {categoryErrors.urlSlug && (
                        <p role="alert"
                           className="text-xs leading-snug text-red-500"
                        >
                            {categoryErrors.urlSlug}
                        </p>
                    )}
                    {categoryErrors.priority && (
                        <p role="alert"
                           className="text-xs leading-snug text-red-500"
                        >
                            {categoryErrors.priority}
                        </p>
                    )}
                    {categoryErrors.parentId && (
                        <p role="alert"
                           className="text-xs leading-snug text-red-500"
                        >
                            {categoryErrors.parentId}
                        </p>
                    )}
                    {submitError && (
                        <p role="alert"
                           className="mt-1.5 text-xs leading-snug text-red-500"
                        >
                            {submitError}
                        </p>
                    )}
                </div>


                <div className="flex flex-wrap items-center justify-end gap-2 border-t border-sand/70 pt-3">
                    {successMessage && (
                        <div
                            role="status"
                            className="me-auto flex items-center justify-between gap-3 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-700"
                        >
                            <span>{successMessage}</span>
                            <button
                                type="button"
                                onClick={() => setSuccessMessage(null)}
                                className="cursor-pointer text-emerald-600 transition hover:text-emerald-900"
                                aria-label={t("mutationPanel.toast.close")}
                            >
                                ✕
                            </button>
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={!!selectedCategory || isCreating || isUpdating}
                        className="flex gap-2 items-center cursor-pointer rounded-full bg-olive px-4 py-2.5 text-xs font-medium text-cream-light transition hover:bg-olive-light disabled:cursor-not-allowed disabled:opacity-70"
                    >
                        <CirclePlus size="16"/>
                        {isCreating ? t("mutationPanel.actions.adding") : t("mutationPanel.actions.add")}
                    </button>

                    <button
                        type="submit"
                        disabled={!selectedCategory || isCreating || isUpdating}
                        className="flex gap-2 items-center cursor-pointer rounded-full border border-olive/40 bg-white px-4 py-2.5 text-xs font-medium text-olive-dark transition hover:bg-cream disabled:cursor-not-allowed disabled:opacity-70"
                    >
                        <PencilSparkles size="16"/>
                        {isCreating ? t("mutationPanel.actions.editing") : t("mutationPanel.actions.edit")}
                    </button>

                    <button
                        type="button"
                        disabled={!selectedCategory || isCreating || isUpdating}
                        onClick={() => {
                            if (selectedCategory) {
                                onDelete?.(selectedCategory);
                                handleClear()
                            }
                        }}
                        className="flex gap-2 items-center cursor-pointer rounded-full border border-danger/30 bg-white px-4 py-2.5 text-xs font-medium text-danger transition hover:bg-danger/15 disabled:cursor-not-allowed disabled:opacity-70"
                    >
                        <Trash size="16"/>
                        {t("mutationPanel.actions.delete")}
                    </button>
                </div>
            </form>
        </div>
    );
};