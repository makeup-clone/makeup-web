import { useMemo } from "react";
import { Link, useParams } from "react-router";
import type { ICategory } from "../interfaces/ICategoty/ICategory.ts";

interface TestCategoryComponentProps {
    categories?: ICategory[];
}

/**
 * Розбиває wildcard-шлях на кшталт "accessories/accessories-sub/organizer"
 * на масив сегментів ["accessories", "accessories-sub", "organizer"]
 * і знаходить відповідний ланцюжок категорій у дереві.
 */
function resolveCategoryChain(
    categories: ICategory[],
    slugs: string[]
): ICategory[] {
    const chain: ICategory[] = [];
    let currentLevel = categories;

    for (const slug of slugs) {
        const found = currentLevel.find((item) => item.urlSlug === slug);
        if (!found) {
            break;
        }
        chain.push(found);
        currentLevel = found.children ?? [];
    }

    return chain;
}

export const TestCategoryComponent = ({ categories = [] }: TestCategoryComponentProps) => {
    const params = useParams();

    const slugs = useMemo(() => {
        const wildcard = params["*"] ?? "";
        return wildcard
            .split("/")
            .map((part) => decodeURIComponent(part).trim())
            .filter(Boolean);
    }, [params]);

    const chain = useMemo(
        () => resolveCategoryChain(categories, slugs),
        [categories, slugs]
    );

    const currentCategory = chain[chain.length - 1];
    const title = currentCategory?.name ?? slugs[slugs.length - 1] ?? "Категорія";

    return (
        <section className="bg-white">
            <div className="mx-auto max-w-6xl px-6 py-10 md:px-14 md:py-14">
                {/* Хлібні крихти / шлях по категоріях */}
                <nav
                    aria-label="Шлях категорії"
                    className="mb-8 flex flex-wrap items-center justify-center gap-2 text-xs text-neutral-500"
                >
                    <Link to="/catalog" className="transition hover:text-neutral-800">
                        Каталог
                    </Link>

                    {slugs.map((slug, index) => {
                        const isLast = index === slugs.length - 1;
                        const partialPath = slugs.slice(0, index + 1).join("/");
                        const label = chain[index]?.name ?? slug;

                        return (
                            <span key={partialPath} className="inline-flex items-center gap-2">
                                <span>/</span>
                                {isLast ? (
                                    <span className="text-neutral-800">{label}</span>
                                ) : (
                                    <Link
                                        to={`/catalog/${partialPath}`}
                                        className="transition hover:text-neutral-800"
                                    >
                                        {label}
                                    </Link>
                                )}
                            </span>
                        );
                    })}
                </nav>

                {/* Заголовок відкритої категорії */}
                <header className="mb-10 text-center">
                    <h1 className="font-manrope text-xl font-normal text-neutral-900">
                        {title}
                        <span className="ms-2 text-olive-dark/70">id:{currentCategory.id}</span>
                    </h1>
                    <p className="mt-2 text-sm text-neutral-500">
                        Сторінка категорії у розробці — тут з&apos;являться товари цього розділу.
                    </p>
                </header>

                {/* Навігація назад до вибору категорій */}
                <div className="mt-10 text-center">
                    <Link
                        to="/catalog"
                        className="inline-block border-b border-neutral-400 pb-0.5 text-sm text-neutral-700 transition hover:border-neutral-800 hover:text-neutral-900"
                    >
                        Очистити каталог
                    </Link>
                </div>
            </div>
        </section>
    );
};