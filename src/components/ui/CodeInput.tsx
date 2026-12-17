import {
    type ClipboardEvent,
    type KeyboardEvent,
    useEffect,
    useId,
    useRef,
} from "react";
import { useTranslation } from "react-i18next";

interface CodeInputProps {
    label: string;
    value: string;
    onChange: (value: string) => void;
    length?: number;
    error?: string;
    helperText?: string;
    containerClassName?: string;
    labelClassName?: string;
    shakeKey?: number;
    disabled?: boolean;
}

export const CodeInput = ({
                                 label,
                                 value,
                                 onChange,
                                 length = 6,
                                 error,
                                 helperText,
                                 containerClassName = "",
                                 labelClassName = "",
                                 shakeKey,
                                 disabled = false,
                             }: CodeInputProps) => {
    const { t } = useTranslation("common");
    const baseId = useId();
    const firstInputId = `${baseId}-0`;
    const errorId = `${baseId}-error`;
    const helperId = `${baseId}-helper`;
    const hasError = Boolean(error);

    const containerRef = useRef<HTMLDivElement | null>(null);
    const inputsRef = useRef<(HTMLInputElement | null)[]>([]);

    const digits = Array.from({ length }, (_, idx) => value[idx] ?? "");

    useEffect(() => {
        const el = containerRef.current;
        if (!hasError || !shakeKey || !el) return;

        el.classList.remove("animate-field-shake");
        void el.offsetWidth;
        el.classList.add("animate-field-shake");
    }, [hasError, shakeKey]);

    const focusAt = (index: number) => {
        const clamped = Math.max(0, Math.min(index, length - 1));
        inputsRef.current[clamped]?.focus();
        inputsRef.current[clamped]?.select();
    };

    const handleInput = (index: number, rawValue: string) => {
        if (disabled) return;

        const cleaned = rawValue.replace(/\D/g, "");
        if (!cleaned) return;

        const next = [...digits];

        if (cleaned.length > 1) {
            for (let i = 0; i < length - index; i++) {
                if (cleaned[i]) {
                    next[index + i] = cleaned[i];
                }
            }
            onChange(next.join(""));
            focusAt(Math.min(index + cleaned.length, length - 1));
            return;
        }

        next[index] = cleaned[0];
        onChange(next.join(""));

        if (index < length - 1) {
            focusAt(index + 1);
        }
    };

    const handleKeyDown = (index: number, e: KeyboardEvent<HTMLInputElement>) => {
        if (disabled) return;

        if (e.key === "Backspace") {
            e.preventDefault();
            const next = [...digits];

            if (next[index]) {
                next[index] = "";
                onChange(next.join(""));
                focusAt(index);
            } else if (index > 0) {
                next[index - 1] = "";
                onChange(next.join(""));
                focusAt(index - 1);
            }
            return;
        }

        if (e.key === "Delete") {
            e.preventDefault();
            const next = [...digits];
            next[index] = "";
            onChange(next.join(""));
            return;
        }

        if (e.key === "ArrowLeft") {
            e.preventDefault();
            if (index > 0) focusAt(index - 1);
            return;
        }

        if (e.key === "ArrowRight") {
            e.preventDefault();
            if (index < length - 1) focusAt(index + 1);
        }
    };

    const handlePaste = (startIndex: number, e: ClipboardEvent<HTMLInputElement>) => {
        if (disabled) return;

        e.preventDefault();
        const pasted = e.clipboardData
            .getData("text")
            .replace(/\D/g, "")
            .slice(0, length - startIndex);

        if (!pasted) return;

        const next = [...digits];
        for (let i = 0; i < pasted.length; i++) {
            next[startIndex + i] = pasted[i];
        }

        onChange(next.join(""));
        focusAt(Math.min(startIndex + pasted.length, length - 1));
    };

    const describedBy =
        [
            hasError ? errorId : null,
            helperText ? helperId : null,
        ]
            .filter(Boolean)
            .join(" ") || undefined;

    return (
        <div className={`flex flex-col gap-1.5 ${containerClassName}`}>
            <label
                htmlFor={firstInputId}
                className={`text-md ${labelClassName}`}
            >
                {label}
            </label>

            {helperText && (
                <span
                    id={helperId}
                    className="mb-1 text-xs text-gray-500"
                >
                    {helperText}
                </span>
            )}

            <div ref={containerRef} className="flex flex-col gap-1.5">
                <div
                    role="group"
                    aria-label={label}
                    aria-invalid={hasError}
                    aria-describedby={describedBy}
                    className="flex items-center justify-between gap-2"
                >
                    {digits.map((digit, idx) => (
                        <input
                            key={idx}
                            id={idx === 0 ? firstInputId : `${baseId}-${idx}`}
                            ref={(el) => {
                                inputsRef.current[idx] = el;
                            }}
                            type="text"
                            inputMode="numeric"
                            pattern="[0-9]*"
                            autoComplete={idx === 0 ? "one-time-code" : "off"}
                            maxLength={1}
                            disabled={disabled}
                            value={digit}
                            aria-label={t("ui.codeInput.digitOf", {label, index: idx + 1, length})}
                            onChange={(e) => handleInput(idx, e.target.value)}
                            onKeyDown={(e) => handleKeyDown(idx, e)}
                            onPaste={(e) => handlePaste(idx, e)}
                            onFocus={(e) => e.currentTarget.select()}
                            className={`h-12 w-11 rounded-3xl border bg-white text-center text-lg text-black outline-none transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                                hasError
                                    ? "border-red-500 focus:inset-ring-1 focus:inset-ring-red-500"
                                    : "border-black focus:inset-ring-1 focus:inset-ring-black"
                            }`}
                        />
                    ))}
                </div>

                {hasError && (
                    <p
                        id={errorId}
                        role="alert"
                        className="mt-1.5 text-center text-xs leading-snug text-red-500"
                    >
                        {error}
                    </p>
                )}
            </div>
        </div>
    );
};