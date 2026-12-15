import { Link } from "react-router";
import {SnowCaps} from "./SnowCap.tsx";

interface FooterLink {
    label: string;
    to: string;
}

const BUYERS_LINKS: FooterLink[] = [
    { label: "Доставка і оплата", to: "/" },
    { label: "Повернення товару", to: "/" },
    { label: "Програма лояльності", to: "/" },
    { label: "Подарункові сертифікати", to: "/" },
];

const COMPANY_LINKS: FooterLink[] = [
    { label: "Про нас", to: "/" },
    { label: "Наші магазини", to: "/" },
    { label: "Вакансії", to: "/" },
    { label: "Блог", to: "/" },
];

const CONTACT_LINKS: FooterLink[] = [
    { label: "0 800 300 100", to: "/" },
    { label: "hello@untouched.ua", to: "/" },
];

const Footer = () => {
    const currentYear = new Date().getFullYear();

    return (
        <footer className="relative bg-olive text-cream">
            <SnowCaps position="top"/>
            <div className="mx-auto px-8 pt-14 pb-8">
                {/* Верхній блок: 4 колонки (ліва ширша під бренд + 3 колонки навігації/контактів) */}
                <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr]">
                    {/* Колонка бренду */}
                    <div>
                        <Link
                            to="/"
                            className="inline-block font-bodoni text-3xl tracking-[0.16em] text-cream uppercase"
                        >
                            UNTOUCHED
                        </Link>
                        <p className="mt-4 max-w-xs text-xs leading-relaxed text-olive-400">
                            Краса бути собою. Оригінальна косметика і парфумерія з
                            доставкою по Україні.
                        </p>
                    </div>

                    {/* Покупцям */}
                    <div>
                        <h3 className="text-sm font-medium text-cream">
                            Покупцям
                        </h3>
                        <ul className="mt-4 space-y-2.5 text-xs text-olive-400">
                            {BUYERS_LINKS.map((link) => (
                                <li key={link.label}>
                                    <Link
                                        to={link.to}
                                        className="transition hover:text-olive-300"
                                    >
                                        {link.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Компанія */}
                    <div>
                        <h3 className="text-sm font-medium text-cream">
                            Компанія
                        </h3>
                        <ul className="mt-4 space-y-2.5 text-xs text-olive-400">
                            {COMPANY_LINKS.map((link) => (
                                <li key={link.label}>
                                    <Link
                                        to={link.to}
                                        className="transition hover:text-olive-300"
                                    >
                                        {link.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Контакти */}
                    <div>
                        <h3 className="text-sm font-medium text-cream">
                            Контакти
                        </h3>
                        <ul className="mt-4 space-y-2.5 text-xs text-olive-400">
                            {CONTACT_LINKS.map((link) => (
                                <li key={link.label}>
                                    <Link
                                        to={link.to}
                                        className="transition hover:text-olive-300"
                                    >
                                        {link.label}
                                    </Link>
                                </li>
                            ))}
                            <li>Щодня 9:00–21:00</li>
                        </ul>
                    </div>
                </div>

                {/* Лінія-розділювач і копірайт */}
                <div className="mt-18 border-t border-gray-300/25 pt-6">
                    <p className="text-xs text-olive-400">
                        © {currentYear} Untouched. Усі права захищено.
                    </p>
                </div>
            </div>
        </footer>
    );
};

export default Footer;