import type {ICategory} from "../interfaces/ICategoty/ICategory.ts";
import type {SelectOption} from "../components/ui/SearchableSelect.tsx";

// Плаский список опцій для SearchableSelect з відступом за рівнем вкладеності
export const mapCategoryTreeToOptions = (categories: ICategory[], depth = 0): SelectOption<number>[] =>
    categories.flatMap((c) => [
        { value: c.id, label: c.name, subtitle: `/${c.urlSlug}`, searchText: c.urlSlug, depth },
        ...mapCategoryTreeToOptions(c.children ?? [], depth + 1),
    ]);
