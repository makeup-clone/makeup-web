import {Link, NavLink} from "react-router";
import {ArrowLeft, FolderTree, Package} from "lucide-react";
import { useTranslation } from "react-i18next";
import {useMemo} from "react";

const AdminSidebar = () => {
    const { t } = useTranslation("admin");
    const links = useMemo(
        () => [
            { to: "/admin/categories", label: t("sidebar.categories"), icon: FolderTree },
            { to: "/admin/products", label: t("sidebar.products"), icon: Package },
        ],
        [t],
    );

    return (
        <aside className="flex w-full pt-1 shrink-0 flex-col md:sticky md:top-0 md:h-dvh md:w-64 md:self-start">
            <nav className="flex flex-1 gap-2 overflow-x-auto p-3 py-4 sm:gap-1 sm:pl-1 md:flex-col md:overflow-y-auto">
                {links.map(({ to, label, icon: Icon }) => (
                    <NavLink
                        key={to}
                        to={to}
                        className={({ isActive }) =>
                            `group text-olive flex items-center gap-3 whitespace-nowrap rounded-full md:rounded-l-none px-4 py-2.5 font-manrope text-sm transition ${
                                isActive
                                    ? "bg-cream"
                                    : "bg-cream-light hover:bg-olive-light hover:text-cream-light"
                            }`
                        }
                    >
                        {({ isActive }) => (
                            <>
                                <Icon className="size-4 shrink-0" />
                                <span>{label}</span>
                                <span
                                    className={`ms-auto flex size-5 shrink-0 items-center justify-center rounded-full transition ${
                                        isActive
                                            ? "bg-olive-light"
                                            : "bg-olive group-hover:bg-cream"
                                    }`}
                                >
                                    <span
                                        className={`size-2.5 rounded-full transition ${
                                            isActive
                                                ? "bg-cream-light group-hover:bg-olive"
                                                : "bg-cream group-hover:bg-olive"
                                        }`}
                                    />
                                </span>
                            </>
                        )}

                    </NavLink>
                ))}
            </nav>

            <Link
                to="/"
                className="md:sticky md:bottom-3 my-3 me-3 flex items-center gap-2 rounded-r-full px-4 py-2.5 font-manrope text-sm text-cream-light transition bg-olive hover:bg-olive-light"
            >
                <ArrowLeft className="size-4"/>
                {t("sidebar.backToSite")}
            </Link>
        </aside>
    );
};

export default AdminSidebar;
