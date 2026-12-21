import heartIcon from "../assets/icon-heart-01 1.svg";
import { Button } from "../components/ui/Button.tsx";
import { Link } from "react-router";
import { useTranslation } from "react-i18next";

interface FavoritesProps {
    isAuthenticated: boolean;
    openLogin: () => void;
}

const Favorites = ({
                    isAuthenticated,
                    openLogin,
                }:FavoritesProps) => {
    const { t } = useTranslation(["common", "auth"]);
    return (
        <section className="bg-white mb-4 font-manrope">
            <div className="flex flex-col items-center justify-center min-h-[40vh] sm:min-h-[70vh] p-8">
                {/*Заголовок*/}
                <h1 className="text-3xl sm:text-5xl mb-6 sm:mb-12 font-bodoni text-olive">
                    {t("common:favorites.title")}
                </h1>

                {/*Основний контент*/}
                {isAuthenticated ?
                    <div className="flex flex-col items-center justify-center">
                        {/* Іконка обраного */}
                        <div>
                            <img src={heartIcon} draggable={false} className="size-14 sm:size-24 select-none" alt={t("common:favorites.title")}/>
                        </div>

                        {/*Опис*/}
                        <div>
                            <p className="text-sm sm:text-base mt-2 mb-3 sm:mb-5 leading-none">
                                {t("common:favorites.emptyDescription")}
                            </p>
                        </div>

                        {/*Кнопка повернення*/}
                        <div>
                            <Button className="text-xs sm:text-base py-2.5 px-12 sm:px-22">
                                <Link to="/">
                                    {t("common:favorites.backToShop")}
                                </Link>
                            </Button>
                        </div>
                    </div>
                    :
                    <div className="flex flex-col items-center justify-center">
                        {/*Опис розбитий на два рядки*/}
                        <div className="text-center text-sm sm:text-base mt-2 mb-3 sm:mb-5 leading-none">
                            <p>
                                {t("auth:promptTitle")}
                            </p>
                            <p>
                                {t("auth:promptDescription")}
                            </p>
                        </div>

                        {/*Кнопка відкриття авторизації*/}
                        <div>
                            <Button className="text-xs sm:text-base py-2.5 px-12 sm:px-22"
                                    onClick={() => openLogin()}
                            >
                                {t("auth:loginOrRegister")}
                            </Button>
                        </div>
                    </div>
                }
            </div>
        </section>
    )
}

export default Favorites;