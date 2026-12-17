import {type SyntheticEvent, useMemo, useState} from "react";
import {Input} from "./ui/Input.tsx";
import {CheckboxField} from "./ui/CheckboxField.tsx";
import {StepDots} from "./ui/StepDots.tsx";
import {useAuthModal} from "../hooks/useAuthModal.ts";
import {z} from "zod";
import {createRegisterSchema} from "../validation/auth/registerSchema.ts";
import {useRegisterMutation} from "../apis/authApi.ts";
import { useTranslation } from "react-i18next";

// Допустимі кроки багатоетапної реєстрації
type RegisterStep = 1 | 2 | 3 | 4 | 5;

interface RegisterFormData {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    confirmPassword: string;
}
interface ErrorsRegisterFormData {
    firstName: string | undefined;
    lastName: string | undefined;
    email: string | undefined;
    password: string | undefined;
    confirmPassword: string | undefined;
    acceptTerms: string | undefined;
    acceptPersonalData: string | undefined;
}

interface RegisterFlowProps {
    onSwitchToLogin: () => void;
    onSuccess: () => void;
}

const INITIAL_DATA: RegisterFormData = {
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: ""
};

const INITIAL_ERRORS_DATA: ErrorsRegisterFormData = {
    firstName: undefined,
    lastName: undefined,
    email: undefined,
    password: undefined,
    confirmPassword: undefined,
    acceptTerms: undefined,
    acceptPersonalData: undefined,
};

