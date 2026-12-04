import {type FormEvent, useMemo, useState} from "react";
import type {ICategory} from "../../interfaces/ICategory.ts";
import {SearchableSelect, type SelectOption} from "../ui/SearchableSelect.tsx";
import {useCreateCategoryMutation} from "../../apis/admin/adminCategoryApi.ts";
import {categoriesSchema} from "../../validation/admin/categoriesSchema.ts";
import {z} from "zod";
import {Input} from "../ui/Input.tsx";
import {CirclePlus, PencilSparkles, LucideRefreshCw, Trash} from "lucide-react";

interface CategoryMutationPanelProps {
    categories: ICategory[];
    selectedCategory?: ICategory | null;
    onSelectCategory?: (category: ICategory | null) => void;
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
        ...mapCategoriesToOptions(c.children, disabledId, depth + 1),
    ]);

export const CategoryMutationPanel = ({
                                          categories,
                                          selectedCategory = null,
                                          onSelectCategory,
                                      }: CategoryMutationPanelProps) => {


    const [name, setName] = useState(selectedCategory?.name ?? "");
    const [urlSlug, setUrlSlug] = useState(selectedCategory?.urlSlug ?? "");
    const [priority, setPriority] = useState<number>(selectedCategory?.priority ?? 1);
    const [parentId, setParentId] = useState<number | null>(selectedCategory?.parentId ?? null);
    const [categoryErrors, setCategoryErrors] = useState<CategoryErrors>(INITIAL_CATEGORY_ERRORS);
    const [shakeKey, setShakeKey] = useState(0);

    const [createCategory, { isLoading: isCreating, error: createError}] = useCreateCategoryMutation();

    const categoryOptions = useMemo(
        () => mapCategoriesToOptions(categories, selectedCategory?.id ?? null),
        [categories, selectedCategory?.id]
    );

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

    const handleClear = () => {
        setName("");
        setUrlSlug("");
        setPriority(1);
        setParentId(null);
        onSelectCategory?.(null);
    };

    const handleCreate = async () => {
        const result = categoriesSchema.safeParse({
            name,
            urlSlug,
            priority: Number.isNaN(priority) ? -1 : priority,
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
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        if (!selectedCategory) {
            await handleCreate();
            console.log(categoryErrors)
        }
    };

    return (
        <div className="mt-6 rounded-xl border border-sand bg-cream-light p-4 font-manrope sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-sand/70 pb-3">
                <div>
                    <h2 className="text-sm font-semibold text-olive-dark">
                        {selectedCategory ?
                            <span>
                                Редагування: {selectedCategory.name}
                                <span className="text-olive/65"> id:{selectedCategory.id}</span>
                            </span>
                            : "Керування категорією"}
                    </h2>
                    <p className="text-xs text-olive/65">
                        Заповніть форму для створення або повного оновлення (PUT)
                    </p>
                </div>

                <button
                    type="button"
                    onClick={handleClear}
                    className="flex gap-2 items-center cursor-pointer rounded-full border border-sand bg-white px-4 py-2.5 text-xs text-olive transition hover:bg-cream"
                >
                    <LucideRefreshCw size="16"/>
                    Очистити форму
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
                                "border-sand hover:border-olive-light "
                            }`}
                            id="category-name"
                            labelClassName="text-xs font-medium text-olive"
                            placeholder="Обличчя"
                            label="Назва *"
                            type="text"
                            required
                            value={name}
                            onChange={(e) => setName(e.target.value)}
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
                                "border-sand hover:border-olive-light "
                            }`}
                            labelClassName="text-xs font-medium text-olive"
                            id="category-slug"
                            placeholder="face-care"
                            label="URL-слаг *"
                            type="text"
                            required
                            value={urlSlug}
                            onChange={(e) => setUrlSlug(e.target.value)}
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
                                ${categoryErrors.priority ?
                                    "border-red-400" :
                                    "border-sand hover:border-olive-light "
                                }`}
                            labelClassName="text-xs font-medium text-olive"
                            placeholder="1"
                            label="Пріоритет"
                            type="number"
                            min="1"
                            value={priority}
                            onChange={(e) => setPriority(Number(e.target.value))}
                            shakeKey={shakeKey}
                            error={categoryErrors.priority}
                            disableErrors={true}
                            disableFocusRing={true}
                        />
                    </div>

                    {/* Батьківська категорія */}
                    <div>
                        <label className="mb-1 block text-xs font-medium text-olive">
                            Батьківська категорія
                        </label>
                        <SearchableSelect
                            options={categoryOptions}
                            value={parentId}
                            onChange={setParentId}
                            placeholder="Коренева категорія"
                            clearOptionLabel="Коренева категорія (без батька)"
                            searchPlaceholder="Пошук за назвою або slug..."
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
                </div>


                <div className="flex flex-wrap items-center justify-end gap-2 border-t border-sand/70 pt-3">
                    <button
                        type="submit"
                        disabled={!!selectedCategory || isCreating}
                        className="flex gap-2 items-center cursor-pointer rounded-full bg-olive px-4 py-2.5 text-xs font-medium text-cream-light transition hover:bg-olive-light disabled:cursor-not-allowed disabled:opacity-70"
                    >
                        <CirclePlus size="16"/>
                        {isCreating ? "Додавання..." : "Додати"}
                    </button>

                    <button
                        type="submit"
                        disabled={!selectedCategory || isCreating}
                        className="flex gap-2 items-center cursor-pointer rounded-full border border-olive/40 bg-white px-4 py-2.5 text-xs font-medium text-olive-dark transition hover:bg-cream disabled:cursor-not-allowed disabled:opacity-70"
                    >
                        <PencilSparkles size="16"/>
                        Редагувати
                    </button>

                    <button
                        type="submit"
                        disabled={!selectedCategory || isCreating}
                        className="flex gap-2 items-center cursor-pointer rounded-full border border-danger/30 bg-white px-4 py-2.5 text-xs font-medium text-danger transition hover:bg-danger/15 disabled:cursor-not-allowed disabled:opacity-70"
                    >
                        <Trash size="16"/>
                        Видалити
                    </button>
                </div>
            </form>
        </div>
    );
};