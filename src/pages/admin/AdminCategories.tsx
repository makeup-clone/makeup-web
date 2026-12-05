import {useMemo, useRef, useState} from "react";
import {RefreshCw, Search} from "lucide-react";
import {useGetCategoriesQuery} from "../../apis/categoryApi.ts";
import type {ICategory} from "../../interfaces/ICategoty/ICategory.ts";
import CategoryTreeItem from "../../components/admin/CategoryTreeItem.tsx";
import {useDeleteCategoryMutation} from "../../apis/admin/adminCategoryApi.ts";
import {CategoryMutationPanel} from "../../components/admin/CategoryMutationPanel.tsx";

const countCategories = (categories: ICategory[]): number =>
    categories.reduce((sum, c) => sum + 1 + countCategories(c.children ?? []), 0);

// Лишає категорії, у яких назва або slug збігаються з пошуком, разом із їхніми батьками
const filterTree = (categories: ICategory[], term: string): ICategory[] =>
    categories.flatMap((c) => {
        const children = filterTree(c.children ?? [], term);
        const matches = c.name.toLowerCase().includes(term) || c.urlSlug.toLowerCase().includes(term);
        return matches || children.length > 0 ? [{ ...c, children: matches ? c.children : children }] : [];
    });

const StatCard = ({ label, value }: { label: string; value: number }) => (
    <div className="font-manrope rounded-xl border border-sand bg-cream-light px-5 py-4">
        <p className="text-xs uppercase tracking-wider text-olive/60">{label}</p>
        <p className="mt-1 text-3xl text-olive-dark">{value}</p>
    </div>
);

const AdminCategories = () => {
    const { data: categories = [], isLoading, isFetching, isError, refetch } = useGetCategoriesQuery();
    const [deleteCategory] = useDeleteCategoryMutation();

    const [search, setSearch] = useState("");
    const term = search.trim().toLowerCase();
    const visible = useMemo(() => (term ? filterTree(categories, term) : categories), [categories, term]);
    const total = useMemo(() => countCategories(categories), [categories]);
    const [selectedCategory, setSelectedCategory] = useState<ICategory | null>(null);
    const [deletingId, setDeletingId] = useState<number | null>(null);
    const mutationPanelRef = useRef<HTMLDivElement | null>(null);

    const handleSelectCategory = (category: ICategory | null) => {
        setSelectedCategory(category);
    };

    const handleSelectFromTree = (category: ICategory | null) => {
        setSelectedCategory(category);

        if (category) {
            mutationPanelRef.current?.scrollIntoView({
                behavior: "smooth",
                block: "start",
            });
        }
    };

    const handleDeleteCategory = async (category: ICategory) => {
        const confirmed = window.confirm(`Видалити категорію «${category.name}»?`);
        if (!confirmed) return;

        try {
            setDeletingId(category.id);
            await deleteCategory(category.id).unwrap();
        } catch (error) {
            console.error("Не вдалося видалити категорію:", error);
        } finally {
            setDeletingId(null);
        }
    };

    return (
        <section className="mx-auto max-w-5xl">
            <header className="flex font-manrope flex-wrap items-end justify-between gap-4">
                <div>
                    <h1 className="text-3xl text-olive-dark sm:text-4xl">Категорії</h1>
                    <p className="mt-1 text-sm text-olive/70">Ієрархія категорій каталогу</p>
                </div>
                <button
                    type="button"
                    onClick={() => refetch()}
                    disabled={isFetching}
                    className="flex cursor-pointer items-center gap-2 rounded-full bg-olive px-4 py-2.5 font-manrope text-sm text-cream-light transition hover:bg-olive-light disabled:cursor-not-allowed disabled:opacity-60"
                >
                    <RefreshCw className={`size-4 ${isFetching ? "animate-spin" : ""}`}/>
                    Оновити
                </button>
            </header>

            <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
                <StatCard label="Усього" value={total}/>
                <StatCard label="Кореневих" value={categories.length}/>
                <StatCard label="Підкатегорій" value={total - categories.length}/>
            </div>

            <div ref={mutationPanelRef} className="scroll-mt-6">
                <CategoryMutationPanel
                    key={selectedCategory?.id ?? "new"}
                    categories={categories}
                    selectedCategory={selectedCategory}
                    onSelectCategory={handleSelectCategory}
                    onDelete={handleDeleteCategory}
                />
            </div>

            <div className="mt-6 overflow-hidden rounded-xl border border-sand bg-white">
                <div className="flex items-center gap-2 border-b border-sand bg-cream px-4 py-3">
                    <Search className="size-4 text-olive"/>
                    <input
                        type="search"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Пошук за назвою або slug"
                        className="w-full bg-transparent font-manrope text-sm text-olive-dark outline-none placeholder:text-olive/50"
                    />
                </div>

                {isLoading && (
                    <p className="px-4 py-10 text-center font-manrope text-sm text-olive/70">Завантаження категорій...</p>
                )}

                {isError && !isLoading && (
                    <p className="px-4 py-10 text-center font-manrope text-sm text-danger">
                        Не вдалося завантажити категорії. Перевірте з'єднання з сервером.
                    </p>
                )}

                {!isLoading && !isError && visible.length === 0 && (
                    <p className="px-4 py-10 text-center font-manrope text-sm text-olive/70">
                        {term ? "Нічого не знайдено." : "Категорій поки немає."}
                    </p>
                )}

                {!isLoading && !isError && visible.length > 0 && (
                    <ul>
                        {visible.map((category) => (
                            <CategoryTreeItem
                                key={category.id}
                                category={category}
                                forceOpen={Boolean(term)}
                                onDelete={handleDeleteCategory}
                                deletingId={deletingId}
                                setSelectedCategory={handleSelectFromTree}
                            />
                        ))}
                    </ul>
                )}
            </div>
        </section>
    );
};

export default AdminCategories;