export const RegisterFlow = ({
                                 onSwitchToLogin,
                                 onSuccess,
                             }: RegisterFlowProps) => {
    const { t } = useTranslation("auth");
    // Мутація реєстрації та стан серверної помилки
    const [register, { isLoading }] = useRegisterMutation();
    const [submitError, setSubmitError] = useState<string | null>(null);

    const { step1Schema, step2Schema, step3Schema } = useMemo(() => createRegisterSchema(t), [t]);
    // Поточний крок та дані форми / помилки валідації
    const [step, setStep] = useState<RegisterStep>(1);
    const [formData, setFormData] = useState<RegisterFormData>(INITIAL_DATA);
    const [errorsFormData, setErrorsFormData] = useState<ErrorsRegisterFormData>(INITIAL_ERRORS_DATA);
    const { openRegister } = useAuthModal();

    // Додаткові прапорці (кроки 2 і 3)
    const [rememberMe, setRememberMe] = useState(false)
    const [acceptTerms, setAcceptTerms] = useState(false);
    const [acceptPersonalData, setAcceptPersonalData] = useState(false);
    const [acceptMarketing, setAcceptMarketing] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    // Лічильник для перезапуску анімації трясіння без зміни ключа інпуту
    const [shakeKey, setShakeKey] = useState(0);

    // Перетворює помилки Zod у плоский об'єкт { [field]: message } (бере першу помилку на поле)
    const mapZodErrors = (error: z.ZodError): Partial<ErrorsRegisterFormData> => {
        const nextErrors: Partial<ErrorsRegisterFormData> = {};

        for (const issue of error.issues) {
            const field = issue.path[0] as keyof ErrorsRegisterFormData | undefined;
            if (field && !nextErrors[field]) {
                nextErrors[field] = issue.message;
            }
        }

        return nextErrors;
    };

    // Очищає помилку конкретного поля при взаємодії користувача з ним
    const clearFieldError = (field: keyof ErrorsRegisterFormData) => {
        setErrorsFormData((prev) => ({
            ...prev,
            [field]: undefined,
        }));
    };

    // Оновлює одне поле у formData зі збереженням типізації ключа і значення
    const updateField = <K extends keyof RegisterFormData>(
        field: K,
        value: RegisterFormData[K],
    ) => {
        setFormData((prev) => ({...prev, [field]: value}));
    };

    // Перемикає крок і скидає попередню серверну помилку
    const handleSetStep = (handleStep:RegisterStep) => {
        setSubmitError(null);
        setStep(handleStep);
    }

    // Валідація поточного кроку перед переходом далі (кроки 1 -> 2 -> 3 -> 4)
    const handleNextStep = (e: SyntheticEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (step === 1) {
            const result = step1Schema.safeParse({
                firstName: formData.firstName,
                lastName: formData.lastName,
                email: formData.email,
            });

            if (!result.success) {
                setErrorsFormData((prev) => ({
                    ...prev,
                    firstName: undefined,
                    lastName: undefined,
                    email: undefined,
                    ...mapZodErrors(result.error),
                }));
                setShakeKey((prev) => prev + 1);
                return;
            }

            // Зберігаємо нормалізовані (наприклад, затримлені через .trim()) значення з Zod
            setFormData((prev) => ({
                ...prev,
                ...result.data,
            }));

            setErrorsFormData((prev) => ({
                ...prev,
                firstName: undefined,
                lastName: undefined,
                email: undefined,
            }));
            handleSetStep(2);
            return;
        }

        if (step === 2) {
            const result = step2Schema.safeParse({
                password: formData.password,
                confirmPassword: formData.confirmPassword,
            });

            if (!result.success) {
                setErrorsFormData((prev) => ({
                    ...prev,
                    password: undefined,
                    confirmPassword: undefined,
                    ...mapZodErrors(result.error),
                }));
                setShakeKey((prev) => prev + 1);
                return;
            }

            setErrorsFormData((prev) => ({
                ...prev,
                password: undefined,
                confirmPassword: undefined,
            }));
            handleSetStep(3);
            return;
        }

        if (step === 3) {
            const result = step3Schema.safeParse({
                acceptTerms,
                acceptPersonalData,
            });

            if (!result.success) {
                setErrorsFormData((prev) => ({
                    ...prev,
                    acceptTerms: undefined,
                    acceptPersonalData: undefined,
                    ...mapZodErrors(result.error),
                }));
                setShakeKey((prev) => prev + 1);
                return;
            }

            setErrorsFormData((prev) => ({
                ...prev,
                acceptTerms: undefined,
                acceptPersonalData: undefined,
            }));
            handleSetStep(4);
            return;
        }
    };

    // Фінальна відправка даних на бекенд після кроку перевірки (крок 4)
    const handleFinalRegister = async () => {

        const payload = new FormData();
        payload.append("firstName", formData.firstName);
        payload.append("lastName", formData.lastName);
        payload.append("email", formData.email);
        payload.append("password", formData.password);
        payload.append("passwordConfirm", formData.confirmPassword);
        payload.append("rememberMe", String(rememberMe));

        try {
            await register(payload).unwrap();
        } catch (err) {
            const data = (
                err as { data?: { message?: string | string[]; error?: string } }
            )?.data;
            const message = Array.isArray(data?.message)
                ? data.message[0]
                : data?.message || data?.error || t("register.errors.registerFailed");

            setSubmitError(message);
            setShakeKey((prev) => prev + 1);
            return
        }
        openRegister({redirectTo: "/"});
        handleSetStep(5);
    };

    // Повернення на попередній крок зі скиданням серверної помилки
    const handlePrevStep = () => {
        setSubmitError(null);
        setStep((prev) => (prev > 1 ? ((prev - 1) as RegisterStep) : prev));
    };

    return (
        <div className="flex flex-1 flex-col">
            {/* Основний контент поточного кроку */}
            <div className="flex flex-1 flex-col">
                {/* Крок 1: Особисті дані та email */}
                {step === 1 && (
                    <div>
                        <h2 className="text-center text-xl font-medium tracking-tight">
                            {t("register.step1.title")}
                        </h2>
                        {/* Поля 1-го кроку */}
                        <form id="register-step-1" onSubmit={handleNextStep} noValidate className="mt-6 flex flex-col">
                            <Input
                                label={t("register.step1.firstNameLabel")}
                                type="text"
                                autoComplete="given-name"
                                value={formData.firstName}
                                onChange={(e) => {
                                    updateField("firstName", e.target.value)
                                    clearFieldError("firstName");
                                }}
                                error={errorsFormData.firstName}
                                shakeKey={shakeKey}
                            />

                            <Input
                                containerClassName="mt-4"
                                label={t("register.step1.lastNameLabel")}
                                type="text"
                                autoComplete="family-name"
                                value={formData.lastName}
                                onChange={(e) => {
                                    updateField("lastName", e.target.value)
                                    clearFieldError("lastName");
                                }}
                                error={errorsFormData.lastName}
                                shakeKey={shakeKey}
                            />

                            <Input
                                containerClassName="mt-4"
                                label={t("register.step1.emailLabel")}
                                type="email"
                                autoComplete="email"
                                value={formData.email}
                                onChange={(e) => {
                                    updateField("email", e.target.value)
                                    clearFieldError("email");
                                }}
                                error={errorsFormData.email}
                                shakeKey={shakeKey}
                            />
                        </form>
                    </div>
                )}

                {/* Крок 2: Пароль та підтвердження */}
                {step === 2 && (
                    <div>
                        <h2 className="text-center text-xl font-medium tracking-tight">
                            {t("register.step2.title")}
                        </h2>
                        {/* Поля 2-го кроку */}
                        <form id="register-step-2" onSubmit={handleNextStep} noValidate className="mt-6 flex flex-col">
                            <Input
                                label={t("register.step2.passwordLabel")}
                                type={showPassword ? "text" : "password"}
                                autoComplete="new-password"
                                helperText={t("register.step2.passwordHelper")}
                                value={formData.password}
                                onChange={(e) => {
                                    updateField("password", e.target.value)
                                    clearFieldError("password");
                                }}
                                error={errorsFormData.password}
                                shakeKey={shakeKey}
                                isPassword={true}
                                showPassword={showPassword}
                                setShowPassword={setShowPassword}
                            />

                            <Input
                                containerClassName="mt-4"
                                label={t("register.step2.confirmPasswordLabel")}
                                type={showConfirmPassword ? "text" : "password"}
                                autoComplete="new-password"
                                value={formData.confirmPassword}
                                onChange={(e) => {
                                    updateField("confirmPassword", e.target.value)
                                    clearFieldError("confirmPassword");
                                }}
                                error={errorsFormData.confirmPassword}
                                shakeKey={shakeKey}
                                isPassword={true}
                                showPassword={showConfirmPassword}
                                setShowPassword={setShowConfirmPassword}
                            />

                            <CheckboxField
                                containerClassName="mt-4 font-medium"
                                label={t("register.step2.rememberMe")}
                                checked={rememberMe}
                                onChange={(e) =>
                                    setRememberMe(e.target.checked)
                                }
                            />
                        </form>
                    </div>
                )}

                {/* Крок 3: Обов'язкові та маркетингові згоди */}
                {step === 3 && (
                    <div>
                        <h2 className="text-center text-xl font-medium tracking-tight">
                            {t("register.step3.title")}
                        </h2>
                        {/* Чекбокси 3-го кроку */}
                        <form id="register-step-3" onSubmit={handleNextStep} noValidate className="mt-6 flex flex-col">
                            <div className="flex flex-col gap-3.5">
                                <CheckboxField
                                    label={t("register.step3.acceptTerms")}
                                    checked={acceptTerms}
                                    onChange={(e) => {
                                        setAcceptTerms(e.target.checked);
                                        clearFieldError("acceptTerms");
                                    }}
                                    error={errorsFormData.acceptTerms}
                                    shakeKey={shakeKey}
                                />

                                <CheckboxField
                                    label={t("register.step3.acceptPersonalData")}
                                    checked={acceptPersonalData}
                                    onChange={(e) => {
                                        setAcceptPersonalData(e.target.checked);
                                        clearFieldError("acceptPersonalData");
                                    }}
                                    error={errorsFormData.acceptPersonalData}
                                    shakeKey={shakeKey}
                                />

                                <CheckboxField
                                    label={t("register.step3.acceptMarketing")}
                                    checked={acceptMarketing}
                                    onChange={(e) =>
                                        setAcceptMarketing(e.target.checked)
                                    }
                                />

                                <p>{t("register.step3.requiredNote")}</p>
                            </div>
                        </form>
                    </div>
                )}

                {/* Крок 4: Перевірка введених даних перед сабмітом */}
                {step === 4 && (
                    <div>
                        <h2 className="text-center text-xl font-medium tracking-tight">
                            {t("register.step4.title")}
                        </h2>

                        <div className="mt-6 space-y-4 rounded-lg p-4 text-sm">
                            <div className="flex items-center justify-between gap-2 border-b border-gray-700 pb-3">
                                <div>
                                    <p className="mb-1 text-xs">{t("register.step4.personalDataTitle")}</p>
                                    <div>
                                        {/*<p className="text-xs m-0 text-gray-600">Прізвище ім&apos;я</p>*/}
                                        <p className="text-[15px]">{formData.firstName} {formData.lastName}</p>
                                        {/*<p className="text-xs text-gray-600">Електронна пошта</p>*/}
                                        <p className="text-[15px]">{formData.email}</p>
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => handleSetStep(1)}
                                    className="cursor-pointer text-xs font-semibold hover:text-gray-700 hover:underline"
                                >
                                    {t("register.step4.change")}
                                </button>
                            </div>

                            <div className="flex items-center justify-between gap-3">
                                <div>
                                    <p className="mb-1 text-xs">Згоди з умовами</p>
                                    <ul className="mt-2 text-[15px] font-medium">
                                        <li className={`mb-1 ${!acceptTerms && "text-red-700"}`}><span className="me-1">·</span> {t("register.step4.termsItem")}</li>
                                        <li className={`mb-1 ${!acceptPersonalData && "text-red-700"}`}><span className="me-1">·</span> {t("register.step4.personalDataItem")}</li>
                                        <li className={`${!acceptMarketing && "text-red-700"}`}><span className="me-1">·</span> {t("register.step4.marketingItem")}</li>
                                    </ul>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => handleSetStep(1)}
                                    className="cursor-pointer text-xs font-semibold hover:text-gray-700 hover:underline"
                                >
                                    {t("register.step4.change")}
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Крок 5: Екран успішної реєстрації */}
                {step === 5 && (
                    <div className="my-auto text-center ">
                        <h2 className="text-xl font-medium tracking-tight">
                            {t("register.step5.title")}
                        </h2>
                    </div>
                )}
            </div>



            {/* Нижня панель навігації, зафіксована внизу картки */}
            <div className="mt-auto pt-6">
                {submitError && (
                    <>
                        <p
                            role="alert"
                            className="mt-1.5 mb-5 text-center text-xs leading-snug text-red-500"
                        >
                            {submitError}
                        </p>
                    </>
                )}

                {step < 5 ? (
                        step === 1 ? (
                            <button
                                type="submit"
                                form={`register-step-${step}`}
                                className="flex h-11 w-full cursor-pointer items-center justify-center rounded-full bg-olive px-5 text-sm font-medium text-white transition hover:bg-olive-light"
                            >
                                {t("register.navigation.next")}
                            </button>) : (
                            <div className="flex gap-px">
                                <button
                                    type="button"
                                    onClick={handlePrevStep}
                                    className="flex h-11 w-full cursor-pointer items-center justify-center rounded-l-full bg-olive px-5 text-sm font-medium text-white transition hover:bg-olive-light"
                                >
                                    {t("register.navigation.back")}
                                </button>
                                {step === 4 ?(
                                    <button
                                        type="button"
                                        onClick={handleFinalRegister}
                                        disabled={isLoading}
                                        className={`flex h-11 w-full items-center justify-center rounded-r-full bg-olive px-5 text-sm font-medium text-white transition ${!isLoading && "cursor-pointer hover:bg-olive-light"}`}
                                    >
                                        {isLoading && (
                                            <span
                                                aria-hidden="true"
                                                className="h-4 w-4 me-2 animate-spin rounded-full border-2 border-white/30 border-t-white"
                                            />
                                        )}
                                        <span className="text-nowrap" >{isLoading ? t("register.step4.creatingAccount") : t("register.step4.createAccount")}</span>
                                    </button>) : (
                                    <button
                                        type="submit"
                                        form={`register-step-${step}`}
                                        className="flex h-11 w-full cursor-pointer items-center justify-center rounded-r-full bg-olive px-5 text-sm font-medium text-white transition hover:bg-olive-light"
                                    >
                                        {t("register.navigation.next")}
                                    </button>)}
                            </div>
                        )
                ) : (
                    <button
                        type="button"
                        onClick={onSuccess}
                        className="flex h-11 w-full cursor-pointer items-center justify-center rounded-full bg-olive px-5 text-sm font-medium text-white transition hover:bg-olive-light"
                    >
                        {t("register.step5.goHome")}
                    </button>
                )}

                {/* Індикатор прогресу по 5 кроках */}
                <StepDots totalSteps={5} currentStep={step} className={`mt-6 ${step === 5 && 'mb-9'}`}/>

                {/* Перемикання на форму входу на етапах до завершення реєстрації */}
                {step < 5 && (
                    <p className="mt-5 text-center text-xs font-medium">
                        {t("register.hasAccountPrompt")}{" "}
                        <button
                            type="button"
                            onClick={onSwitchToLogin}
                            className="text-gray-600 transition hover:text-gray-800 cursor-pointer  hover:underline"
                        >
                            {t("register.loginCta")}
                        </button>
                    </p>
                )}
            </div>
        </div>
    );
};