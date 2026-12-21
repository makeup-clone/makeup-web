interface Props {
    className?: string;
}

export const Garland = ({className}:Props) => {
    // Рівномірний крок дуг вздовж 1440px (16 дуг, кожна по ~90px)
    const segmentsCount = 10;
    const width = 1440;
    const step = width / segmentsCount;

    // Генеруємо плавний дріт: провисання від y=1 до y=12
    const pathD = Array.from({ length: segmentsCount })
        .map((_, i) => {
            const xStart = i * step;
            const xEnd = (i + 1) * step;
            const xMid = xStart + step / 2;
            const yDip = 11; // максимальне провисання дуги
            return i === 0
                ? `M 0,1 Q ${xMid},${yDip} ${xEnd},1`
                : ` Q ${xMid},${yDip} ${xEnd},1`;
        })
        .join("");

    // Лампочки, розташовані чітко по центру кожної дуги та по краях (всього 31 вогник)
    // Чергуємо затишні новорічні кольори
    const colors = [
        "#E5A93C", // Теплий золотий
        "#DC2626", // Червоний
        "#10B981", // Зелений
        "#F59E0B", // Помаранчевий
        "#3B82F6", // Синій
    ];

    const bulbs = Array.from({ length: segmentsCount * 2 }).map((_, i) => {
        // Лампочка кожні ~45px
        const x = (i + 0.5) * (step / 2);
        // Висота на дузі (синусоїдальне наближення провисання)
        const t = (x % step) / step;
        const y = 1 + 4 * Math.sin(t * Math.PI) * 2.2;
        const color = colors[i % colors.length];
        return { x, y, color };
    });

    return (
        <div
            aria-hidden="true"
            className={`pointer-events-none absolute left-0 right-0 top-full z-30 -mt-px overflow-visible leading-none ${className}`}
        >
            <svg
                viewBox="0 0 1440 28"
                preserveAspectRatio="none"
                className="h-5 w-full md:h-6"
            >
                <defs>
                    {/* М'яке розсіяне світло (glow) */}
                    <filter id="garlandGlow" x="-80%" y="-80%" width="260%" height="260%">
                        <feGaussianBlur stdDeviation="3.5" result="blur" />
                        <feMerge>
                            <feMergeNode in="blur" />
                            <feMergeNode in="SourceGraphic" />
                        </feMerge>
                    </filter>

                    {/* Інтенсивніше ядро для світіння */}
                    <radialGradient id="goldGlow" cx="50%" cy="50%" r="50%">
                        <stop offset="0%" stopColor="#FFFBEB" />
                        <stop offset="40%" stopColor="#F59E0B" stopOpacity="0.8" />
                        <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
                    </radialGradient>
                </defs>

                {/* Тонкий акуратний дріт, прикріплений до самого низу хедера */}
                <path
                    d={pathD}
                    fill="none"
                    stroke="#44403C"
                    strokeWidth="1.1"
                    strokeOpacity="0.65"
                />

                {/* Світіння та лампочки */}
                {bulbs.map(({ x, y, color }, index) => (
                    <g key={index}>
                        {/* 1. Великий м'який ореол світла за лампочкою */}
                        <circle
                            cx={x}
                            cy={y + 3.5}
                            r="7.5"
                            fill={color}
                            opacity="0.22"
                            filter="url(#garlandGlow)"
                        />

                        {/* 2. Середнє світіння для глибини */}
                        <circle
                            cx={x}
                            cy={y + 3.5}
                            r="4.5"
                            fill={color}
                            opacity="0.45"
                            filter="url(#garlandGlow)"
                        />

                        {/* 3. Маленький цоколь кріплення до дроту */}
                        <rect
                            x={x - 1.5}
                            y={y - 0.5}
                            width="3"
                            height="2.5"
                            rx="0.5"
                            fill="#292524"
                        />

                        {/* 4. Лампочка */}
                        <ellipse
                            cx={x}
                            cy={y + 4}
                            rx="2.2"
                            ry="3.4"
                            fill={color}
                            filter="url(#garlandGlow)"
                        />

                        {/* 5. Маленький білий відблиск на склі */}
                        <circle
                            cx={x - 0.7}
                            cy={y + 2.8}
                            r="0.6"
                            fill="#FFFFFF"
                            opacity="0.85"
                        />
                    </g>
                ))}
            </svg>
        </div>
    );
};

export default Garland;