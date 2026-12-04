import {useMemo, useState} from "react";
import type {ICategory} from "../../interfaces/ICategory.ts";
import {SearchableSelect, type SelectOption} from "../ui/SearchableSelect.tsx";

interface CategoryMutationPanelProps {
    categories: ICategory[];
    selectedCategory?: ICategory | null;
    onSelectCategory?: (category: ICategory | null) => void;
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
    const [priority, setPriority] = useState<number>(selectedCategory?.priority ?? 0);
    const [parentId, setParentId] = useState<number | null>(selectedCategory?.parentId ?? null);

    const categoryOptions = useMemo(
        () => mapCategoriesToOptions(categories, selectedCategory?.id ?? null),
        [categories, selectedCategory?.id]
    );

    const handleClear = () => {
        setName("");
        setUrlSlug("");
        setPriority(0);
        setParentId(null);
        onSelectCategory?.(null);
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
                    className="cursor-pointer rounded-full border border-sand bg-white px-4 py-2.5 text-xs text-olive transition hover:bg-cream"
                >
                    Очистити форму
                </button>
            </div>

            <form onSubmit={(e) => e.preventDefault()} className="mt-4 space-y-4">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-[1.4fr_1.4fr_0.5fr_1.5fr]">
                    <div>
                        {/* Назва */}
                        <label htmlFor="cat-name" className="mb-1 block text-xs font-medium text-olive">
                            Назва *
                        </label>
                        <input
                            id="cat-name"
                            type="text"
                            required
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Обличчя"
                            className="w-full rounded-full border border-sand hover:border-olive-light bg-white px-4 py-2.5 text-sm text-olive-dark outline-none transition focus:border-olive"
                        />
                    </div>

                    {/* URL-слаг */}
                    <div>
                        <label htmlFor="cat-slug" className="mb-1 block text-xs font-medium text-olive">
                            URL-слаг *
                        </label>
                        <input
                            id="cat-slug"
                            type="text"
                            required
                            value={urlSlug}
                            onChange={(e) => setUrlSlug(e.target.value)}
                            placeholder="face-care"
                            className="w-full rounded-full border border-sand hover:border-olive-light bg-white px-4 py-2.5 text-sm text-olive-dark outline-none transition focus:border-olive"
                        />
                    </div>

                    {/* Пріоритет */}
                    <div>
                        <label htmlFor="cat-priority" className="mb-1 block text-xs font-medium text-olive">
                            Пріоритет
                        </label>
                        <input
                            id="cat-priority"
                            type="number"
                            min="0"
                            value={priority}
                            onChange={(e) => setPriority(Number(e.target.value))}
                            className="w-full rounded-full border border-sand hover:border-olive-light bg-white px-4 py-2.5 text-sm text-olive-dark outline-none transition focus:border-olive"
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

                <div className="flex flex-wrap items-center justify-end gap-2 border-t border-sand/70 pt-3">
                    <button
                        type="button"
                        disabled={!!selectedCategory}
                        className="cursor-pointer rounded-full bg-olive px-4 py-2.5 text-xs font-medium text-cream-light transition hover:bg-olive-light disabled:cursor-not-allowed disabled:opacity-70"
                    >
                        Додати
                    </button>

                    <button
                        type="button"
                        disabled={!selectedCategory}
                        className="cursor-pointer rounded-full border border-olive/40 bg-white px-4 py-2.5 text-xs font-medium text-olive-dark transition hover:bg-cream disabled:cursor-not-allowed disabled:opacity-70"
                    >
                        Редагувати
                    </button>

                    <button
                        type="button"
                        disabled={!selectedCategory}
                        className="cursor-pointer rounded-full border border-danger/30 bg-white px-4 py-2.5 text-xs font-medium text-danger transition hover:bg-danger/15 disabled:cursor-not-allowed disabled:opacity-70"
                    >
                        Видалити
                    </button>
                </div>
            </form>
        </div>
    );
};