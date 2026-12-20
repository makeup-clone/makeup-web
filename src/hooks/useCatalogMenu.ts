import {useContext} from "react";
import {CatalogMenuContext} from "../context/CatalogMenuContext.ts";

export const useCatalogMenu = () => {
    const ctx = useContext(CatalogMenuContext);
    if (!ctx) {
        throw new Error("useCatalogMenu must be used within a CatalogMenuProvider");
    }
    return ctx;
};