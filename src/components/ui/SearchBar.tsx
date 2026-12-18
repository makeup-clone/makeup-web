import { useTranslation } from "react-i18next";
import {Search} from "lucide-react";

const SearchBar = () => {
    const { t } = useTranslation("common");

    return (
        <>
            <div className="group relative w-full flex items-center justify-center">
                <Search
                    size="11"
                    className="absolute left-3 text-olive group-focus-within:text-olive-light transition-colors duration-200 pointer-events-none"
                />
                <input
                    type="text"
                    placeholder={t("ui.searchBar.placeholder")}
                    className="w-full font-manrope min-w-24 pl-7.5 px-5 py-1 text-xs bg-cream-light border border-sand rounded-full focus:outline-none focus:ring-1 focus:text-olive-light focus:border-transparent transition-all duration-200"
                />
            </div>
        </>
    )
}

export default SearchBar;