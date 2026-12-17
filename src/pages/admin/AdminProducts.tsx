import {useMemo, useState} from "react";
import {Link} from "react-router";
import { useTranslation } from "react-i18next";
import {ChevronLeft, ChevronRight, ImageOff, Pencil, Plus, RefreshCw, Search, Trash} from "lucide-react";
import {useDeleteProductMutation, useGetAdminProductsQuery} from "../../apis/admin/adminProductApi.ts";
import {useGetCategoriesQuery} from "../../apis/categoryApi.ts";
import {useGetBrandsQuery} from "../../apis/brandApi.ts";
import type {IAdminProductListItem} from "../../interfaces/IProduct/IAdminProduct.ts";
import {SearchableSelect} from "../../components/ui/SearchableSelect.tsx";
import {mapCategoryTreeToOptions} from "../../utils/categoryOptions.ts";
import {useDebouncedValue} from "../../hooks/useDebouncedValue.ts";
import {getApiErrorMessage} from "../../utils/getApiErrorMessage.ts";

const PAGE_SIZE = 20;

const priceFormatter = new Intl.NumberFormat("uk-UA", { minimumFractionDigits: 0, maximumFractionDigits: 2 });

const ProductThumb = ({url}: { url: string | null }) =>
    url ? (
        <img src={url} alt="" className="size-12 shrink-0 rounded-lg border border-sand bg-white object-contain"/>
    ) : (
        <span className="flex size-12 shrink-0 items-center justify-center rounded-lg border border-sand bg-cream-light text-olive/40">
            <ImageOff className="size-4"/>
        </span>
    );

