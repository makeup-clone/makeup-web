import NavItem from "./ui/NavItem.tsx";
import { useTranslation } from "react-i18next";
import {useCatalogMenu} from "../hooks/useCatalogMenu.ts";
import {useEffect, useRef} from "react";

const navItems = [
    { to: '/', label: "nav.home" },
    { to: '/catalog', label: "nav.catalog", isCatalog: true },
    { to: '/about-us', label: "nav.aboutUs", className: 'text-nowrap' },
    { to: '/contacts', label: "nav.contacts" },
];

const HOVER_OPEN_DELAY_MS = 350;

const NavLinks = () => {
    const { t } = useTranslation("common");
    const { closeMenu, openMenu } = useCatalogMenu();
    const hoverTimerRef = useRef<number | null>(null);

    const clearHoverTimer = (): void => {
        if (hoverTimerRef.current !== null) {
            window.clearTimeout(hoverTimerRef.current);
            hoverTimerRef.current = null;
        }
    };

    const handleCatalogMouseEnter = (): void => {
        clearHoverTimer();
        hoverTimerRef.current = window.setTimeout(() => {
            openMenu();
        }, HOVER_OPEN_DELAY_MS);
    };

    const handleItemClick = (): void => {
        clearHoverTimer();
        closeMenu();
    };

    useEffect(() => {
        return () => clearHoverTimer();
    }, []);

    return (
        <nav className="flex items-center justify-center gap-1 w-full max-w-full overflow-x-auto scrollbar-none">
            {navItems.map((item) => {
                return (
                    <NavItem
                        key={item.to}
                        to={item.to}
                        className={item.className}
                        onClick={handleItemClick}
                        onMouseEnter={item.isCatalog ? handleCatalogMouseEnter : undefined}
                        onMouseLeave={item.isCatalog ? clearHoverTimer : undefined}
                    >
                        {t(item.label)}
                    </NavItem>
                );
            })}
        </nav>
    );
};

export default NavLinks;