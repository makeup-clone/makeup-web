import { useTranslation } from "react-i18next";

const SearchBar = () => {
    const { t } = useTranslation("common");

    return (
        <>
            <div className="w-full">
                <input
                    type="text"
                    placeholder={t("ui.searchBar.placeholder")}
                    className="w-full min-w-24 px-5 py-1 text-sm bg-transparent border border-olive-dark rounded-full focus:outline-none focus:ring-2  focus:text-olive-light focus:border-transparent transition-all"
                />
            </div>
        </>
    )
}

export default SearchBar;