const AdminProducts = () => {
    const { t } = useTranslation("admin");
    const [search, setSearch] = useState("");
    const [categoryId, setCategoryId] = useState<number | null>(null);
    const [brandId, setBrandId] = useState<number | null>(null);
    const [page, setPage] = useState(1);
    const [deletingId, setDeletingId] = useState<number | null>(null);
    const [actionError, setActionError] = useState<string | null>(null);
    const debouncedSearch = useDebouncedValue(search.trim(), 300);

    const { data, isLoading, isFetching, isError, refetch } = useGetAdminProductsQuery({
        search: debouncedSearch,
        categoryId,
        brandId,
        page,
        pageSize: PAGE_SIZE,
    });
    const { data: categories = [] } = useGetCategoriesQuery();
    const { data: brands = [] } = useGetBrandsQuery();
    const [deleteProduct] = useDeleteProductMutation();

    const categoryOptions = useMemo(() => mapCategoryTreeToOptions(categories), [categories]);
    const brandOptions = useMemo(() => brands.map((b) => ({ value: b.id, label: b.name })), [brands]);

    const items = data?.items ?? [];
    const totalCount = data?.totalCount ?? 0;
    const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

    const resetPage = <T,>(setter: (v: T) => void) => (value: T) => {
        setter(value);
        setPage(1);
    };

    const handleDelete = async (product: IAdminProductListItem) => {
        if (!window.confirm(t("products.list.deleteConfirm", { name: product.name }))) return;

        setActionError(null);
        try {
            setDeletingId(product.id);
            await deleteProduct(product.id).unwrap();
            if (items.length === 1 && page > 1) setPage(page - 1);
        } catch (err) {
            setActionError(getApiErrorMessage(err, t("products.list.deleteError")));
        } finally {
            setDeletingId(null);
        }
    };

    return (
        <section className="mx-auto max-w-6xl font-manrope">
            <header className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h1 className="text-3xl text-olive-dark sm:text-4xl">{t("products.list.title")}</h1>
                    <p className="mt-1 text-sm text-olive/70">{t("products.list.totalCount", { count: totalCount })}</p>
                </div>
                <div className="flex gap-2">
                    <button
                        type="button"
                        onClick={() => refetch()}
                        disabled={isFetching}
                        className="flex cursor-pointer items-center gap-2 rounded-full ring-1 ring-inset ring-sand bg-white px-4 py-2.5 text-sm text-olive-dark transition hover:bg-cream disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        <RefreshCw className={`size-4 ${isFetching ? "animate-spin" : ""}`}/>
                        {t("products.list.refresh")}
                    </button>
                    <Link
                        to="/admin/products/new"
                        className="flex items-center gap-2 rounded-full bg-olive px-4 py-2.5 text-sm text-cream-light transition hover:bg-olive-light"
                    >
                        <Plus className="size-4"/>
                        {t("products.list.addProduct")}
                    </Link>
                </div>
            </header>

            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-[2fr_1.5fr_1.2fr]">
                <div className="flex items-center gap-2 rounded-full border border-sand bg-white px-4">
                    <Search className="size-4 shrink-0 text-olive"/>
                    <input
                        type="search"
                        value={search}
                        onChange={(e) => resetPage(setSearch)(e.target.value)}
                        placeholder={t("products.list.searchPlaceholder")}
                        className="h-11 w-full bg-transparent text-sm text-olive-dark outline-none placeholder:text-olive/50"
                    />
                </div>
                <SearchableSelect
                    options={categoryOptions}
                    value={categoryId}
                    onChange={resetPage(setCategoryId)}
                    placeholder={t("products.list.allCategories")}
                    clearOptionLabel={t("products.list.allCategories")}
                    searchPlaceholder={t("products.list.searchCategoryPlaceholder")}
                />
                <SearchableSelect
                    options={brandOptions}
                    value={brandId}
                    onChange={resetPage(setBrandId)}
                    placeholder={t("products.list.allBrands")}
                    clearOptionLabel={t("products.list.allBrands")}
                    searchPlaceholder={t("products.list.searchBrandPlaceholder")}
                />
            </div>

            {actionError && <p role="alert" className="mt-3 text-sm text-danger">{actionError}</p>}

            <div className="mt-4 overflow-x-auto rounded-xl border border-sand bg-white">
                {isLoading && <p className="px-4 py-10 text-center text-sm text-olive/70">{t("products.list.loading")}</p>}

                {isError && !isLoading && (
                    <p className="px-4 py-10 text-center text-sm text-danger">
                        {t("products.loadError")}
                    </p>
                )}

                {!isLoading && !isError && items.length === 0 && (
                    <p className="px-4 py-10 text-center text-sm text-olive/70">{t("products.list.empty")}</p>
                )}

                {!isLoading && !isError && items.length > 0 && (
                    <table className={`w-full min-w-[760px] text-left text-sm transition-opacity ${isFetching ? "opacity-60" : ""}`}>
                        <thead className="bg-cream text-xs uppercase tracking-wider text-olive/70">
                        <tr>
                            <th className="px-4 py-3 font-medium">{t("products.list.columns.product")}</th>
                            <th className="px-4 py-3 font-medium">{t("products.list.columns.brand")}</th>
                            <th className="px-4 py-3 font-medium">{t("products.list.columns.category")}</th>
                            <th className="px-4 py-3 text-right font-medium">{t("products.list.columns.priceFrom")}</th>
                            <th className="px-4 py-3 text-right font-medium">{t("products.list.columns.stock")}</th>
                            <th className="px-4 py-3"/>
                        </tr>
                        </thead>
                        <tbody>
                        {items.map((p) => (
                            <tr key={p.id} className="border-t border-sand/70 text-olive-dark hover:bg-cream-light">
                                <td className="px-4 py-3">
                                    <Link to={`/admin/products/${p.id}`} className="flex items-center gap-3">
                                        <ProductThumb url={p.mainImageUrl} />
                                        <span className="min-w-0">
                                            <span className="block truncate font-medium hover:underline">{p.name}</span>
                                            <span className="block truncate text-xs text-olive/60">/{p.urlSlug}</span>
                                        </span>
                                    </Link>
                                </td>
                                <td className="px-4 py-3">{p.brandName}</td>
                                <td className="px-4 py-3">{p.categoryName}</td>
                                <td className="px-4 py-3 text-right whitespace-nowrap">
                                    {p.minPrice === null ? "—" : `${priceFormatter.format(p.minPrice)} ₴`}
                                </td>
                                <td className="px-4 py-3 text-right whitespace-nowrap">
                                    <span className={p.totalQuantity === 0 ? "text-danger" : ""}>{p.totalQuantity}</span>
                                    <span className="block text-xs text-olive/60">{t("products.list.variantsCount", { count: p.variantsCount })}</span>
                                </td>
                                <td className="px-4 py-3">
                                    <div className="flex justify-end gap-1">
                                        <Link
                                            to={`/admin/products/${p.id}`}
                                            title={t("products.edit")}
                                            aria-label={t("products.edit")}
                                            className="rounded-full p-2 text-olive transition hover:bg-cream"
                                        >
                                            <Pencil className="size-4"/>
                                        </Link>
                                        <button
                                            type="button"
                                            onClick={() => handleDelete(p)}
                                            disabled={deletingId === p.id}
                                            title={t("products.delete")}
                                            aria-label={t("products.delete")}
                                            className="cursor-pointer rounded-full p-2 text-danger transition hover:bg-danger/15 disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                            <Trash className="size-4"/>
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                )}
            </div>

            {totalPages > 1 && (
                <div className="mt-4 flex items-center justify-center gap-3 text-sm text-olive-dark">
                    <button
                        type="button"
                        onClick={() => setPage((p) => p - 1)}
                        disabled={page <= 1}
                        aria-label={t("products.pagination.prev")}
                        className="cursor-pointer rounded-full border border-sand bg-white p-2 transition hover:bg-cream disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        <ChevronLeft className="size-4"/>
                    </button>
                    <span>{t("products.pagination.pageOf", { page, totalPages })}</span>
                    <button
                        type="button"
                        onClick={() => setPage((p) => p + 1)}
                        disabled={page >= totalPages}
                        aria-label={t("products.pagination.next")}
                        className="cursor-pointer rounded-full border border-sand bg-white p-2 transition hover:bg-cream disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        <ChevronRight className="size-4"/>
                    </button>
                </div>
            )}
        </section>
    );
};

export default AdminProducts;
