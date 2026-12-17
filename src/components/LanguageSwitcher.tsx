import {useEffect, useRef, useState} from 'react';
import { useTranslation } from 'react-i18next';
import {ChevronDown, ChevronUp} from "lucide-react";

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
        <div ref={containerRef} className="relative inline-block shrink-0">
            <button
                type="button"
                aria-expanded={isOpen}
                aria-haspopup="listbox"
                onClick={() => setIsOpen((prev) => !prev)}
                className={`flex justify-between items-center w-8 h-8 sm:w-12 sm:h-9 cursor-pointer py-1 uppercase hover:bg-olive-light/25 rounded transition-colors duration-200`}
            >
                <span>{currentItem.label}</span>
                {isOpen ? (
                    <ChevronUp className="size-3.5 stroke-[1.75]" />
                ) : (
                    <ChevronDown className="size-3.5 stroke-[1.75]" />
                )}
            </button>
            {isOpen && (
                <ul
                    role="listbox"
                    className="absolute left-0 rounded "
                >
                    {otherItems.map((item) => (
                        <li key={item.code}>
                            <button
                                type="button"
                                role="option"
                                aria-selected={false}
                                onClick={() => handleSelect(item.code)}
                                className="w-full cursor-pointer text-olive-dark transition-colors hover:text-olive-light"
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