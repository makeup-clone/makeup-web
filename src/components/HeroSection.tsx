import heroSerum from "../assets/hero-serum.webp";
import heroPerfume from "../assets/hero-perfume.webp";
import heroBodycare from "../assets/hero-bodycare.webp";
import heroModel from "../assets/hero-model.webp";
import {ArrowLeft} from "lucide-react";
import {Button} from "./ui/Button.tsx";
import {useNavigate} from "react-router";

interface PreviewItem {
    id: string;
    src: string;
    alt: string;
    to: string;
}

const PREVIEW_ITEMS: PreviewItem[] = [
    {
        id: "skincare",
        src: heroSerum,
        alt: "Засоби для догляду за шкірою",
        to: "/catalog?category=skincare",
    },
    {
        id: "perfume",
        src: heroPerfume,
        alt: "Парфумерія",
        to: "/catalog?category=perfume",
    },
    {
        id: "bodycare",
        src: heroBodycare,
        alt: "Засоби для тіла",
        to: "/catalog?category=body",
    },
];

export const HeroSection = () => {
    const navigate = useNavigate();
    return (
        // <section className="relative overflow-hidden bg-[#EFE6DA] py-10 sm:py-14 lg:py-16">
        //     <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        //         <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-8">
        //             {/* Ліва колонка: заголовок, опис, CTA та 3 міні-картки */}
        //             {/*<div className="relative z-10 lg:col-span-7">*/}
        //             {/*    <h1 className="font-serif text-4xl leading-[1.05] tracking-tight text-olive sm:text-6xl xl:text-7xl">*/}
        //             {/*        <span className="block">Краса бути</span>*/}
        //             {/*        <span className="mt-1 block pl-12 sm:pl-24 md:pl-36 lg:pl-44">*/}
        //             {/*            Собою*/}
        //             {/*        </span>*/}
        //             {/*    </h1>*/}
        //
        //             {/*    <p className="mt-6 max-w-md text-sm leading-relaxed text-gray-700 sm:mt-8 sm:text-base">*/}
        //             {/*        Догляд, макіяж та парфуми від світових брендів — без фільтрів і*/}
        //             {/*        зайвого. Підберемо засоби саме під ваш тип шкіри і доставимо вже*/}
        //             {/*        завтра.*/}
        //             {/*    </p>*/}
        //
        //             {/*    <div className="mt-6">*/}
        //             {/*        <Link*/}
        //             {/*            to="/catalog"*/}
        //             {/*            className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-olive px-6 text-sm font-medium text-white transition hover:bg-olive-light"*/}
        //             {/*        >*/}
        //             {/*            <span>Перейти до каталогу</span>*/}
        //             {/*            <span aria-hidden="true">*/}
        //             {/*                <ArrowLeft size={14} className="rotate-180"/>*/}
        //             {/*            </span>*/}
        //             {/*        </Link>*/}
        //             {/*    </div>*/}
        //
        //             {/*    /!* Нижній ряд із 3 прев'ю *!/*/}
        //             {/*    <div className="mt-10 grid max-w-md grid-cols-3 gap-4 sm:mt-14 sm:gap-5">*/}
        //             {/*        {PREVIEW_ITEMS.map((item) => (*/}
        //             {/*            <Link*/}
        //             {/*                key={item.id}*/}
        //             {/*                to={item.to}*/}
        //             {/*                className="group relative aspect-square overflow-hidden rounded-2xl bg-white/60 shadow-xs transition hover:-translate-y-0.5"*/}
        //             {/*            >*/}
        //             {/*                <img*/}
        //             {/*                    src={item.src}*/}
        //             {/*                    alt={item.alt}*/}
        //             {/*                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"*/}
        //             {/*                />*/}
        //             {/*            </Link>*/}
        //             {/*        ))}*/}
        //             {/*    </div>*/}
        //             {/*</div>*/}
        //
        //             {/* Права колонка: портрет із декоративною рамкою та оливковим блоком */}
        //             <div className="absolute min-h-fit">
        //                 {/* Тонка декоративна рамка зверху зліва */}
        //                 <div
        //                     aria-hidden="true"
        //                     className="pointer-events-none absolute -top-5 -left-4 h-[88%] w-[82%] rounded-3xl border border-olive/40 sm:-top-7 sm:-left-7"
        //                 />
        //
        //                 {/* Суцільний оливковий блок знизу справа */}
        //                 <div
        //                     aria-hidden="true"
        //                     className="pointer-events-none absolute -right-4 -bottom-5 h-[42%] w-[65%] rounded-2xl bg-olive sm:-right-8 sm:-bottom-8"
        //                 />
        //
        //                 {/* Головне фото */}
        //                 <div className="relative z-10 aspect-4/5 w-full overflow-hidden rounded-3xl bg-stone-200 shadow-sm">
        //                     <img
        //                         src={heroModel}
        //                         alt="Модель із природним макіяжем та доглянутою шкірою"
        //                         className="h-full w-full object-cover object-top"
        //                     />
        //                 </div>
        //             </div>
        //         </div>
        //     </div>
        // </section>

        <section className="mt-6 sm:mt-12 lg:mt-18 relative min-h-121 w-full sm:min-h-149 lg:min-h-179">
            {/* Контейнер, який центрується на великих екранах і задає "край" контенту */}
            <div className="relative mx-auto h-full min-h-121 w-full max-w-6xl sm:min-h-149 lg:min-h-179">

                {/*Заголовок*/}
                <div className="relative z-10 lg:max-w-[58%]">
                    <h1 className="font-bodoni text-olive leading-none">
                        <span className="block text-[clamp(1.5rem,5.5vw,5rem)] sm:text-[clamp(2rem,5.5vw,5rem)] lg:text-[clamp(3.75rem,7vw,6rem)]">
                            Краса бути
                        </span>
                        <span
                            className="block ms-[clamp(4rem,14vw,14rem)] text-[clamp(3.5rem,10vw,13rem)] sm:ms-[clamp(4rem,14vw,14rem)] sm:text-[clamp(4rem,11vw,13rem)] lg:ms-[clamp(12rem,18vw,16rem)] lg:text-[clamp(5rem,13vw,11rem)]">
                            Собою
                        </span>
                    </h1>
                </div>

                {/*Опис*/}
                <div className="relative z-10 font-bodoni">
                    <p className="mt-6 sm:mt-10 max-w-[42%] text-sm sm:text-base lg:max-w-97 lg:text-lg leading-relaxed text-olive-dark">
                        Догляд, макіяж та парфуми від світових брендів — без фільтрів і
                        зайвого. Підберемо засоби саме під ваш тип шкіри і доставимо вже
                        завтра.
                    </p>
                </div>

                {/*Перехід до каталогу*/}
                <div className="relative z-10">
                    <Button
                        onClick={() => navigate("/catalog")}
                        className="mt-4 sm:px-5 h-9 sm:h-10 sm:mt-6">
                        <div className="flex font-manrope text-sm items-center gap-1.5">
                            <span className="text-xs sm:text-sm">Перейти до каталогу</span>
                            <span><ArrowLeft size="14" className="rotate-180"/></span>
                        </div>
                    </Button>
                </div>

                {/*Фонове зображення*/}
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute right-4 -bottom-1 z-0 h-110 w-72 sm:right-8 sm:bottom-0 sm:h-135 sm:w-90 lg:right-12 lg:h-165 lg:w-107.5"
                >
                    {/* Тонка декоративна рамка зверху зліва */}
                    <div className="absolute -top-12 -left-12 h-[62%] w-[78%] rounded-2xl border-2 border-olive sm:-top-14 sm:-left-12" />

                    {/* Суцільний оливковий блок знизу справа в межах контейнера */}
                    <div className="absolute -right-8 bottom-1 h-[62%] w-[78%] rounded-tr-2xl bg-olive sm:bottom-0 sm:-right-16 lg:-right-20" />

                    {/* Головне фото */}
                    <div className="relative z-10 overflow-hidden rounded-2xl bg-transparent shadow-sm">
                        <img
                            src={heroModel}
                            alt="hero-model"
                            className="h-full w-full object-contain object-center"
                        />
                    </div>
                </div>
            </div>
        </section>
    );
};