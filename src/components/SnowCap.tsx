interface SnowCapsProps {
    position?: "bottom" | "top" | "hang-top";
    className?: string;
}

export const SnowCaps = ({ position = "bottom", className }: SnowCapsProps) => {
    const isTop = position === "top";
    const isHangTop = position === "hang-top";

    const placementClass = isHangTop
        ? "top-0"
        : isTop
            ? "bottom-full"
            : "top-full";

    // У вихідному path плоска сторона йде по y=0 (верх SVG), а хвилі — вниз (до y=20).
    // Тому для звисання зверху вниз (hang-top) перевертати по Y не потрібно.
    // Перевертаємо лише для "top" (коли сугроби стоять над футером і дивляться вгору).
    const flipClass = isTop ? "scale-y-[-1]" : "";

    return (
        <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-x-0 z-20 overflow-hidden leading-none ${placementClass} ${className}`}
        >
            <svg
                viewBox="0 0 1440 28"
                preserveAspectRatio="none"
                className={`h-4 w-full md:h-6 ${flipClass}`}
            >
                <path
                    d="M0,0 L1440,0 L1440,4 C1390,4 1370,16 1320,16 C1270,16 1255,3 1200,3 C1140,3 1110,20 1040,20 C970,20 945,5 880,5 C820,5 795,14 740,14 C685,14 665,2 600,2 C535,2 505,19 435,19 C365,19 340,4 280,4 C220,4 195,15 140,15 C85,15 55,3 0,3 Z"
                    fill="#E2E8F0"
                    opacity="0.35"
                    transform="translate(0, 1.5)"
                />
                <path
                    d="M0,0 L1440,0 L1440,4 C1390,4 1370,16 1320,16 C1270,16 1255,3 1200,3 C1140,3 1110,20 1040,20 C970,20 945,5 880,5 C820,5 795,14 740,14 C685,14 665,2 600,2 C535,2 505,19 435,19 C365,19 340,4 280,4 C220,4 195,15 140,15 C85,15 55,3 0,3 Z"
                    fill="#FFFFFF"
                />
            </svg>
        </div>
    );
};