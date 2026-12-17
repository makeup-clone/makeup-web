import { useAuthModal } from "../hooks/useAuthModal.ts";
import { useTranslation } from "react-i18next";

const Contacts = () => {
    const { t } = useTranslation();
    const { openLogin, openRegister } = useAuthModal();

    return (
        <>
            <h1 className="text-center py-5 text-xl">{t("contacts.title")}</h1>
            <div className="flex gap-2">
                <button
                    type="button"
                    onClick={() => openLogin()}
                    className="rounded-lg border px-3 py-1.5 text-sm"
                >
                    {t("contacts.login")}
                </button>
                <button
                    type="button"
                    onClick={() => openRegister()}
                    className="rounded-lg bg-neutral-900 px-3 py-1.5 text-sm text-white"
                >
                    {t("contacts.register")}
                </button>
            </div>
        </>
    )
}

export default Contacts;