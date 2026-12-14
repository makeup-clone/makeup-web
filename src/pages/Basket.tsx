import shoppingIcon from "../assets/shopping.svg";
import {Button} from "../components/ui/Button.tsx";
import {Link} from "react-router";

interface BasketProps {
    isAuthenticated: boolean;
    openLogin: () => void;
}

const Basket = ({
    isAuthenticated,
    openLogin,
                }:BasketProps) => {
    return (
        <section className="bg-white mb-4 font-manrope">
            <div className="flex flex-col items-center justify-center min-h-[40vh] sm:min-h-[70vh]">
                {/*Заголовок*/}
                <h1 className="text-5xl font-bodoni text-olive mb-12">
                    Кошик
                </h1>

                {/*Основний контент*/}
                {isAuthenticated ?
                    <div className="flex flex-col items-center justify-center">
                        {/*Іконка кошика*/}
                        <div>
                            <img src={shoppingIcon} draggable={false} className="size-14 sm:size-24" alt="shopping"/>
                        </div>

                        {/*Опис*/}
                        <div>
                            <p className="mt-2 mb-5 leading-none">
                                У кошику немає товарів
                            </p>
                        </div>

                        {/*Кнопка повернення*/}
                        <div>
                            <Button className="py-2.5 px-22">
                                <Link to="/">
                                    Повернутися до магазину
                                </Link>
                            </Button>
                        </div>
                    </div>
                    :
                    <div className="flex flex-col items-center justify-center">
                        {/*Опис розбитий на два рядки*/}
                        <div className="mt-2 mb-5 text-center">
                            <p>
                                Увійдіть в акаунт UNTOUCHED
                            </p>
                            <p>
                                Щоб додавати товари в обране, кошик, робити замовлення
                            </p>
                        </div>

                        {/*Кнопка відкриття авторизації*/}
                        <div>
                            <Button className="py-2.5 px-22"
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

export default Basket;