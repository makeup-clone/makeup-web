import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Search, X } from "lucide-react";

export interface SelectOption<TValue extends string | number = string | number> {
    value: TValue;
    label: string;
    subtitle?: string;
    searchText?: string; // додаткові слова для пошуку (наприклад, slug, артикул, email)
    depth?: number;     // рівень вкладеності для ієрархічних списків
    disabled?: boolean;
}

interface SearchableSelectProps<TValue extends string | number = string | number> {
    options: SelectOption<TValue>[];
    value: TValue | null;
    onChange: (value: TValue | null) => void;
    placeholder?: string;
    searchPlaceholder?: string;
    emptyText?: string;
    clearOptionLabel?: string; // якщо задано — показує пункт скидання в null у списку
    allowClear?: boolean;      // кнопка "X" біля поля для швидкого очищення
    searchable?: boolean;
    disabled?: boolean;

    // Пропси для кастомізації стилів окремих елементів
    className?: string;
    triggerWrapperClassName?: string;
    dropDownButtonClassName?: string;
    selectedValueClassName?: string;
    placeholderClassName?: string;
    dropDownButtonArrowClassName?: string;
    allowCleanButtonClassName?: string;
    allowCleanIconClassName?: string;
    dropdownClassName?: string;
    searchWrapperClassName?: string;
    searchIconClassName?: string;
    searchInputClassName?: string;
    listClassName?: string;
    clearOptionClassName?: string;
    optionClassName?: string;
    selectedOptionClassName?: string;
    emptyTextClassName?: string;
}

const cn = (...classes: (string | undefined | false)[]) =>
    classes.filter(Boolean).join(" ");

