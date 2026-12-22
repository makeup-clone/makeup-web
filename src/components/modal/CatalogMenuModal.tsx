import { useCatalogMenu } from "../../hooks/useCatalogMenu.ts";
import CatalogSection from "../CatalogSection.tsx";
import { useGetCategoriesQuery } from "../../apis/categoryApi.ts";
import { useEffect, useRef, useState } from "react";

const FADE_DURATION_MS = 200;

function useModalTransition(shouldBeOpen: boolean, durationMs: number) {
    const [isRendered, setIsRendered] = useState(false);
    const [isShown, setIsShown] = useState(false);
    const [prevShouldBeOpen, setPrevShouldBeOpen] = useState(shouldBeOpen);

    if (shouldBeOpen !== prevShouldBeOpen) {
        setPrevShouldBeOpen(shouldBeOpen);
        if (shouldBeOpen) {
            setIsRendered(true);
        }
    }

    useEffect(() => {
        if (shouldBeOpen) {
            const rafId = window.requestAnimationFrame(() => {
                setIsShown(true);
            });
            return () => window.cancelAnimationFrame(rafId);
        }

        const hideRafId = window.requestAnimationFrame(() => {
            setIsShown(false);
        });

        const unmountTimerId = window.setTimeout(() => {
            setIsRendered(false);
        }, durationMs);

        return () => {
            window.cancelAnimationFrame(hideRafId);
            window.clearTimeout(unmountTimerId);
        };
    }, [shouldBeOpen, durationMs]);

    return { isRendered, isShown };
}

const CatalogMenuModal = () => {
    const { isOpen, closeMenu } = useCatalogMenu();
    const { data: categories } = useGetCategoriesQuery();

    const modalRef = useRef<HTMLDivElement | null>(null);

    const shouldBeVisible = isOpen;
    const { isRendered, isShown } = useModalTransition(shouldBeVisible, FADE_DURATION_MS);

    // Закрити при кліку поза межами модалки та поза кнопкою-тригером
    useEffect(() => {
        if (!shouldBeVisible) return;

        const handleOutsideClick = (event: MouseEvent) => {
            const target = event.target as HTMLElement | null;
            if (!target) return;

            const isInsideModal = modalRef.current?.contains(target) ?? false;
            const isTriggerClick = Boolean(target.closest('[data-catalog-trigger="true"]'));

            if (!isInsideModal && !isTriggerClick) {
                closeMenu();
            }
        };

        document.addEventListener("mousedown", handleOutsideClick);
        return () => document.removeEventListener("mousedown", handleOutsideClick);
    }, [shouldBeVisible, closeMenu]);

    if (!isRendered) {
        return null;
    }

    return (
        <div
            ref={modalRef}
            className={`absolute left-1/2 -translate-x-1/2 top-full mt-3 z-20 w-[calc(100%-2rem)] sm:w-[calc(100%-4rem)] max-w-6xl bg-white shadow-md transition-all duration-150 ease-out origin-top ${
                isShown
                    ? "opacity-100 translate-y-0 pointer-events-auto"
                    : "opacity-0 -translate-y-1.5 pointer-events-none"
            }`}
        >
            <CatalogSection categories={categories ?? []} closeMenu={closeMenu} />
        </div>
    );
};

export default CatalogMenuModal;