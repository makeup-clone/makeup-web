import { useTranslation } from "react-i18next";
import heroSerum from "../assets/hero-serum.webp";
import heroPerfume from "../assets/hero-perfume.webp";
import heroBodycare from "../assets/hero-bodycare.webp";
import heroModel from "../assets/hero-model.webp";
import {ArrowLeft} from "lucide-react";
import {Button} from "./ui/Button.tsx";
import {Link, useNavigate} from "react-router";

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
        alt: "hero.previews.skincare",
        to: "/catalog?category=skincare",
    },
    {
        id: "perfume",
        src: heroPerfume,
        alt: "hero.previews.perfume",
        to: "/catalog?category=perfume",
    },
    {
        id: "bodycare",
        src: heroBodycare,
        alt: "hero.previews.bodycare",
        to: "/catalog?category=body",
    },
];

export const HeroSection = () => {
    const { t, i18n } = useTranslation("common");
    const isEn = i18n.resolvedLanguage?.startsWith("en");

    const navigate = useNavigate();
    return (
        <section className="mt-6 sm:mt-12 lg:mt-18 relative min-h-121 w-full sm:min-h-149 lg:min-h-179">
            {/* Контейнер, який центрується на великих екранах і задає "край" контенту */}
            <div className="relative mx-auto h-full min-h-121 w-full max-w-6xl sm:min-h-149 lg:min-h-179">

                {/*Заголовок*/}
                <div className="relative z-10 lg:max-w-[58%]">
                    <h1 className="font-bodoni text-olive leading-none">
                        <span
                            className={`block ${
                                isEn
                                    ? "text-[clamp(1.5rem,5.5vw,3.5rem)] sm:text-[clamp(2rem,5.5vw,3.5em)] lg:text-[clamp(3.75rem,7vw,4.5rem)]"
                                    : "text-[clamp(1.5rem,5.5vw,5rem)] sm:text-[clamp(2rem,5.5vw,5rem)] lg:text-[clamp(3.75rem,7vw,6rem)]"
                            }`}>
                                    {t("hero.titleLine1")}
                                </span>
                        <span
                            className={"block ms-[clamp(4rem,14vw,14rem)] text-[clamp(3.5rem,10vw,13rem)] sm:ms-[clamp(4rem,14vw,14rem)] sm:text-[clamp(4rem,11vw,13rem)] lg:ms-[clamp(12rem,18vw,16rem)] lg:text-[clamp(5rem,13vw,11rem)]"}>
                                    {t("hero.titleLine2")}
                                </span>
                    </h1>
                </div>

                {/*Опис*/}
                <div className="relative z-10 font-bodoni">
                    <p className="mt-6 sm:mt-10 max-w-[42%] text-sm sm:text-base lg:max-w-97 lg:text-lg leading-relaxed text-olive-dark">
                        {t("hero.description")}
                    </p>
                </div>

                {/*Перехід до каталогу*/}
                <div className="relative z-10">
                    <Button
                        onClick={() => navigate("/catalog")}
                        className="mt-4 sm:px-5 h-9 sm:h-10 sm:mt-6">
                        <div className="flex font-manrope text-sm items-center gap-1.5">
                            <span className="text-xs sm:text-sm">{t("hero.catalogCta")}</span>
                            <span><ArrowLeft size="14" className="rotate-180"/></span>
                        </div>
                    </Button>
                </div>

                {/*Навігаційні іконки*/}
                <div className="absolute bottom-8.5 sm:bottom-9.5 lg:bottom-15 z-10 grid w-full max-w-[60%] sm:max-w-[45%] lg:max-w-[45%] ms-4 sm:ms-5 grid-cols-3 gap-[clamp(0.75rem,4cqw,2.5rem)] sm:gap-[clamp(2rem,5cqw,5.5rem)] lg:gap-[clamp(0.75rem,7cqw,5.5rem)]">
                    {PREVIEW_ITEMS.map((item) => (
                        <Link
                            key={item.id}
                            to={item.to}
                            className="group relative aspect-square overflow-hidden rounded-2xl shadow-sm transition hover:-translate-y-0.5"
                        >
                            <img
                                src={item.src}
                                alt={item.alt}
                                className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                            />
                        </Link>
                    ))}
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