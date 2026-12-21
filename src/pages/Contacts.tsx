import { useAuthModal } from "../hooks/useAuthModal.ts";
import { useTranslation } from "react-i18next";
import {Button} from "../components/ui/Button.tsx";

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

            <div className="gap-3 p-10 space-y-2">
                <div className="flex gap-2 p-2">
                    <Button variant="primary" className="py-2.5 text-sm">
                        Primary
                    </Button>
                    <Button variant="secondary" className="py-2.5 text-sm">
                        Secondary
                    </Button>
                    <Button variant="soft" className="py-2.5 text-sm">
                        soft
                    </Button>
                </div>

                <div className="bg-white p-2">
                    Ефект при наведені
                    <div className="flex gap-2 mt-3">
                        <div>
                            <Button variant="primary" className="py-2.5 text-sm bg-olive-light">
                                Primary
                            </Button>
                        </div>

                        <div>
                            <button className="py-2.5 text-sm px-4 rounded-full border border-sand text-olive bg-cream">
                                Secondary
                            </button>
                        </div>

                        <div>
                            <button className="py-2.5 text-sm px-4 rounded-full text-olive bg-cream">
                                soft
                            </button>
                        </div>
                    </div>
                </div>

            </div>
        </>
    )
}

export default Contacts;