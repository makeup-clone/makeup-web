import { useState } from "react";
import Logo from "./ui/Logo.tsx";
import SearchBar from "./ui/SearchBar.tsx";
import NavLinks from "./NavLinks.tsx";
import UserActions from "./UserActions.tsx";
import {SnowCaps} from "./SnowCap.tsx";
import {Garland} from "./Garland.tsx";
import { useTranslation } from "react-i18next";
import CatalogMenuModal from "./modal/CatalogMenuModal.tsx";

const Header = () => {
    const { t } = useTranslation("common");
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    return (
        <header className="relative px-4 sm:px-8 mb-3">
            <SnowCaps position="hang-top"/>
            <Garland className="px-4 sm:px-8"/>
            <CatalogMenuModal/>
            <div className="border-b border-olive-dark py-4">
                {/* Основний рядок */}
                <div className="flex items-center justify-between gap-4">
                    {/* Ліва частина: бургер на мобільному + логотип */}
                    <div className="flex items-center gap-1 shrink-0">
                        <button
                            type="button"
                            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
                            aria-label={t("header.openMenu")}
                            title={isMobileMenuOpen ? t("header.closeMenu") : t("header.openMenu")}
                            aria-expanded={isMobileMenuOpen}
                            className="inline-flex w-8 h-8 sm:w-10 sm:h-10 cursor-pointer items-center justify-center rounded-md text-olive-dark transition hover:bg-black/5 lg:hidden"
                        >
                            {isMobileMenuOpen ? (
                                <svg
                                    className="w-5 h-5 sm:w-6 sm:h-6 "
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                    strokeWidth={1.75}
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="M6 18L18 6M6 6l12 12"
                                    />
                                </svg>
                            ) : (
                                <svg
                                    className="w-5 h-5 sm:w-6 sm:h-6"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                    strokeWidth={1.75}
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="M4 6h16M4 12h16M4 18h16"
                                    />
                                </svg>
                            )}
                        </button>

                        <Logo />
                    </div>

                    {/* Пошук (на десктопі в центрі в один рядок) */}
                    <div className="hidden flex-1 md:max-w-65 px-2 lg:flex lg:justify-center">
                        <SearchBar />
                    </div>

                    {/* Навігація (тільки на великих екранах) */}
                    <div className="hidden lg:flex lg:items-center">
                        <NavLinks />
                    </div>

                    {/* Дії користувача (профіль, обране, кошик) + переклад*/}
                    <div className="flex shrink-0 items-center justify-end gap-3">
                        <UserActions />
                    </div>
                </div>

                {/* Пошук для мобільних і планшетів (< lg) */}
                <div className="my-3 lg:hidden">
                    <SearchBar />
                </div>

                {/* Випадаюча мобільна навігація */}
                {isMobileMenuOpen && (
                    <nav
                        className="mt-3 lg:hidden"
                    >
                        <NavLinks />
                    </nav>
                )}
            </div>
        </header>
    );
};

export default Header;