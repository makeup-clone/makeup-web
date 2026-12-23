import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import type { ICategory } from "../interfaces/ICategoty/ICategory.ts";
import {Minus, Plus} from "lucide-react";

const HOVER_PREVIEW_DELAY_MS = 220;
const STORAGE_EXPANDED_KEY = "catalog_manual_expanded_v1";
const STORAGE_COLLAPSED_KEY = "catalog_collapsed_by_user_v1";

function loadPathSet(storageKey: string): Set<string> {
    try {
        const raw = window.sessionStorage.getItem(storageKey);
        if (!raw) return new Set();
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? new Set(parsed.filter((v): v is string => typeof v === "string")) : new Set();
    } catch {
        return new Set();
    }
}

function savePathSet(storageKey: string, value: Set<string>): void {
    try {
        window.sessionStorage.setItem(storageKey, JSON.stringify(Array.from(value)));
    } catch (error) {
        if (import.meta.env.DEV) {
            console.warn("Не вдалося зберегти стан гілки каталогу:", error);
        }
    }
}

function parseCatalogSegments(pathname: string): string[] {
    if (!pathname.startsWith("/catalog/")) return [];
    return pathname
        .replace(/^\/catalog\//, "")
        .split("/")
        .map((part) => decodeURIComponent(part).trim())
        .filter(Boolean);
}

/** Повертає всі префіксні шляхи гілок з URL, щоб розкрити їх по шляху за замовчуванням. */
function getAncestorBranchPaths(segments: string[]): string[] {
    if (segments.length <= 2) return [];
    const branches: string[] = [];
    // Починаємо з 3-го сегмента (індекс 2), бо сегменти [0]/[1] — це головна категорія та група (2-й рівень)
    for (let i = 2; i < segments.length; i++) {
        branches.push(segments.slice(0, i + 1).join("/"));
    }
    return branches;
}

interface NestedCategoryListProps {
    items: ICategory[];
    parentPath: string;
    manualExpanded: Set<string>;
    collapsedByUser: Set<string>;
    pathBranches: Set<string>;
    activeKey: string | null;
    onToggleExpand: (path: string, isCurrentlyExpanded: boolean) => void;
    onSelectCategory: (path: string) => void;
}

const NestedCategoryList = ({
                                items,
                                parentPath,
                                manualExpanded,
                                collapsedByUser,
                                pathBranches,
                                activeKey,
                                onToggleExpand,
                                onSelectCategory,
                            }: NestedCategoryListProps) => {
    return (
        <ul className="space-y-2 text-sm">
            {items.map((item) => {
                const itemPath = `${parentPath}/${item.urlSlug}`;
                const hasChildren = Boolean(item.children?.length);

                const isExpanded =
                    hasChildren &&
                    !collapsedByUser.has(itemPath) &&
                    (manualExpanded.has(itemPath) || pathBranches.has(itemPath));

                const isActive = activeKey === itemPath;

                const linkClassName = `inline-block cursor-pointer text-left text-sm font-manrope transition ${
                    isActive
                        ? "font-semibold underline underline-offset-2 text-olive-dark"
                        : "hover:font-semibold hover:underline hover:underline-offset-2 text-olive-dark transition-all"
                }`;

                return (
                    <li key={item.id} className="space-y-1.5">
                        <div className="flex items-center gap-2">
                            {hasChildren && (
                                <button
                                    type="button"
                                    aria-label={
                                        isExpanded ? "Collapse subcategories" : "Expand subcategories"
                                    }
                                    aria-expanded={isExpanded}
                                    onClick={(e) => {
                                        e.preventDefault();
                                        e.stopPropagation();
                                        onToggleExpand(itemPath, isExpanded);
                                    }}
                                    className="relative flex size-6 shrink-0 cursor-pointer items-center justify-center text-xs rounded-full font-medium text-olive-dark transition hover:bg-olive-dark/10"
                                >
                                    <Plus size={20}
                                          className={`size-4 transition-all duration-200 ease-out ${
                                              isExpanded
                                                  ? "scale-75 rotate-12 opacity-0"
                                                  : "scale-100 rotate-0 opacity-100"
                                          }`}
                                    />
                                    <Minus size={20}
                                           className={`absolute size-4 transition-all duration-200 ease-out ${
                                               isExpanded
                                                   ? "scale-100 rotate-0 opacity-100"
                                                   : "scale-75 -rotate-12 opacity-0"
                                           }`}
                                    />


                                </button>
                            )}

                            <Link
                                to={`/catalog/${itemPath}`}
                                onClick={(e) => {
                                    e.preventDefault();
                                    onSelectCategory(itemPath);
                                }}
                                className={linkClassName}
                            >
                                {item.name}
                            </Link>
                        </div>

                        {hasChildren && isExpanded && item.children && (
                            <div className="subcategory-reveal pl-3 pt-1">
                                <NestedCategoryList
                                    items={item.children}
                                    parentPath={itemPath}
                                    manualExpanded={manualExpanded}
                                    collapsedByUser={collapsedByUser}
                                    pathBranches={pathBranches}
                                    activeKey={activeKey}
                                    onToggleExpand={onToggleExpand}
                                    onSelectCategory={onSelectCategory}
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

const CatalogSection = ({ categories, closeMenu }: CatalogSectionProps) => {
    const { t } = useTranslation("common");
    const navigate = useNavigate();
    const location = useLocation();
    const hoverTimerRef = useRef<number | null>(null);

    const urlSegments = useMemo(
        () => parseCatalogSegments(location.pathname),
        [location.pathname]
    );
    const urlPath = urlSegments.length > 0 ? urlSegments.join("/") : null;

    const urlRootSlug =
        urlSegments[0] && categories.some((c) => c.urlSlug === urlSegments[0])
            ? urlSegments[0]
            : "";

    const pathBranches = useMemo(
        () => new Set(getAncestorBranchPaths(urlSegments)),
        [urlSegments]
    );

    const [selectedRootSlug, setSelectedRootSlug] = useState<string>("");
    const [manualExpanded, setManualExpanded] = useState<Set<string>>(() => loadPathSet(STORAGE_EXPANDED_KEY));
    const [collapsedByUser, setCollapsedByUser] = useState<Set<string>>(() => loadPathSet(STORAGE_COLLAPSED_KEY));
    const [selectedKey, setSelectedKey] = useState<string | null>(null);
    const [syncedUrlPath, setSyncedUrlPath] = useState<string | null>(urlPath);

    const clearHoverTimer = (): void => {
        if (hoverTimerRef.current !== null) {
            window.clearTimeout(hoverTimerRef.current);
            hoverTimerRef.current = null;
        }
    };

    useEffect(() => {
        savePathSet(STORAGE_EXPANDED_KEY, manualExpanded);
    }, [manualExpanded]);

    useEffect(() => {
        savePathSet(STORAGE_COLLAPSED_KEY, collapsedByUser);
    }, [collapsedByUser]);

    useEffect(() => {
        return () => clearHoverTimer();
    }, []);

    // Якщо шлях у браузері змінився — підтягуємо активну категорію та розкриття з нового шляху
    if (urlPath !== syncedUrlPath) {
        setSyncedUrlPath(urlPath);
        setSelectedRootSlug("");
        setSelectedKey(urlPath);
    }

    const activeKey = selectedKey ?? urlPath;
    const activeRootSlug = selectedRootSlug || urlRootSlug || "";

    const activeCategory = useMemo(
        () => categories.find((c) => c.urlSlug === activeRootSlug),
        [categories, activeRootSlug]
    );
    const groups = activeCategory?.children ?? [];

    const handleRootHover = (slug: string): void => {
        clearHoverTimer();
        hoverTimerRef.current = window.setTimeout(() => {
            setSelectedRootSlug(slug);
        }, HOVER_PREVIEW_DELAY_MS);
    };

    const handleRootClick = (slug: string): void => {
        clearHoverTimer();
        setSelectedRootSlug("");
        setSelectedKey(slug);
        closeMenu?.();
        navigate(`/catalog/${slug}`);
    };

    const handleToggleExpand = (targetPath: string, isCurrentlyExpanded: boolean): void => {
        if (isCurrentlyExpanded) {
            setManualExpanded((prev) => {
                const next = new Set(prev);
                next.delete(targetPath);
                return next;
            });
            setCollapsedByUser((prev) => {
                const next = new Set(prev);
                next.add(targetPath);
                return next;
            });
        } else {
            setCollapsedByUser((prev) => {
                const next = new Set(prev);
                next.delete(targetPath);
                return next;
            });
            setManualExpanded((prev) => {
                const next = new Set(prev);
                next.add(targetPath);
                return next;
            });
        }
    };

    const handleSelectCategory = (targetPath: string): void => {
        clearHoverTimer();
        setSelectedRootSlug("");
        setSelectedKey(targetPath);
        closeMenu?.();
        navigate(`/catalog/${targetPath}`);
    };

    return (
        <section onMouseLeave={clearHoverTimer}>
            <div className="mx-auto max-w-6xl px-6 py-10 md:px-14 md:py-12">
                {/* Рівень 1: Головні категорії */}
                <nav
                    aria-label={t("catalog.mainCategoriesAriaLabel")}
                    className="mb-15 flex flex-wrap items-center justify-center gap-6 sm:gap-10 md:gap-14"
                >
                    {categories.map((category) => {
                        const isActive = activeKey === category.urlSlug;

                        return (
                            <button
                                key={category.id}
                                type="button"
                                onMouseEnter={() => handleRootHover(category.urlSlug)}
                                onMouseLeave={clearHoverTimer}
                                onClick={() => handleRootClick(category.urlSlug)}
                                className={`cursor-pointer font-manrope text-sm transition ${
                                    isActive
                                        ? "font-semibold underline underline-offset-2 text-olive-dark"
                                        : "hover:font-semibold hover:underline hover:underline-offset-2 text-olive-dark transition-all"
                                }`}
                            >
                                {category.name}
                            </button>
                        );
                    })}
                </nav>

                {/* Рівень 2 (групи): без плюсів, підкатегорії одразу видимі; глибші рівні — через "+" зліва */}
                {activeCategory && groups.length > 0 && (
                    <div className="mx-auto flex max-w-6xl flex-wrap justify-center gap-x-4 gap-y-4">
                        {groups.map((group) => {
                            const groupPath = `${activeCategory.urlSlug}/${group.urlSlug}`;
                            const hasGroupChildren = Boolean(group.children?.length);
                            const isGroupActive = activeKey === groupPath;

                            return (
                                <div key={group.id} className="text-left w-62 sm:w-56">
                                    <Link
                                        to={`/catalog/${groupPath}`}
                                        onClick={(e) => {
                                            e.preventDefault();
                                            handleSelectCategory(groupPath);
                                        }}
                                        className={`subcategory-reveal block text-sm font-manrope transition ${
                                            isGroupActive
                                                ? "font-semibold underline underline-offset-2 text-olive-dark"
                                                : "hover:font-semibold hover:underline hover:underline-offset-2 text-olive-dark transition-all"
                                        }`}
                                    >
                                        {group.name}
                                    </Link>

                                    {hasGroupChildren && group.children && (
                                        <div className="subcategory-reveal mt-4">
                                            <NestedCategoryList
                                                items={group.children}
                                                parentPath={groupPath}
                                                manualExpanded={manualExpanded}
                                                collapsedByUser={collapsedByUser}
                                                pathBranches={pathBranches}
                                                activeKey={activeKey}
                                                onToggleExpand={handleToggleExpand}
                                                onSelectCategory={handleSelectCategory}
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