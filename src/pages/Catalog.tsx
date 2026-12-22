import { useGetCategoriesQuery } from "../apis/categoryApi.ts";
import {Trans, useTranslation} from "react-i18next";
import {useParams} from "react-router";
import {TestCategoryComponent} from "../components/TestCategoryComponent.tsx";
import {useCatalogMenu} from "../hooks/useCatalogMenu.ts";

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
    const { openMenu } = useCatalogMenu();
    const params = useParams();
    const categoryPath = params["*"] ?? ""; // наприклад: "parfumeriya/nichevi-aromati" або ""
    const hasSelectedCategory = Boolean(categoryPath);

    const { data: categories, isLoading, isError } = useGetCategoriesQuery();

    return (
        <>
            <div className="bg-white font-manrope">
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
                    <>
                        {hasSelectedCategory ? (
                            <div className="mx-auto max-w-6xl px-6 py-8 md:px-14">
                                <TestCategoryComponent categories={categories} />
                            </div>
                        ) : (
                            <div className="mx-auto max-w-6xl px-6 py-8 md:px-14">
                                <p className="text-sm text-center text-olive-dark">
                                    <Trans
                                        i18nKey="catalog.nonSelectedCategory"
                                        t={t}
                                        components={{
                                            catalogLink: (
                                                <button
                                                    type="button"
                                                    onClick={openMenu}
                                                    className="underline font-medium cursor-pointer hover:opacity-70"
                                                />
                                            ),
                                        }}
                                    />
                                </p>
                            </div>

                        )}
                    </>
                )}
            </div>
        </>
    );
};

export default Catalog;