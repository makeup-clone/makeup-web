import {NavLink} from "react-router";

interface NavItemProps {
    to: string;
    className?: string;
    children: React.ReactNode;
    onClick?: () => void;
    onMouseEnter?: () => void;
    onMouseLeave?: () => void;
}

const NavItem = ({
                     to,
                     children,
                     className,
                     onClick,
                     onMouseEnter,
                     onMouseLeave
}: NavItemProps) => {
    return (
        <>
            <NavLink
                to={to}
                onClick={onClick}
                onMouseEnter={onMouseEnter}
                onMouseLeave={onMouseLeave}
                className={({isActive}) =>
                    `p-1 sm:p-2 text-[11px] sm:text-sm whitespace-nowrap shrink-0 font-manrope transition-colors ${className} ${
                        isActive
                            ? 'font-semibold underline underline-offset-2'
                            : 'text-olive-dark hover:text-olive/70'
                    }`
                }
            >
                {children}
            </NavLink>
        </>
    )
}

export default NavItem;