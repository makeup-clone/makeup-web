import {Link, NavLink} from "react-router";
import {ArrowLeft, FolderTree} from "lucide-react";
import Logo from "../ui/Logo.tsx";

const links = [
    { to: "/admin/categories", label: "Категорії", icon: FolderTree },
];

const AdminSidebar = () => {
    return (
        <aside className="flex w-full shrink-0 flex-col bg-olive text-cream md:min-h-screen md:w-64">
            <div className="flex items-center justify-between gap-3 border-b border-cream/15 px-6 py-5">
                <div className="rounded-lg bg-cream px-3 py-1">
                    <Logo/>
                </div>
                <span className="font-bodoni text-sm italic text-olive-light">admin</span>
            </div>

            <nav className="flex flex-1 gap-1 overflow-x-auto px-3 py-4 md:flex-col">
                {links.map(({ to, label, icon: Icon }) => (
                    <NavLink
                        key={to}
                        to={to}
                        className={({ isActive }) =>
                            `flex items-center gap-3 whitespace-nowrap rounded-lg px-4 py-2.5 font-manrope text-sm transition ${
                                isActive
                                    ? "bg-cream text-olive font-semibold"
                                    : "text-cream/80 hover:bg-olive-dark hover:text-cream"
                            }`
                        }
                    >
                        <Icon className="size-4"/>
                        {label}
                    </NavLink>
                ))}
            </nav>

            <Link
                to="/"
                className="m-3 flex items-center gap-2 rounded-lg px-4 py-2.5 font-manrope text-sm text-olive-light transition hover:bg-olive-dark hover:text-cream"
            >
                <ArrowLeft className="size-4"/>
                На сайт
            </Link>
        </aside>
    );
};

export default AdminSidebar;
