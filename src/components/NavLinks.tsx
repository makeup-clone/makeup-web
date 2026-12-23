import NavItem from "./ui/NavItem.tsx";
import { useTranslation } from "react-i18next";
import {useCatalogMenu} from "../hooks/useCatalogMenu.ts";
import {ChevronUp} from "lucide-react";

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
                                `relative flex items-center gap-1 cursor-pointer p-1 sm:p-2 text-[11px] sm:text-sm whitespace-nowrap shrink-0 font-manrope transition-colors`
                            }
                        >
                            <span>{t(item.label)}</span>
                            <span className="relative inline-flex items-center justify-center">
                                <ChevronUp className={`size-3.5 stroke-2 transition ${!isOpen && "rotate-180"}`} />
                            </span>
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