export const SearchableSelect = <TValue extends string | number = string | number>({
                                                                                       options,
                                                                                       value,
                                                                                       onChange,
                                                                                       placeholder = "Оберіть варіант",
                                                                                       searchPlaceholder = "Пошук...",
                                                                                       emptyText = "Нічого не знайдено",
                                                                                       clearOptionLabel,
                                                                                       allowClear = true,
                                                                                       searchable = true,
                                                                                       disabled = false,
                                                                                       className = "",
                                                                                       triggerWrapperClassName = "",
                                                                                       dropDownButtonClassName = "",
                                                                                       selectedValueClassName = "",
                                                                                       placeholderClassName = "",
                                                                                       dropDownButtonArrowClassName = "",
                                                                                       allowCleanButtonClassName = "",
                                                                                       allowCleanIconClassName = "",
                                                                                       dropdownClassName = "",
                                                                                       searchWrapperClassName = "",
                                                                                       searchIconClassName = "",
                                                                                       searchInputClassName = "",
                                                                                       listClassName = "",
                                                                                       clearOptionClassName = "",
                                                                                       optionClassName = "",
                                                                                       selectedOptionClassName = "",
                                                                                       emptyTextClassName = "",
                                                                                   }: SearchableSelectProps<TValue>) => {
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState("");
    const rootRef = useRef<HTMLDivElement | null>(null);

    const selectedOption = useMemo(
        () => options.find((opt) => opt.value === value) ?? null,
        [options, value]
    );

    const filteredOptions = useMemo(() => {
        const q = query.trim().toLowerCase();
        if (!q || !searchable) return options;

        return options.filter((opt) => {
            const haystack = [opt.label, opt.subtitle, opt.searchText]
                .filter(Boolean)
                .join(" ")
                .toLowerCase();
            return haystack.includes(q);
        });
    }, [options, query, searchable]);

    useEffect(() => {
        if (!open) return;

        const handleOutsideClick = (e: MouseEvent) => {
            if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
                setOpen(false);
                setQuery("");
            }
        };

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                setOpen(false);
                setQuery("");
            }
        };

        document.addEventListener("mousedown", handleOutsideClick);
        document.addEventListener("keydown", handleKeyDown);
        return () => {
            document.removeEventListener("mousedown", handleOutsideClick);
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, [open]);

    const handlePick = (nextValue: TValue | null) => {
        onChange(nextValue);
        setOpen(false);
        setQuery("");
    };

    const toggleOpen = () => {
        if (disabled) return;
        setOpen((prev) => {
            const next = !prev;
            if (!next) setQuery("");
            return next;
        });
    };

    return (
        <div ref={rootRef} className={cn("relative font-manrope", className)}>
            <div className={cn("flex items-center gap-1", triggerWrapperClassName)}>
                <button
                    type="button"
                    disabled={disabled}
                    onClick={toggleOpen}
                    className={cn(
                        "flex w-full cursor-pointer items-center justify-between gap-2 rounded-full border border-sand bg-white px-4 py-2.5 text-left text-sm text-olive-dark outline-none transition hover:border-olive-light focus:border-olive disabled:cursor-not-allowed disabled:opacity-50",
                        dropDownButtonClassName
                    )}
                >
                    <span
                        className={cn(
                            "truncate",
                            selectedOption
                                ? cn("text-olive-dark", selectedValueClassName)
                                : cn("text-olive/60", placeholderClassName)
                        )}
                    >
                        {selectedOption ? selectedOption.label : placeholder}
                    </span>
                    <ChevronDown
                        className={cn(
                            "size-4 shrink-0 text-olive/70 transition-transform",
                            open && "rotate-180",
                            dropDownButtonArrowClassName
                        )}
                    />
                </button>

                {allowClear && value !== null && !disabled && (
                    <button
                        type="button"
                        onClick={() => handlePick(null)}
                        title="Очистити вибір"
                        aria-label="Очистити вибір"
                        className={cn(
                            "flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-sand bg-white text-olive/70 transition hover:bg-cream hover:text-olive-dark",
                            allowCleanButtonClassName
                        )}
                    >
                        <X className={cn("size-4", allowCleanIconClassName)} />
                    </button>
                )}
            </div>

            {open && !disabled && (
                <div
                    className={cn(
                        "absolute left-0 right-0 z-30 mt-2 overflow-hidden rounded-2xl border border-sand bg-white shadow-lg",
                        dropdownClassName
                    )}
                >
                    {searchable && (
                        <div
                            className={cn(
                                "flex items-center gap-2 border-b border-sand/70 bg-cream-light px-3 py-2",
                                searchWrapperClassName
                            )}
                        >
                            <Search className={cn("size-3.5 text-olive/70", searchIconClassName)} />
                            <input
                                type="text"
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                placeholder={searchPlaceholder}
                                autoFocus
                                className={cn(
                                    "w-full bg-transparent text-xs text-olive-dark outline-none placeholder:text-olive/50",
                                    searchInputClassName
                                )}
                            />
                        </div>
                    )}

                    <ul className={cn("max-h-60 overflow-y-auto py-1", listClassName)}>
                        {clearOptionLabel && (
                            <li>
                                <button
                                    type="button"
                                    onClick={() => handlePick(null)}
                                    className={cn(
                                        "flex w-full cursor-pointer items-center justify-between px-4 py-2 text-left text-xs transition hover:bg-cream",
                                        value === null ? "bg-cream/70 font-semibold text-olive-dark" : "text-olive",
                                        clearOptionClassName
                                    )}
                                >
                                    <span>{clearOptionLabel}</span>
                                    {value === null && <Check className="size-3.5 text-olive-dark" />}
                                </button>
                            </li>
                        )}

                        {filteredOptions.map((opt) => {
                            const depth = opt.depth ?? 0;
                            const isSelected = value === opt.value;

                            return (
                                <li key={String(opt.value)}>
                                    <button
                                        type="button"
                                        disabled={opt.disabled}
                                        onClick={() => handlePick(opt.value)}
                                        style={{ paddingLeft: `${16 + depth * 14}px` }}
                                        className={cn(
                                            "flex w-full cursor-pointer items-center justify-between gap-2 py-2 pr-4 text-left text-xs transition hover:bg-cream disabled:cursor-not-allowed disabled:opacity-40",
                                            isSelected ? cn("bg-cream/70 font-semibold text-olive-dark", selectedOptionClassName) : "text-olive-dark",
                                            optionClassName
                                        )}
                                    >
                                        <span className="min-w-0 flex-1 truncate">
                                            {depth > 0 && <span className="mr-1.5 text-olive/45">↳</span>}
                                            <span>{opt.label}</span>
                                            {opt.subtitle && (
                                                <span className="ml-1.5 text-olive/55">({opt.subtitle})</span>
                                            )}
                                        </span>
                                        {isSelected && <Check className="size-3.5 shrink-0 text-olive-dark" />}
                                    </button>
                                </li>
                            );
                        })}

                        {filteredOptions.length === 0 && (
                            <li
                                className={cn(
                                    "px-4 py-4 text-center text-xs text-olive/60",
                                    emptyTextClassName
                                )}
                            >
                                {emptyText}
                            </li>
                        )}
                    </ul>
                </div>
            )}
        </div>
    );
};