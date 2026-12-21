import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import {SnowCaps} from "./SnowCap.tsx";

interface FooterLink {
    label: string;
    to: string;
}

const CONTACT_LINKS: FooterLink[] = [
    { label: "0 800 300 100", to: "/" },
    { label: "hello@untouched.ua", to: "/" },
];

const Footer = () => {
    const { t } = useTranslation("common");
    const currentYear = new Date().getFullYear();

    const buyersLinks: FooterLink[] = [
        { label: t("footer.buyers.deliveryAndPayment"), to: "/" },
        { label: t("footer.buyers.returns"), to: "/" },
        { label: t("footer.buyers.loyaltyProgram"), to: "/" },
        { label: t("footer.buyers.giftCertificates"), to: "/" },
    ];

    const companyLinks: FooterLink[] = [
        { label: t("footer.company.about"), to: "/" },
        { label: t("footer.company.stores"), to: "/" },
        { label: t("footer.company.careers"), to: "/" },
        { label: t("footer.company.blog"), to: "/" },
    ];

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
                            {t("footer.description")}
                        </p>
                    </div>

                    {/* Покупцям */}
                    <div>
                        <h3 className="text-sm font-medium text-cream">
                            {t("footer.buyers.title")}
                        </h3>
                        <ul className="mt-4 space-y-2.5 text-xs text-olive-400">
                            {buyersLinks.map((link) => (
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
                            {t("footer.company.title")}
                        </h3>
                        <ul className="mt-4 space-y-2.5 text-xs text-olive-400">
                            {companyLinks.map((link) => (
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
                            {t("footer.contacts.title")}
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
                            <li>{t("footer.contacts.workingHours")}</li>
                        </ul>
                    </div>
                </div>

                {/* Лінія-розділювач і копірайт */}
                <div className="mt-18 border-t border-gray-300/25 pt-6">
                    <p className="text-xs text-olive-400">
                        {t("footer.copyright", { year: currentYear })}
                    </p>
                </div>
            </div>
        </footer>
    );
};

export default Footer;