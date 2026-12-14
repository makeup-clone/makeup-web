import {useGetCategoriesQuery} from "../apis/categoryApi.ts";
import CatalogSection from "../components/CatalogSection.tsx";

interface StatusBoxProps {
    message: string;
    variant?: "default" | "danger";
}

const StatusBox = ({ message, variant="default" }: StatusBoxProps) => {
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
    const { data: categories, isLoading, isError } = useGetCategoriesQuery();

    return (
        <>
            <div className="bg-white mb-4 font-manrope">
                {isLoading && (
                    <StatusBox message="Завантаження каталогу..."/>
                )}

                {isError && !isLoading && (
                    <StatusBox message="Не вдалося завантажити категорії. Перевірте з'єднання з сервером." variant="danger"/>
                )}

                {!isError && !isLoading && categories?.length === 0 && (
                    <StatusBox message="Категорій не знайдено."/>
                )}

                {!isLoading && !isError && (categories?.length ?? 0) > 0 && (
                    <CatalogSection categories={categories ?? []} />
                )}
            </div>
        </>
    )
}

export default Catalog;