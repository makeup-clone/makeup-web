import { type FC, useMemo } from "react";
import { Link, useSearchParams } from "react-router";
import { useTranslation } from "react-i18next";
import type { ICategory } from "../interfaces/ICategoty/ICategory.ts";

interface NestedCategoryListProps {
    items: ICategory[];
    parentPath: string;
    activeBranch: string;
    onToggleBranch: (path: string) => void;
}

const NestedCategoryList: FC<NestedCategoryListProps> = ({
    items,
    parentPath,
    activeBranch,
    onToggleBranch,
}) => {
    return (
        <ul className="space-y-2.5 text-sm">
            {items.map((item) => {
                const nextPath = `${parentPath}/${item.urlSlug}`;
                const hasChildren = Boolean(item.children?.length);

                // Елемент має бути відкритим, якщо обраний саме він
                // або якщо обраний якийсь із його нащадків (починається з `${nextPath}/`)
                const isOpen =
                    activeBranch === nextPath || activeBranch.startsWith(`${nextPath}/`);

                if (!hasChildren) {
                    return (
                        <li key={item.id} className="text-center">
                            <Link
                                to={`/catalog/${nextPath}`}
                                className="text-sm font-manrope text-olive-dark transition hover:text-olive/70"
                            >
                                {item.name}
                            </Link>
                        </li>
                    );
                }

                return (
                    <li key={item.id} className="space-y-2">
                        <button
                            type="button"
                            onClick={() => onToggleBranch(nextPath)}
                            className={`cursor-pointer text-center text-sm font-manrope transition ${
                                isOpen
                                    ? "text-olive-light"
                                    : "text-olive-dark hover:text-olive/70"
                            }`}
                        >
                            {item.name}
                        </button>

                        {isOpen && item.children && (
                            <div className="pt-1">
                                <NestedCategoryList
                                    items={item.children}
                                    parentPath={nextPath}
                                    activeBranch={activeBranch}
                                    onToggleBranch={onToggleBranch}
                                />
                            </div>
                        )}
                    </li>
                );
            })}
        </ul>
    );
};

interface CategoriesPageProps {
    categories: ICategory[];
}

const CatalogSection = ({ categories }: CategoriesPageProps) => {
    const { t } = useTranslation("common");
    const [searchParams, setSearchParams] = useSearchParams();
    const activeBranch = searchParams.get("branch") ?? "";

    const activeSlug = searchParams.get("cat");

    const activeCategory = useMemo(
        () => (activeSlug ? categories.find((c) => c.urlSlug === activeSlug) : undefined),
        [categories, activeSlug]
    );

    const handleSelectTab = (slug: string): void => {
        if (activeSlug === slug) {
            // Повторний клік по активній головній категорії — закриваємо вкладку і всі гілки
            setSearchParams({});
            return;
        }

        setSearchParams({ cat: slug });
    };

    const handleToggleBranch = (targetPath: string): void => {
        setSearchParams((prev) => {
            const nextParams = new URLSearchParams(prev);

            if (activeCategory) {
                nextParams.set("cat", activeCategory.urlSlug);
            }

            if (activeBranch === targetPath) {
                const segments = targetPath.split("/").filter(Boolean);
                segments.pop();

                // Якщо глибше за 1 рівень (наприклад, cat/group/child) — лишаємо батьківську гілку,
                // інакше прибираємо branch, бо залишається лише cat/group
                if (segments.length > 2) {
                    nextParams.set("branch", segments.join("/"));
                } else {
                    nextParams.delete("branch");
                }
            } else {
                nextParams.set("branch", targetPath);
            }

            return nextParams;
        });
    };

    const groups = activeCategory?.children ?? [];

    return (
        <section>
            <div className="mx-auto max-w-6xl px-6 py-10 md:px-14 md:py-12">
                <nav
                    aria-label={t("catalog.mainCategoriesAriaLabel")}
                    className="mb-10 flex flex-wrap items-center justify-center gap-6 sm:gap-10 md:gap-14"
                >
                    {categories.map((category) => {
                        const isActive = category.urlSlug === activeCategory?.urlSlug;
                        return (
                            <button
                                key={category.id}
                                type="button"
                                onClick={() => handleSelectTab(category.urlSlug)}
                                className={`cursor-pointer font-manrope text-sm transition ${
                                    isActive
                                        ? "text-olive-light"
                                        : "text-olive-dark hover:text-olive/70"
                                }`}
                            >
                                {category.name}
                            </button>
                        );
                    })}
                </nav>

                {activeCategory && groups.length > 0 && (
                    <div className="mx-auto flex max-w-6xl flex-wrap justify-center gap-x-4 gap-y-6">
                        {groups.map((group) => (
                            <div key={group.id} className="w-full text-center sm:w-56">
                                <Link
                                    to={`/catalog/${activeCategory.urlSlug}/${group.urlSlug}`}
                                    className="block text-sm font-manrope text-olive-dark transition hover:text-olive/70"
                                >
                                    {group.name}
                                </Link>

                                {group.children && group.children.length > 0 && (
                                    <div className="mt-3">
                                        <NestedCategoryList
                                            items={group.children}
                                            parentPath={`${activeCategory.urlSlug}/${group.urlSlug}`}
                                            activeBranch={activeBranch}
                                            onToggleBranch={handleToggleBranch}
                                        />
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </section>
    );
};

export default CatalogSection;