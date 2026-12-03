import {Link, NavLink} from "react-router";
import {ArrowLeft, FolderTree} from "lucide-react";

const links = [
    { to: "/admin/categories", label: "Категорії", icon: FolderTree },
    { to: "/admin/products", label: "Продукти", icon: FolderTree },
    { to: "/admin/products", label: "Продукти", icon: FolderTree },
    { to: "/admin/products", label: "Продукти", icon: FolderTree },
];

const AdminSidebar = () => {
    return (
        <aside className="flex w-full shrink-0 flex-col md:min-h-screen md:w-64">
            <nav className="flex flex-1 gap-2 sm:gap-1 overflow-x-auto p-3 sm:pl-1 py-4 md:flex-col">
                {links.map(({ to, label, icon: Icon }) => (
                    <NavLink
                        key={to}
                        to={to}
                        className={({ isActive }) =>
                            `group text-olive  flex items-center gap-3 whitespace-nowrap rounded-full sm:rounded-l-none s px-4 py-2.5 font-manrope text-sm transition ${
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
                className="my-3 me-3 flex items-center gap-2 rounded-r-full px-4 py-2.5 font-manrope text-sm text-cream-light  transition bg-olive hover:bg-olive-light"
            >
                <ArrowLeft className="size-4"/>
                На сайт
            </Link>
        </aside>
    );
};

export default AdminSidebar;
