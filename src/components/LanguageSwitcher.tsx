import {useEffect, useRef, useState} from 'react';
import { useTranslation } from 'react-i18next';
import {ChevronUp} from "lucide-react";

type Language = "uk" | "en";

const LANGUAGES : {code: Language; label: string}[] = [
    {code: "uk", label: "UA"},
    {code: "en", label: "ENG"}
]

const LanguageSwitcher = () =>{
    const containerRef = useRef<HTMLDivElement | null>(null);

    const [isOpen, setIsOpen] = useState(false);
    const { i18n } = useTranslation();

    const savedLang = i18n.resolvedLanguage?.startsWith("en") ? "en" : "uk";
    const initialLang = savedLang === "uk" || savedLang === "en" ? savedLang : "uk";
    const currentItem = LANGUAGES.find((l) => l.code === initialLang) ?? LANGUAGES[0];
    const otherItems = LANGUAGES.filter((l) => l.code !== initialLang);

    const handleSelect = async(lang: Language) => {
        if(lang === initialLang) return;
        await i18n.changeLanguage(lang);

        localStorage.setItem("lang", lang);
        setIsOpen(false);
    }

    useEffect(() => {
        if (!isOpen) return;

        const handleMouseDown = (e: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
                setIsOpen(false);
            }
        };

        window.addEventListener("mousedown", handleMouseDown);
        return () => window.removeEventListener("mousedown", handleMouseDown);
    }, [isOpen]);

    return(

        <div
            ref={containerRef}
            className="relative z-20 inline-block shrink-0 font-extralight text-xl sm:text-2xl text-olive-dark group"
        >
            <button
                type="button"
                aria-expanded={isOpen}
                aria-haspopup="listbox"
                onClick={() => setIsOpen((prev) => !prev)}
                className="flex items-center h-8 sm:h-10 cursor-pointer px-1 uppercase group-hover:bg-olive-light/25 rounded-lg transition-colors duration-200"
            >
                <span>{currentItem.label}</span>

                <ChevronUp
                    className={`size-3.5 shrink-0 stroke-[1.75] transition-transform duration-200 ${
                        !isOpen ? "rotate-180" : ""
                    }`}
                />
            </button>

            {isOpen && (
                <ul
                    role="listbox"
                    className="absolute left-0 rounded w-full"
                >
                    {otherItems.map((item) => (
                        <li key={item.code}>
                            <button
                                type="button"
                                role="option"
                                aria-selected={false}
                                onClick={() => handleSelect(item.code)}
                                className="w-full cursor-pointer px-1 text-left rounded-b transition-colors hover:text-olive-light"
                            >
                                {item.label}
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </div>

    )
}

export default LanguageSwitcher;