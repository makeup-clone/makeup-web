import NavItem from "./ui/NavItem.tsx";
import { useTranslation } from "react-i18next";
import {useCatalogMenu} from "../hooks/useCatalogMenu.ts";

const navItems = [
    { to: '/', label: "nav.home" },
    { to: '/catalog', label: "nav.catalog", isCatalog: true },
    { to: '/about-us', label: "nav.aboutUs", className: 'text-nowrap' },
    { to: '/contacts', label: "nav.contacts" },
];

const NavLinks = () => {
    const { t } = useTranslation("common");
    const { closeMenu, toggleMenu, isOpen } = useCatalogMenu();

    const handleItemClick = (): void => {
        closeMenu();
    };

    return (
        <nav className="flex items-center justify-center gap-1 w-full max-w-full overflow-x-auto scrollbar-none">
            {navItems.map((item) => {
                if (item.isCatalog) {
                    return (
                        <button
                            key={item.to}
                            type="button"
                            data-catalog-trigger="true"
                            aria-expanded={isOpen}
                            onClick={(e) => {
                                e.preventDefault();
                                toggleMenu();
                            }}
                            className={
                                `cursor-pointer p-1 sm:p-2 text-[11px] sm:text-sm whitespace-nowrap shrink-0 font-manrope transition-colors ${
                                    isOpen
                                        ? 'font-semibold underline underline-offset-2'
                                        : 'text-olive-dark hover:text-olive/70'
                                }`
                            }
                        >
                            {t(item.label)}
                        </button>
                    );
                }

                return (
                    <NavItem
                        key={item.to}
                        to={item.to}
                        className={item.className}
                        onClick={handleItemClick}
                    >
                        {t(item.label)}
                    </NavItem>
                );
            })}
        </nav>
    );
};

export default NavLinks;