import { useGetCategoriesQuery } from "../apis/categoryApi.ts";
import CatalogSection from "../components/CatalogSection.tsx";
import { useTranslation } from "react-i18next";

interface StatusBoxProps {
    message: string;
    variant?: "default" | "danger";
}

const StatusBox = ({ message, variant = "default" }: StatusBoxProps) => {
    return (
        <p
            className={`px-4 py-10 text-center text-sm ${
                variant === "danger" ? "text-danger" : "text-olive-dark"
            }`}
        >
            {message}
        </p>
    )
}

const Catalog = () => {
    const { t } = useTranslation();
    const { data: categories, isLoading, isError } = useGetCategoriesQuery();

    return (
        <>
            <div className="bg-white mb-4 font-manrope">
                {isLoading && (
                    <StatusBox message={t("catalog.loading")} />
                )}

                {isError && !isLoading && (
                    <StatusBox message={t("catalog.loadError")} variant="danger" />
                )}

                {!isError && !isLoading && categories?.length === 0 && (
                    <StatusBox message={t("catalog.empty")} />
                )}

                {!isLoading && !isError && (categories?.length ?? 0) > 0 && (
                    <CatalogSection categories={categories ?? []} />
                )}
            </div>
        </>
    );
};

export default Catalog;