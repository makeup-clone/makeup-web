import UserActionBtn from "./ui/UserActionBtn.tsx";
import {useAuthModal} from "../hooks/useAuthModal.ts";
import {useAuth} from "../hooks/useAuth.ts";
import {useProfileMenu} from "../hooks/useProfileMenu.ts";
import {ProfileMenuModal} from "./modal/ProfileMenuModal.tsx";
import {useRef} from "react";
import profileIcon from "../assets/icon-profile-01 1.svg";
import heartIcon from "../assets/icon-heart-01 1.svg";
import shoppingIcon from "../assets/icon-shopping-01 1.svg";
import {useNavigate} from "react-router";
import { useTranslation } from "react-i18next";
import LanguageSwitcher from "./LanguageSwitcher.tsx";

const ACTION_BTN_STYLE = "w-7 h-7 sm:w-9 sm:h-9 shrink-0 text-olive";

const UserActions = () => {
    const { t } = useTranslation("common");
    const { openLogin } = useAuthModal();
    const { isAuthenticated } = useAuth();
    const { toggleMenu } = useProfileMenu();
    const navigate = useNavigate();
    const btnContainer = useRef<HTMLDivElement | null>(null);

    const btns = [
        {
            key: '1',
            title: isAuthenticated ? t("userActions.profileMenu") : t("userActions.signIn"),
            label:
                <div>
                    <img src={profileIcon} draggable={false} className={`${ACTION_BTN_STYLE}`} alt="profile3"/>
                </div>,
            onClick: () => {
                if (isAuthenticated)
                    toggleMenu();
                else
                    openLogin();
            },
        },
        {
            key: '2',
            title: t("userActions.favorites"),
            label:
                <div>
                    <img src={heartIcon} draggable={false} className={`${ACTION_BTN_STYLE}`} alt="heart3"/>
                </div>,
            onClick: () => {navigate("/favorites")}
        },
        {
            key: '3',
            title: t("userActions.cart"),
            label:
                <div>
                    <img src={shoppingIcon} draggable={false} className={`${ACTION_BTN_STYLE}`} alt="shopping3"/>
                </div>,
            onClick: () => {navigate("/basket")},
        },
    ]

    return (
        <>
            <div className={"flex justify-end items-center space-x-1 sm:space-x-4 w-full relative"}>
                {btns.map((btn) => (
                    btn.key === "1" ? (
                        <div ref={btnContainer} key={btn.key} className="relative flex items-center">
                            <UserActionBtn onClick={btn.onClick} title={btn.title}>
                                {btn.label}
                            </UserActionBtn>
                            <ProfileMenuModal ref={btnContainer}/>
                        </div>
                    ) : (
                        <UserActionBtn key={btn.key} onClick={btn.onClick} title={btn.title}>
                            {btn.label}
                        </UserActionBtn>
                    )
                ))}
                <LanguageSwitcher />
            </div>
        </>
    )
}

export default UserActions;