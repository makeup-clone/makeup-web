import type { ButtonHTMLAttributes, ReactNode } from "react";

type ButtonVariant = "primary" | "secondary" | "soft";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: ButtonVariant;
    isLoading?: boolean;
    loadingText?: ReactNode;
    children?: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
    primary:
        "px-4 rounded-full bg-olive text-sm text-white enabled:hover:bg-olive-light",
    secondary:
        "px-4 rounded-full ring-1 ring-inset ring-sand bg-white text-xs text-olive enabled:hover:bg-cream",
    soft:
        "px-4 rounded-full bg-cream-light text-sm font-medium text-olive enabled:hover:bg-cream",
};

const cn = (...classes: Array<string | false | null | undefined>) =>
    classes.filter(Boolean).join(" ");

export const Button = ({
                           variant = "primary",
                           isLoading = false,
                           loadingText,
                           children,
                           className = "",
                           disabled,
                           type = "button",
                           ...props
                       }: ButtonProps) => {
    const isDisabled = disabled || isLoading;

    return (
        <button
            type={type}
            disabled={isDisabled}
            className={cn(
                "flex items-center justify-center gap-2 transition select-none",
                VARIANT_CLASSES[variant],
                isDisabled ? "cursor-not-allowed opacity-70" : "cursor-pointer",
                className
            )}
            {...props}
        >
            {isLoading && (
                <span
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-current/30 border-t-current"
                />
            )}
            {isLoading && loadingText !== undefined ? loadingText : children}
        </button>
    );
};