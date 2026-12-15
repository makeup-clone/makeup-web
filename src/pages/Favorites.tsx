import heartIcon from "../assets/heart.svg";
import {Button} from "../components/ui/Button.tsx";
import {Link} from "react-router";

interface FavoritesProps {
    isAuthenticated: boolean;
    openLogin: () => void;
}

const Favorites = ({
                    isAuthenticated,
                    openLogin,
                }:FavoritesProps) => {
    return (
        <section className="bg-white mb-4 font-manrope">
            <div className="flex flex-col items-center justify-center min-h-[40vh] sm:min-h-[70vh] px-8">
                {/*Заголовок*/}
                <h1 className="text-3xl sm:text-5xl mb-6 sm:mb-12 font-bodoni text-olive">
                    Обране
                </h1>

                {/*Основний контент*/}
                {isAuthenticated ?
                    <div className="flex flex-col items-center justify-center">
                        {/*Іконка кошика*/}
                        <div>
                            <img src={heartIcon} draggable={false} className="size-14 sm:size-24 select-none" alt="shopping"/>
                        </div>

                        {/*Опис*/}
                        <div>
                            <p className="text-sm sm:text-base mt-2 mb-3 sm:mb-5 leading-none">
                                Немає обраних товарів
                            </p>
                        </div>

                        {/*Кнопка повернення*/}
                        <div>
                            <Button className="text-xs sm:text-base py-2.5 px-12 sm:px-22">
                                <Link to="/">
                                    Повернутися до магазину
                                </Link>
                            </Button>
                        </div>
                    </div>
                    :
                    <div className="flex flex-col items-center justify-center">
                        {/*Опис розбитий на два рядки*/}
                        <div className="text-center text-sm sm:text-base mt-2 mb-3 sm:mb-5 leading-none">
                            <p>
                                Увійдіть в акаунт UNTOUCHED
                            </p>
                            <p>
                                Щоб додавати товари в обране, кошик, робити замовлення
                            </p>
                        </div>

                        {/*Кнопка відкриття авторизації*/}
                        <div>
                            <Button className="text-xs sm:text-base py-2.5 px-12 sm:px-22"
                                    onClick={() => openLogin()}
                            >
                                Увійти або зареєструватися
                            </Button>
                        </div>
                    </div>
                }
            </div>
        </section>
    )
}

export default Favorites;