import {useState} from "react";
import { useTranslation } from "react-i18next";
import {ChevronRight, Folder, FolderOpen, Trash2} from "lucide-react";
import type {ICategory} from "../../interfaces/ICategoty/ICategory.ts";

interface CategoryTreeItemProps {
    category: ICategory;
    level?: number;
    forceOpen?: boolean;
    onDelete?: (category: ICategory) => void;
    deletingId?: number | bigint | null;
    setSelectedCategory?: (category: ICategory) => void;
}

const CategoryTreeItem = ({
                              category,
                              level = 0,
                              forceOpen = false,
                              onDelete,
                              deletingId = null,
                              setSelectedCategory,
                          }: CategoryTreeItemProps) => {
    const { t } = useTranslation("admin");
    const [isOpen, setIsOpen] = useState(false);
    const hasChildren = (category.children?.length ?? 0) > 0;
    const expanded = hasChildren && (isOpen || forceOpen);
    const isDeleting = deletingId !== null && deletingId === category.id;

    const handleSelect = () => {
        setSelectedCategory?.(category);
    };

    return (
        <li>
            <div onClick={setSelectedCategory ? handleSelect : undefined}
                 className="cursor-pointer group flex items-center gap-3 border-b border-sand/60 px-4 py-3 transition hover:bg-cream-light">
                <button
                    type="button"
                    onClick={(e) => {
                        e.stopPropagation();
                        setIsOpen((prev) => !prev)
                    }}
                    disabled={!hasChildren}
                    aria-label={expanded ? t("treeItem.collapse") : t("treeItem.expand")}
                    title={expanded ? t("treeItem.collapse") : t("treeItem.expand")}
                    className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-olive transition hover:bg-sand disabled:invisible"
                >
                    <ChevronRight className={`size-4 transition-transform ${expanded ? "rotate-90" : ""}`}/>
                </button>

                {expanded
                    ? <FolderOpen className="size-4 shrink-0 text-olive-light"/>
                    : <Folder className="size-4 shrink-0 text-olive-light"/>}

                <div className="min-w-0 flex-1">
                    <p className="truncate font-manrope text-sm font-semibold text-olive-dark">{category.name}</p>
                    <p className="truncate font-manrope text-xs text-olive/60">/{category.urlSlug}</p>
                </div>

                <div className="flex shrink-0 items-center gap-2 sm:gap-5">
                    {hasChildren && (
                        <span className="hidden rounded-full bg-cream px-2.5 py-0.5 sm:me-5 font-manrope text-xs text-olive sm:inline">
                            {t("treeItem.subcategoriesCount", { count: category.children?.length })}
                    </span>
                    )}

                    {onDelete && (
                        <button
                            type="button"
                            onClick={(e) => {
                                e.stopPropagation();
                                onDelete(category)
                            }}
                            disabled={isDeleting}
                            aria-label={t("treeItem.deleteAria", { name: category.name })}
                            title={t("treeItem.deleteTitle")}
                            className={`flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-olive transition hover:bg-sand hover:text-olive-dark disabled:cursor-not-allowed ${
                                isDeleting ? "opacity-100" : "opacity-0 group-hover:opacity-100 focus:opacity-100"
                            }`}
                        >
                            <Trash2 className="size-4"/>
                        </button>
                    )}

                    <span className="shrink-0 text-right font-manrope text-xs text-olive/70">
                    #{category.priority}
                </span>
                </div>

            </div>

            {expanded && (
                <ul className="ml-7 border-l border-sand">
                    {category.children?.map((child) => (
                        <CategoryTreeItem
                            key={child.id}
                            category={child}
                            level={level + 1}
                            forceOpen={forceOpen}
                            onDelete={onDelete}
                            deletingId={deletingId}
                            setSelectedCategory={setSelectedCategory}
                        />
                    ))}
                </ul>
            )}
        </li>
    );
};

export default CategoryTreeItem;