import {useCatalogMenu} from "../../hooks/useCatalogMenu.ts";
import CatalogSection from "../CatalogSection.tsx";
import {useGetCategoriesQuery} from "../../apis/categoryApi.ts";
import {useEffect, useRef, useState} from "react";
import {useLocation} from "react-router";

const CLOSE_LEAVE_DELAY_MS = 200;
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
    const { data: categories} = useGetCategoriesQuery();
    const { pathname } = useLocation();

    const modalRef = useRef<HTMLDivElement | null>(null);
    const leaveTimerRef = useRef<number | null>(null);

    const isCatalogPage = pathname === "/catalog" || pathname.startsWith("/catalog/");
    const shouldBeVisible = isOpen && !isCatalogPage;
    const { isRendered, isShown } = useModalTransition(shouldBeVisible, FADE_DURATION_MS);

    const clearLeaveTimer = () => {
        if (leaveTimerRef.current !== null) {
            window.clearTimeout(leaveTimerRef.current);
            leaveTimerRef.current = null;
        }
    }

    //Закрити при кліку поза межами модалки
    useEffect(() => {
        if  (!shouldBeVisible) return;

        const handleOutsideClick = (event: MouseEvent) => {
            const target = event.target as HTMLElement | null;
            if (!target) return;

            const isInsideClick = modalRef.current?.contains(target) ?? false;

            if (!isInsideClick) {
                clearLeaveTimer();
                closeMenu();
            }
        };

        document.addEventListener("mousedown", handleOutsideClick);
        return () => document.removeEventListener("mousedown", handleOutsideClick);
    }, [shouldBeVisible, closeMenu]);

    // Прибираємо незавершений таймер, якщо модалку закрили іншим способом
    useEffect(() => {
        if (!shouldBeVisible) {
            clearLeaveTimer();
        }
        return () => clearLeaveTimer();
    }, [shouldBeVisible]);

    const handleMouseEnter = (): void => {
        clearLeaveTimer();
    };

    // Закриваємо, коли курсор виходить за межі модалки
    const handleMouseLeave = (): void => {
        clearLeaveTimer();
        leaveTimerRef.current = window.setTimeout(() => {
            closeMenu();
        }, CLOSE_LEAVE_DELAY_MS);
    };

    if (!isRendered) {
        return;
    }

    return (
        <>
            <div
                ref={modalRef}
                onMouseEnter={handleMouseEnter}
                onMouseLeave={handleMouseLeave}
                className={`absolute left-1/2 -translate-x-1/2 top-full mt-3 z-20 w-[calc(100%-2rem)] sm:w-[calc(100%-4rem)] max-w-6xl bg-white shadow-md transition-all duration-150 ease-out origin-top ${
                    isShown
                        ? "opacity-100 translate-y-0 pointer-events-auto"
                        : "opacity-0 -translate-y-1.5 pointer-events-none"
                }`}
            >
                <CatalogSection categories={categories ?? []} closeMenu={closeMenu} />
            </div>
        </>
    )
}

export default CatalogMenuModal;