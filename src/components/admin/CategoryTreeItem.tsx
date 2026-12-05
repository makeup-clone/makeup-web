import {useState} from "react";
import {ChevronRight, Folder, FolderOpen, Trash2} from "lucide-react";
import type {ICategory} from "../../interfaces/ICategory.ts";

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
                    onClick={() => setIsOpen((prev) => !prev)}
                    disabled={!hasChildren}
                    aria-label={expanded ? "Згорнути" : "Розгорнути"}
                    className="flex size-6 shrink-0 cursor-pointer items-center justify-center rounded text-olive transition hover:bg-sand disabled:invisible"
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

                {hasChildren && (
                    <span className="hidden rounded-full bg-cream px-2.5 py-0.5 font-manrope text-xs text-olive sm:inline">
                        {category.children?.length} підкат.
                    </span>
                )}

                {onDelete && (
                    <button
                        type="button"
                        onClick={() => onDelete(category)}
                        disabled={isDeleting}
                        aria-label={`Видалити категорію ${category.name}`}
                        title="Видалити"
                        className="group-hover:opacity-100 opacity-0 size-9 shrink-0 cursor-pointer flex items-center justify-center rounded-full text-olive transition hover:bg-sand hover:text-olive-dark disabled:cursor-not-allowed disabled:opacity-70"
                    >
                        <Trash2 className="size-4"/>
                    </button>
                )}

                <span className="w-16 shrink-0 text-right font-manrope text-xs text-olive/70">
                    #{category.priority}
                </span>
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