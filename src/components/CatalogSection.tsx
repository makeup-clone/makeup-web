import { useMemo } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router";
import { useTranslation } from "react-i18next";
import type { ICategory } from "../interfaces/ICategoty/ICategory.ts";


/** Розбиває /catalog/cat/group/sub на ["cat", "group", "sub"]. */
function parseCatalogSegments(pathname: string): string[] {
    if (!pathname.startsWith("/catalog/")) return [];
    return pathname
        .replace(/^\/catalog\//, "")
        .split("/")
        .map((part) => decodeURIComponent(part).trim())
        .filter(Boolean);
}

/** Повертає шлях розкритої гілки, якщо шлях глибший за колонку [root, group]. */
function getNestedBranch(segments: string[]): string {
    return segments.length > 2 ? segments.join("/") : "";
}

/** Перевіряє, чи containerPath збігається з targetPath або лежить усередині нього. */
function isSameOrAncestorPath(containerPath: string, targetPath: string): boolean {
    if (!containerPath || !targetPath) return false;
    return containerPath === targetPath || containerPath.startsWith(`${targetPath}/`);
}

/** Формує search-рядок (?cat=...&branch=...) для синхронізації стану меню з URL. */
function buildCatalogSearch(rootSlug?: string, branchPath?: string): string {
    const params = new URLSearchParams();
    if (rootSlug) params.set("cat", rootSlug);
    if (branchPath) params.set("branch", branchPath);
    const query = params.toString();
    return query ? `?${query}` : "";
}


interface NestedCategoryListProps {
    items: ICategory[];
    parentPath: string;
    activeBranch: string;
    onToggleBranch: (path: string) => void;
    closeMenu?: () => void;
}

const NestedCategoryList = ({
                                                             items,
                                                             parentPath,
                                                             activeBranch,
                                                             onToggleBranch,
                                                             closeMenu,
                                                         }:NestedCategoryListProps) => {
    const navigate = useNavigate();
    const location = useLocation();
    const [, setSearchParams] = useSearchParams();

    const urlPath = useMemo(
        () => parseCatalogSegments(location.pathname).join("/"),
        [location.pathname]
    );

    /**
     * Відкриває сторінку категорії (гілки або кінцевого пункту).
     * Повторний клік по вже активному шляху повертає на один рівень вище.
     */
    const handleCategoryLinkClick = (
        e: React.MouseEvent,
        targetPath: string,
        hasChildren: boolean
    ): void => {
        e.preventDefault();

        const segments = targetPath.split("/").filter(Boolean);
        const rootSlug = segments[0];
        const parentSegments = segments.slice(0, -1);

        // Toggle: клік по активній категорії підіймає на батьківський рівень
        if (urlPath === targetPath) {
            const fallbackPath = parentSegments.join("/");
            const nextBranch = hasChildren
                ? getNestedBranch(parentSegments)
                : getNestedBranch(parentSegments.slice(0, -1));
            const search = buildCatalogSearch(rootSlug, nextBranch);

            setSearchParams(search);
            navigate({
                pathname: fallbackPath ? `/catalog/${fallbackPath}` : "/catalog",
                search,
            });
            return;
        }

        // Звичайний перехід: для гілки тримаємо відкритою її саму, для листа — його батьківську гілку
        const branchTargetSegments = hasChildren ? segments : parentSegments;
        const nextBranch = getNestedBranch(branchTargetSegments);
        const search = buildCatalogSearch(rootSlug, nextBranch);

        closeMenu?.();
        navigate({
            pathname: `/catalog/${targetPath}`,
            search,
        });
    };

    return (
        <ul className="space-y-2.5 text-sm">
            {items.map((item) => {
                const itemPath = `${parentPath}/${item.urlSlug}`;
                const hasChildren = Boolean(item.children?.length);

                const isExpanded =
                    isSameOrAncestorPath(activeBranch, itemPath) ||
                    isSameOrAncestorPath(urlPath, itemPath);
                const isSelected = urlPath === itemPath;

                const linkClassName = `inline-block cursor-pointer text-left text-sm font-manrope transition ${
                    isSelected || (hasChildren && isExpanded)
                        ? "font-semibold underline underline-offset-2 text-olive-dark"
                        : "text-olive-dark hover:text-olive/70"
                }`;

                return (
                    <li key={item.id} className={hasChildren ? "space-y-2" : undefined}>
                        <Link
                            to={`/catalog/${itemPath}`}
                            onClick={(e) => handleCategoryLinkClick(e, itemPath, hasChildren)}
                            className={linkClassName}
                        >
                            {item.name}
                        </Link>

                        {hasChildren && isExpanded && item.children && (
                            <div className="pt-1">
                                <NestedCategoryList
                                    items={item.children}
                                    parentPath={itemPath}
                                    activeBranch={activeBranch}
                                    onToggleBranch={onToggleBranch}
                                    closeMenu={closeMenu}
                                />
                            </div>
                        )}
                    </li>
                );
            })}
        </ul>
    );
};


interface CatalogSectionProps {
    categories: ICategory[];
    closeMenu?: () => void;
}

const CatalogSection = ({ categories, closeMenu }:CatalogSectionProps) => {
    const { t } = useTranslation("common");
    const [searchParams, setSearchParams] = useSearchParams();
    const navigate = useNavigate();
    const location = useLocation();

    // Джерело правди — поточний URL та query-параметри
    const urlSegments = useMemo(
        () => parseCatalogSegments(location.pathname),
        [location.pathname]
    );
    const urlPath = urlSegments.join("/");

    const activeBranch = searchParams.get("branch") ?? getNestedBranch(urlSegments);
    const activeSlug = searchParams.get("cat") ?? urlSegments[0] ?? "";

    const activeCategory = useMemo(
        () => (activeSlug ? categories.find((c) => c.urlSlug === activeSlug) : undefined),
        [categories, activeSlug]
    );
    const groups = activeCategory?.children ?? [];

    /** Клік по головній категорії: відкриває її сторінку або скидає вибір при повторному кліку. */
    const handleRootCategoryClick = (slug: string): void => {
        if (urlPath === slug) {
            setSearchParams({});
            closeMenu?.();
            navigate({ pathname: "/catalog", search: "" });
            return;
        }

        const search = buildCatalogSearch(slug);
        setSearchParams(search);
        closeMenu?.();
        navigate({
            pathname: `/catalog/${slug}`,
            search,
        });
    };

    /** Клік по колонці-групі (2-й рівень): відкриває групу або повертає на головну категорію. */
    const handleGroupClick = (e: React.MouseEvent, groupPath: string): void => {
        e.preventDefault();
        const rootSlug = groupPath.split("/").filter(Boolean)[0];
        const search = buildCatalogSearch(rootSlug);

        if (urlPath === groupPath) {
            setSearchParams(search);
            navigate({ pathname: rootSlug ? `/catalog/${rootSlug}` : "/catalog", search });
            return;
        }

        closeMenu?.();
        navigate({
            pathname: `/catalog/${groupPath}`,
            search,
        });
    };

    /** Згортає або розгортає вкладену гілку без втрати поточної категорії. */
    const handleToggleBranch = (targetPath: string): void => {
        const targetSegments = targetPath.split("/").filter(Boolean);
        const parentSegments = targetSegments.slice(0, -1);

        const isCurrentlyExpanded =
            isSameOrAncestorPath(activeBranch, targetPath) ||
            isSameOrAncestorPath(urlPath, targetPath);

        const nextBranch = isCurrentlyExpanded
            ? getNestedBranch(parentSegments)
            : getNestedBranch(targetSegments);

        const rootSlug = activeCategory?.urlSlug ?? targetSegments[0];
        const search = buildCatalogSearch(rootSlug, nextBranch);
        setSearchParams(search);

        // Якщо відкрита сторінка була всередині згорнутої гілки — підтягуємо URL на рівень вище
        if (isCurrentlyExpanded && urlPath && isSameOrAncestorPath(urlPath, targetPath)) {
            const fallbackPath = parentSegments.join("/");
            navigate({
                pathname: fallbackPath ? `/catalog/${fallbackPath}` : "/catalog",
                search: buildCatalogSearch(rootSlug),
            });
        }
    };

    return (
        <section>
            <div className="mx-auto max-w-6xl px-6 py-10 md:px-14 md:py-12">
                {/* Рівень 1: Головні категорії */}
                <nav
                    aria-label={t("catalog.mainCategoriesAriaLabel")}
                    className="mb-10 flex flex-wrap items-center justify-center gap-6 sm:gap-10 md:gap-14"
                >
                    {categories.map((category) => {
                        const isActive =
                            category.urlSlug === activeCategory?.urlSlug ||
                            isSameOrAncestorPath(urlPath, category.urlSlug);

                        return (
                            <button
                                key={category.id}
                                type="button"
                                onClick={() => handleRootCategoryClick(category.urlSlug)}
                                className={`cursor-pointer font-manrope text-sm transition ${
                                    isActive
                                        ? "font-semibold underline underline-offset-2 text-olive-dark"
                                        : "text-olive-dark hover:text-olive/70"
                                }`}
                            >
                                {category.name}
                            </button>
                        );
                    })}
                </nav>

                {/* Рівні 2+: Групи та вкладені категорії обраної головної категорії */}
                {activeCategory && groups.length > 0 && (
                    <div className="mx-auto flex max-w-6xl flex-wrap justify-center gap-x-4 gap-y-6">
                        {groups.map((group) => {
                            const groupPath = `${activeCategory.urlSlug}/${group.urlSlug}`;
                            const hasGroupChildren = Boolean(group.children?.length);

                            const isGroupSelected =
                                isSameOrAncestorPath(urlPath, groupPath) ||
                                isSameOrAncestorPath(activeBranch, groupPath);

                            return (
                                <div key={group.id} className="w-full text-left sm:w-56">
                                    <Link
                                        to={`/catalog/${groupPath}`}
                                        onClick={(e) => handleGroupClick(e, groupPath)}
                                        className={`block text-sm font-manrope transition ${
                                            isGroupSelected
                                                ? "font-semibold underline underline-offset-2 text-olive-dark"
                                                : "text-olive-dark hover:text-olive/70"
                                        }`}
                                    >
                                        {group.name}
                                    </Link>

                                    {hasGroupChildren && (
                                        <div className="mt-3">
                                            <NestedCategoryList
                                                items={group.children!}
                                                parentPath={groupPath}
                                                activeBranch={activeBranch}
                                                onToggleBranch={handleToggleBranch}
                                                closeMenu={closeMenu}
                                            />
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </section>
    );
};

export default CatalogSection;