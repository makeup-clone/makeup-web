import NavItem from "./ui/NavItem.tsx";

const navItems = [
    { to: '/', label: 'Головна' },
    { to: '/catalog', label: 'Каталог' },
    { to: '/about-us', label: 'Про нас', className: 'text-nowrap' },
    { to: '/contacts', label: 'Контакти' },
];

const NavLinks = () => {
    return (
        <>
            <nav className="flex items-center justify-center gap-1 w-full max-w-full overflow-x-auto scrollbar-none">
                {navItems.map((item) => (
                    <NavItem key={item.to} to={item.to} className={item.className}>
                        {item.label}
                    </NavItem>
                ))}
            </nav>
        </>
    )
}

export default NavLinks;