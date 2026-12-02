import {NavLink} from "react-router";

interface NavItemProps {
    to: string;
    className?: string;
    children: React.ReactNode;
}

const NavItem = ({to, children, className}: NavItemProps) => {
    return (
        <>
            <NavLink
                to={to}
                className={({isActive}) =>
                    `p-1 sm:p-2 text-[11px] sm:text-sm whitespace-nowrap shrink-0 font-medium transition-colors ${className} ${
                        isActive
                            ? 'text-gray-600'
                            : 'text-gray-900 hover:text-gray-600'
                    }`
                }
            >
                {children}
            </NavLink>
        </>
    )
}

export default NavItem;