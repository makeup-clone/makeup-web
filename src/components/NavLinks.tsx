import NavItem from "./ui/NavItem.tsx";
import { useTranslation } from "react-i18next";

const navItems = [
    { to: '/', label: "nav.home" },
    { to: '/catalog', label: "nav.catalog" },
    { to: '/about-us', label: "nav.aboutUs", className: 'text-nowrap' },
    { to: '/contacts', label: "nav.contacts" },
];

const NavLinks = () => {
    const { t } = useTranslation("common");

    return (
        <>
            <nav className="flex items-center justify-center gap-1 w-full max-w-full overflow-x-auto scrollbar-none">
                {navItems.map((item) => (
                    <NavItem key={item.to} to={item.to} className={item.className}>
                        {t(item.label)}
                    </NavItem>
                ))}
            </nav>
        </>
    )
}

export default NavLinks;