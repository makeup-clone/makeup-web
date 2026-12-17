import {type RefObject, useEffect, useRef} from "react";
import { useTranslation } from "react-i18next";
import { Link, useNavigate } from "react-router";
import { useLogoutMutation } from "../../apis/authApi.ts";
import {useProfileMenu} from "../../hooks/useProfileMenu.ts";
import {useAuth} from "../../hooks/useAuth.ts";

interface ProfileMenuProps {
    profilePath?: string;
    ref?: RefObject<HTMLDivElement | null> | null;
}

interface MenuItemProps {
    to: string;
    onClick?: () => void;
    className?: string;
    label: string;
}

const MenuItem = ({
    to,
    onClick,
    className,
    label,
                  }:MenuItemProps) => {
    return (
        <Link
            to={to}
            role="menuitem"
            onClick={onClick}
            className={`block px-4 py-3.5 border-b border-sand transition-colors duration-200 hover:bg-olive-light hover:text-cream-light ${className}`}
        >
            {label}
        </Link>
    )
}

export const ProfileMenu = ({ profilePath = "/profile", ref }: ProfileMenuProps) => {
    const { t } = useTranslation("common");
    const { t: tAdmin } = useTranslation("admin");

    const { isOpen, closeMenu } = useProfileMenu();
    const { isAdmin } = useAuth();
    const menuRef = useRef<HTMLDivElement | null>(null);
    const navigate = useNavigate();

    const [logout, { isLoading: isLoggingOut }] = useLogoutMutation();

    useEffect(() => {
        if (!isOpen) return;

        const handleMouseDown = (e: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
                if (ref?.current && !ref.current.contains(e.target as Node))
                    closeMenu();
            }
        };

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                closeMenu();
            }
        };

        window.addEventListener("mousedown", handleMouseDown);
        window.addEventListener("keydown", handleKeyDown);

        return () => {
            window.removeEventListener("mousedown", handleMouseDown);
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [isOpen, closeMenu, ref]);

    if (!isOpen) {
        return null;
    }

    const handleLogout = async () => {
        try {
            await logout().unwrap();
        } catch (err) {
            console.error("LOGOUT ERROR:", err);
        } finally {
            closeMenu();
            navigate("/", { replace: true });
        }
    };

    return (
        <div
            ref={menuRef}
            role="menu"
            className="font-manrope absolute right-0 top-full z-40 mt-2 w-52 rounded-xl overflow-hidden border border-sand bg-cream-light text-sm text-olive-dark shadow-md"
        >
            {/*<Link*/}
            {/*    to={profilePath}*/}
            {/*    role="menuitem"*/}
            {/*    onClick={closeMenu}*/}
            {/*    className="block px-4 py-3.5 border-b border-sand transition-colors duration-200 rounded-t-xl hover:bg-olive-light hover:text-cream-light"*/}
            {/*>*/}
            {/*    {t("profileMenu.profile")}*/}
            {/*</Link>*/}

            <MenuItem
                to={profilePath}
                onClick={closeMenu}
                label={t("profileMenu.profile")}
            />

            {isAdmin && (
                // <Link
                //     to="/admin"
                //     role="menuitem"
                //     onClick={closeMenu}
                //     className="block px-4 py-3.5 border-b border-sand transition-colors duration-200 hover:bg-cream"
                // >
                //     {tAdmin("menu.adminPanel")}
                // </Link>
                <MenuItem
                    to="/admin"
                    onClick={closeMenu}
                    label={tAdmin("menu.adminPanel")}
                />
            )}

            <button
                type="button"
                role="menuitem"
                onClick={handleLogout}
                disabled={isLoggingOut}
                className="flex w-full cursor-pointer items-center rounded-b-xl justify-between px-4 py-3.5 text-left text-danger transition-colors duration-200 hover:bg-danger/20 disabled:cursor-not-allowed disabled:opacity-60"
            >
                <span>{isLoggingOut ? t("profileMenu.loggingOut") : t("profileMenu.logout")}</span>
            </button>
        </div>
    );
};