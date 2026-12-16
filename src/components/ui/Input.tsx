import {type InputHTMLAttributes, useEffect, useId, useRef} from "react";
import {Eye, EyeOff} from "lucide-react";
import { useTranslation } from "react-i18next";

interface InputProps
    extends Omit<InputHTMLAttributes<HTMLInputElement>, "id"> {
    label: string;
    id?: string;
    error?: string;
    helperText?: string;
    shakeKey?: number;
    disableErrors?: boolean;
    disableFocusRing?: boolean;
    isPassword?: boolean;
    showPassword?: boolean;
    setShowPassword?: (showPassword: boolean) => void;

    containerClassName?: string;
    labelClassName?: string;
    showPasswordBtnClassName?: string;
}

export const Input = ({
                              label,
                              id,
                              error,
                              helperText,
                              className = "",
                              containerClassName = "",
                              labelClassName = "",
                              shakeKey,
                              disableErrors,
                              disableFocusRing,
                              isPassword,
                              showPassword,
                              setShowPassword,
                              showPasswordBtnClassName,
                              ...inputProps
                          }: InputProps) => {
    const { t } = useTranslation("common");
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const errorId = `${inputId}-error`;
    const helperId = `${inputId}-helper`;
    const hasError = Boolean(error);
    const containerRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        const el = containerRef.current;
        if (!hasError || !shakeKey || !el) return;

        el.classList.remove("animate-field-shake");
        void el.offsetWidth;
        el.classList.add("animate-field-shake");
    }, [hasError, shakeKey]);

    const describedBy = [
        hasError ? errorId : null,
        helperText ? helperId : null,
    ]
        .filter(Boolean)
        .join(" ") || undefined;

    const focusRingClass = disableFocusRing
        ? ""
        : hasError
            ? "focus:inset-ring-1 focus:inset-ring-red-500"
            : "focus:inset-ring-1 focus:inset-ring-black";

    const borderClass = hasError
        ? "border-red-500"
        : "border-black";

    const passwordToggleLabel = showPassword
        ? t("ui.input.hidePassword")
        : t("ui.input.showPassword");

    return (
        <div className={`flex flex-col gap-1.5 ${containerClassName}`}>
            <label
                htmlFor={inputId}
                className={`text-md ${labelClassName}`}
            >
                {label}
            </label>

            {helperText && (
                <span
                    id={helperId}
                    className="mb-1.5 text-xs text-gray-500"
                >
                        {helperText}
                    </span>
            )}

            <div
                ref={containerRef}
                className={`flex flex-col gap-1.5`}
            >
                <div className='relative'>
                    <input
                        id={inputId}
                        aria-invalid={hasError}
                        aria-describedby={describedBy}
                        className={`h-11 w-full rounded-full border bg-white px-4 text-sm text-olive-dark outline-none transition-colors autofill:shadow-[inset_0_0_0_1000px_var(--color-cream-light)]
                     ${borderClass}
                     ${focusRingClass}
                     ${className}`}
                        {...inputProps}
                    />
                    {isPassword &&
                        <button
                            type="button"
                            onClick={() => setShowPassword?.(!showPassword)}
                            aria-label={passwordToggleLabel}
                            title={passwordToggleLabel}
                            className={`absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer rounded-full p-1.5 text-olive/75 transition hover:bg-cream hover:text-olive-dark ${showPasswordBtnClassName}`}
                        >
                            <Eye
                                className={`size-4 transition-all duration-200 ease-out ${
                                    showPassword
                                        ? "scale-75 rotate-12 opacity-0"
                                        : "scale-100 rotate-0 opacity-100"
                                }`}
                            />
                            <EyeOff
                                className={`absolute top-1.5 size-4 transition-all duration-200 ease-out ${
                                    showPassword
                                        ? "scale-100 rotate-0 opacity-100"
                                        : "scale-75 -rotate-12 opacity-0"
                                }`}
                            />
                        </button>
                    }
                </div>

                {hasError && !disableErrors && (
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