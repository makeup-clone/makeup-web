import { useState } from "react";
import Logo from "./ui/Logo.tsx";
import SearchBar from "./ui/SearchBar.tsx";
import NavLinks from "./NavLinks.tsx";
import UserActions from "./UserActions.tsx";

const Header = () => {
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    return (
        <header className="px-4 sm:px-8">
            <div className="border-b-2 border-gray-800 py-3">
                {/* Основний рядок */}
                <div className="flex items-center justify-between gap-4">
                    {/* Ліва частина: бургер на мобільному + логотип */}
                    <div className="flex items-center gap-3 shrink-0">
                        <button
                            type="button"
                            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
                            aria-label="Відкрити меню"
                            aria-expanded={isMobileMenuOpen}
                            className="inline-flex h-10 w-10 items-center justify-center rounded-md text-gray-800 transition hover:bg-black/5 lg:hidden"
                        >
                            {isMobileMenuOpen ? (
                                <svg
                                    className="h-6 w-6"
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
                                    className="h-6 w-6"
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
                    <div className="hidden flex-1 md:max-w-md px-2 lg:flex lg:justify-center">
                        <SearchBar />
                    </div>

                    {/* Навігація (тільки на великих екранах) */}
                    <div className="hidden lg:flex lg:items-center">
                        <NavLinks />
                    </div>

                    {/* Дії користувача (профіль, обране, кошик) */}
                    <div className="flex shrink-0 items-center justify-end">
                        <UserActions />
                    </div>
                </div>

                {/* Пошук для мобільних і планшетів (< lg) */}
                <div className="mt-3 lg:hidden">
                    <SearchBar />
                </div>

                {/* Випадаюча мобільна навігація */}
                {isMobileMenuOpen && (
                    <nav
                        onClick={() => setIsMobileMenuOpen(false)}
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