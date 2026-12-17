import {type SyntheticEvent, useMemo, useState} from "react";
import { useTranslation } from "react-i18next";
import {Input} from "./ui/Input.tsx";
import {CheckboxField} from "./ui/CheckboxField.tsx";
import {loginSchema} from "../validation/auth/loginSchema.ts";
import {z} from "zod";
import {useLoginMutation} from "../apis/authApi.ts";
import {GoogleAuthButton} from "./GoogleAuthButton.tsx";

interface LoginFormProps {
    onSwitchToRegister: () => void;
    onForgotPassword?: () => void;
}

interface LoginFormData {
    email: string;
    password: string;
}

interface LoginErrors {
    email: string | undefined;
    password: string | undefined;
}

const INITIAL_LOGIN_DATA: LoginFormData = {
    email: "",
    password: "",
};

const INITIAL_LOGIN_ERRORS: LoginErrors = {
    email: undefined,
    password: undefined,
};

export const LoginForm = ({
                              onSwitchToRegister,
                              onForgotPassword,
                          }: LoginFormProps) => {
    const { t } = useTranslation("auth");
    // Мутація входу та стан серверної помилки (невірні дані / мережа / інше)
    const schema = useMemo(() => loginSchema(t), [t]);
    const [login, { isLoading }] = useLoginMutation();
    const [submitError, setSubmitError] = useState<string | null>(null);

    // Дані форми, помилки валідації полів, опція "Запам'ятати мене" та лічильник трясіння
    const [formData, setFormData] = useState<LoginFormData>(INITIAL_LOGIN_DATA);
    const [errors, setErrors] = useState<LoginErrors>(INITIAL_LOGIN_ERRORS);
    const [rememberMe, setRememberMe] = useState(false);
    const [shakeKey, setShakeKey] = useState(0);
    const [showPassword, setShowPassword] = useState(false);

    const [isEmailSubmitting, setIsEmailSubmitting] = useState(false);
    const [isGoogleLoggingIn, setIsGoogleLoggingIn] = useState(false);

    // Перетворює помилки Zod у формат { [field]: message }, беручи першу помилку на поле
    const mapLoginZodErrors = (error: z.ZodError): Partial<LoginErrors> => {
        const mapped: Partial<LoginErrors> = {};

        for (const issue of error.issues) {
            const field = issue.path[0] as keyof LoginErrors | undefined;
            if (field && !mapped[field]) {
                mapped[field] = issue.message;
            }
        }

        return mapped;
    };

    // Оновлює значення конкретного поля форми з контролем типів ключа та значення
    const updateField = <K extends keyof LoginFormData>(
        field: K,
        value: LoginFormData[K],
    ) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
    };

    // Очищає помилку валідації для поля, яке користувач почав редагувати
    const clearFieldError = (field: keyof LoginErrors) => {
        setErrors((prev) => ({ ...prev, [field]: undefined }));
    };

    // Валідація форми через Zod та відправка запиту на авторизацію
    const handleSubmit = async (e: SyntheticEvent<HTMLFormElement>) => {
        e.preventDefault();
        setIsEmailSubmitting(true);
        setSubmitError(null);

        const result = schema.safeParse(formData);

        if (!result.success) {
            setErrors({
                email: undefined,
                password: undefined,
                ...mapLoginZodErrors(result.error),
            });
            setShakeKey((prev) => prev + 1);
            setIsEmailSubmitting(false);
            return;
        }

        setErrors(INITIAL_LOGIN_ERRORS);

        try {
            // Використовуємо нормалізовані значення з result.data (наприклад, після .trim())
            await login({
                email: result.data.email,
                password: result.data.password,
                rememberMe,
            }).unwrap();
        } catch (err) {

            const data = (err as { data?: { message?: string | string[]; error?: string } })?.data;
            const message = Array.isArray(data?.message)
                ? data.message[0]
                : data?.message || data?.error || t("login.errors.invalidCredentials");

            setSubmitError(message);
            setShakeKey((prev) => prev + 1);
            return
        }
        finally {setIsEmailSubmitting(false);}
    };


    return (
        <div>
            <h2 className="text-center text-xl font-medium tracking-tight">
                {t("login.title")}
            </h2>

             {/*Вхід через Google*/}
            <GoogleAuthButton rememberMe={rememberMe} isEmailSubmitting={isEmailSubmitting} isGoogleLoggingIn={isGoogleLoggingIn} setIsGoogleLoggingIn={setIsGoogleLoggingIn} />

            <div className="my-3 text-center text-sm text-gray-700">{t("login.or")}</div>

            {/* Основна форма входу за email і паролем */}
            <form onSubmit={handleSubmit} noValidate className="flex flex-col">
                <Input
                    label={t("login.emailLabel")}
                    type="email"
                    autoComplete="email"
                    required
                    value={formData.email}
                    onChange={(e) => {
                        updateField("email", e.target.value);
                        clearFieldError("email");
                    }}
                    error={errors.email}
                    shakeKey={shakeKey}
                />

                <Input
                    containerClassName="mt-4"
                    label={t("login.passwordLabel")}
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    value={formData.password}
                    onChange={(e) => {
                        updateField("password", e.target.value);
                        clearFieldError("password");
                    }}
                    error={errors.password}
                    shakeKey={shakeKey}
                    isPassword={true}
                    showPassword={showPassword}
                    setShowPassword={setShowPassword}
                />

                {/* Кнопка відновлення пароля */}
                <div className="mt-2 text-xs">
                    <button
                        type="button"
                        disabled={isGoogleLoggingIn || isEmailSubmitting}
                        onClick={() => {
                            if (onForgotPassword) {
                                onForgotPassword();
                            }
                        }}
                        className={`text-gray-600 transition ${!isGoogleLoggingIn && !isEmailSubmitting && "cursor-pointer hover:underline hover:text-gray-800"}`}
                    >
                        {t("login.forgotPassword")}
                    </button>
                </div>

                {/* Серверна помилка авторизації */}
                {submitError && (
                    <>
                        <p
                            role="alert"
                            className="mt-1.5 text-center text-xs leading-snug text-red-500"
                        >
                            {submitError}
                        </p>
                    </>
                )}

                {/* Кнопка сабміту зі станом завантаження */}
                <button
                    type="submit"
                    disabled={isLoading || isGoogleLoggingIn}
                    className={`mt-5 flex h-11 w-full items-center justify-center rounded-full bg-olive px-5 text-sm font-medium text-white transition ${!isLoading && !isGoogleLoggingIn && "cursor-pointer hover:bg-olive-light"} disabled:opacity-70`}
                >
                    {isLoading && (
                        <span
                            aria-hidden="true"
                            className="h-4 w-4 me-2 animate-spin rounded-full border-2 border-white/30 border-t-white"
                        />
                    )}
                    <span>{isLoading ? t("login.signingIn") : t("login.submit")}</span>
                </button>

                {/* Чекбокс запам'ятовування сесії */}
                <CheckboxField
                    disabled={isLoading || isGoogleLoggingIn}
                    containerClassName="mt-4"
                    label={<span>{t("login.rememberMe")}</span>}
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                />

                {/* Перемикання на багатоетапну реєстрацію */}
                <p className="mt-6 text-center text-xs">
                    {t("login.noAccountPrompt")}{" "}
                    <button
                        type="button"
                        disabled={isGoogleLoggingIn || isEmailSubmitting}
                        onClick={onSwitchToRegister}
                        className={`text-gray-600 transition ${!isGoogleLoggingIn && !isEmailSubmitting && "cursor-pointer hover:underline hover:text-gray-800"}`}
                    >
                        {t("login.registerCta")}
                    </button>
                </p>
            </form>
        </div>
    );
};