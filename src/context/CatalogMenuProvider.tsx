import {type ReactNode, useCallback, useState} from "react";
import {CatalogMenuContext} from "./CatalogMenuContext.ts";

export const CatalogMenuProvider = ({ children }: { children: ReactNode }) => {
    const [isOpen, setIsOpen] = useState(false);

    const openMenu = useCallback(() => setIsOpen(true), []);
    const closeMenu = useCallback(() => setIsOpen(false), []);
    const toggleMenu = useCallback(() => setIsOpen((prev) => !prev), []);

    return (
        <CatalogMenuContext.Provider
            value={{ isOpen, openMenu, closeMenu, toggleMenu }}
        >
            {children}
        </CatalogMenuContext.Provider>
    );
};