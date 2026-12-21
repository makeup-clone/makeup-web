import {createContext} from "react";

interface CatalogMenuContextValue {
    isOpen: boolean;
    openMenu: () => void;
    closeMenu: () => void;
    toggleMenu: () => void;
}

export const CatalogMenuContext = createContext<CatalogMenuContextValue | null>(null);