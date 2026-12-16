import { useTranslation } from "react-i18next";
import {type SyntheticEvent, useEffect, useMemo, useState} from "react";
import { Input } from "./ui/Input.tsx";
import {createForgotPasswordSchema} from "../validation/auth/forgotPasswordSchema.ts";
import {StepDots} from "./ui/StepDots.tsx";
import {CodeInput} from "./ui/CodeInput.tsx";
import {z} from "zod";
import {CheckboxField} from "./ui/CheckboxField.tsx";
import {useResetPasswordMutation, useResetPasswordRequestCodeMutation} from "../apis/authApi.ts";
type ResetPasswordStep = 1 | 2 | 3 | 4;

const RESEND_TIMEOUT_SECONDS = 60;

interface ForgotPasswordFormProps {
    onBackToLogin: () => void;
    onSuccess: () => void;
    isAuthenticated?: boolean;
    initialEmail?: string;
}

interface ForgotPasswordFormData {
    email: string;
    code: string;
    newPassword: string;
    confirmPassword: string;
}

interface ErrorsForgotPasswordFormData {
    email: string | undefined;
    code: string | undefined;
    newPassword: string | undefined;
    confirmPassword: string | undefined;
}

const INITIAL_DATA: ForgotPasswordFormData = {
    email: "",
    code: "",
    newPassword: "",
    confirmPassword: "",
};

const INITIAL_ERRORS_DATA: ErrorsForgotPasswordFormData = {
    email: undefined,
    code: undefined,
    newPassword: undefined,
    confirmPassword: undefined,
};

export const ForgotPasswordForm = ({
                                       onBackToLogin,
                                       onSuccess,
                                       isAuthenticated = false,
                                       initialEmail = "",
                                   }: ForgotPasswordFormProps) => {
    const { t } = useTranslation("auth");
    const { step1Schema, step2Schema, step3Schema } = useMemo(() => createForgotPasswordSchema(t), [t]);
    const [step, setStep] = useState<ResetPasswordStep>(1);
    const [shakeKey, setShakeKey] = useState(0);
    const [rememberMe, setRememberMe] = useState(false)
    const [resendSeconds, setResendSeconds] = useState(0);
    const [formData, setFormData] = useState<ForgotPasswordFormData>(() => ({...INITIAL_DATA, email: initialEmail}));
    const [errorsFormData, setErrorsFormData] = useState<ErrorsForgotPasswordFormData>(INITIAL_ERRORS_DATA);
    const [errors, setErrors] = useState<string | undefined>(undefined);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [resetPasswordRequestCode, {isLoading: isCodeSending}] = useResetPasswordRequestCodeMutation();
    const [resetPassword, {isLoading: isResetingPassword}] = useResetPasswordMutation();

    useEffect(() => {
        if (resendSeconds <= 0) return;

        const timerId = window.setInterval(() => {
            setResendSeconds((prev) => (prev > 1 ? prev - 1 : 0));
        }, 1000);

        return () => window.clearInterval(timerId);
    }, [resendSeconds]);

    const mapZodErrors = (error: z.ZodError): Partial<ErrorsForgotPasswordFormData> => {
        const nextErrors: Partial<ErrorsForgotPasswordFormData> = {};

        for (const issue of error.issues) {
            const field = issue.path[0] as keyof ErrorsForgotPasswordFormData | undefined;
            if (field && !nextErrors[field]) {
                nextErrors[field] = issue.message;
            }
        }

        return nextErrors;
    };

    // Очищає помилку конкретного поля при взаємодії користувача з ним
    const clearFieldError = (field: keyof ErrorsForgotPasswordFormData) => {
        setErrorsFormData((prev) => ({
            ...prev,
            [field]: undefined,
        }));
    };

    // Оновлює одне поле у formData зі збереженням типізації ключа і значення
    const updateField = <K extends keyof ForgotPasswordFormData>(
        field: K,
        value: ForgotPasswordFormData[K],
    ) => {
        setFormData((prev) => ({...prev, [field]: value}));
    };

    const handleSetStep = (handleStep:ResetPasswordStep) => {
        setStep(handleStep);
    }

    const handleSendCode = async () => {
        setErrors(undefined);
        try {
            await resetPasswordRequestCode(formData.email).unwrap();
            setResendSeconds(RESEND_TIMEOUT_SECONDS);
        } catch (err) {
                const data = (
                    err as { data?: { message?: string | string[]; error?: string } }
                )?.data;
                const message = Array.isArray(data?.message)
                    ? data.message[0]
                    : data?.message || data?.error || t("forgotPassword.errors.sendCodeFailed");

                setErrors(message);
                setShakeKey((prev) => prev + 1);
                return false;
        }
        return true;
    }

    const handleResetPassword = async () => {
        setErrors(undefined);
        try {
            await resetPassword({ email:formData.email, code:formData.code, newPassword:formData.newPassword, rememberMe: rememberMe} ).unwrap();
        } catch (err) {
            const data = (
                err as { data?: { message?: string | string[]; error?: string } }
            )?.data;
            const message = Array.isArray(data?.message)
                ? data.message[0]
                : data?.message || data?.error || t("forgotPassword.errors.resetFailed");

            setErrors(message);
            setShakeKey((prev) => prev + 1);
            return false;
        }
        return true;
    }

    const handleNextStep = async (e: SyntheticEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (step === 1) {
            const result = step1Schema.safeParse({
                email: formData.email,
            });

            if (!result.success) {
                setErrorsFormData((prev) => ({
                    ...prev,
                    email: undefined,
                    ...mapZodErrors(result.error),
                }));
                setShakeKey((prev) => prev + 1);
                return;
            }

            setErrorsFormData((prev) => ({
                ...prev,
                email: undefined,
            }));

            const isSent = await handleSendCode();
            if (isSent)
               handleSetStep(2);

            return;
        }

        if (step === 2) {
            const result = step2Schema.safeParse({
                code: formData.code,
            });

            if (!result.success) {
                setErrorsFormData((prev) => ({
                    ...prev,
                    code: undefined,
                    ...mapZodErrors(result.error),
                }));
                setShakeKey((prev) => prev + 1);
                return;
            }

            handleSetStep(3);
            return;
        }

        if (step === 3) {
            const result = step3Schema.safeParse({
                newPassword: formData.newPassword,
                confirmPassword: formData.confirmPassword,
            });

            if (!result.success) {
                setErrorsFormData((prev) => ({
                    ...prev,
                    newPassword: undefined,
                    confirmPassword: undefined,
                    ...mapZodErrors(result.error),
                }));
                setShakeKey((prev) => prev + 1);
                return;
            }

            const isReset = await handleResetPassword();
            if (isReset)
                handleSetStep(4);

            return;
        }

        if (step === 4) {
            return;
        }
    };

    // Функції переміщення кроку вперед та назад для комфортного тестування
    // const handlePrevStep = () => {
    //     setStep((prev) => (prev > 1 ? ((prev - 1) as ResetPasswordStep) : prev));
    // };
    //
    // const handleNexStep = () => {
    //     setStep((prev) => (prev < 4 ? ((prev + 1) as ResetPasswordStep) : prev));
    // };

    return (
        <div className="flex flex-1 flex-col">
            {step === 1 && (
                <div className="flex flex-1 flex-col">
                    <h2 className="text-center text-xl font-medium tracking-tight">
                        В{t("forgotPassword.step1.title")}
                    </h2>

                    <form
                        id="reset-password-1"
                        onSubmit={handleNextStep}
                        noValidate
                        className="mt-6 flex flex-1 flex-col"
                    >
                        <Input
                            label="Електронна пошта"
                            type="email"
                            autoComplete="email"
                            required
                            helperText={"Введіть електронну пошту, прив'язану до акаунту — ми надішлемо код для відновлення доступу."}
                            value={formData.email}
                            onChange={(e) => {
                                updateField("email", e.target.value);
                                clearFieldError("email")
                            }}
                            error={errorsFormData.email}
                            shakeKey={shakeKey}
                        />
                    </form>
                </div>

            )}

            {step === 2 && (
                <div className="flex flex-1 flex-col">
                    <h2 className="text-center text-xl font-medium tracking-tight">
                        {t("forgotPassword.step2.title")}
                    </h2>

                    <form
                        id="reset-password-2"
                        onSubmit={handleNextStep}
                        noValidate
                        className="mt-6 flex flex-1 flex-col"
                    >
                        <CodeInput
                            label={t("forgotPassword.step2.codeLabel")}
                            helperText={formData.email ? t("forgotPassword.step2.codeHelperWithEmail", { email: formData.email }) : t("forgotPassword.step2.codeHelperGeneric")}
                            value={formData.code}
                            onChange={(e) => {
                                updateField("code", e);
                                clearFieldError("code")
                                setErrors(undefined);
                            }}
                            error={errorsFormData.code}
                            shakeKey={shakeKey}
                        />

                        <div className="mt-4 text-xs font-medium">
                            <button
                                type="button"
                                disabled={resendSeconds > 0}
                                onClick={() => handleSendCode()}
                                className={`${resendSeconds <= 0 && !isCodeSending && "cursor-pointer hover:text-gray-800 hover:underline"} text-gray-600 transition disabled:no-underline`}
                            >
                                {resendSeconds > 0 ? (
                                    <span className="text-xs text-gray-500">
                                        {t("forgotPassword.resend.countdown", { seconds: resendSeconds })}
                                    </span>) : (
                                    <>
                                        <span>{isCodeSending ? t("forgotPassword.resend.sending") : t("forgotPassword.resend.action")}</span>
                                    </>)}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {step === 3 && (
                <div className="flex flex-1 flex-col">
                    <h2 className="text-center text-xl font-medium tracking-tight">
                        Створіть новий пароль
                    </h2>

                    <form
                        id="reset-password-3"
                        onSubmit={handleNextStep}
                        noValidate
                        className="mt-6 flex flex-1 flex-col"
                    >
                        <Input
                            label="Новий пароль"
                            type={showPassword ? "text" : "password"}
                            autoComplete="new-password"
                            helperText="Пароль має містити мінімум 8 символів"
                            value={formData.newPassword}
                            onChange={(e) => {
                                updateField("newPassword", e.target.value)
                                clearFieldError("newPassword")
                                setErrors(undefined);
                            }}
                            error={errorsFormData.newPassword}
                            shakeKey={shakeKey}
                            isPassword={true}
                            showPassword={showPassword}
                            setShowPassword={setShowPassword}
                        />

                        <Input
                            containerClassName="mt-4"
                            label="Підтвердити пароль"
                            type={showConfirmPassword ? "text" : "password"}
                            autoComplete="new-password"
                            value={formData.confirmPassword}
                            onChange={(e) => {
                                updateField("confirmPassword", e.target.value)
                                clearFieldError("confirmPassword")
                                setErrors(undefined);
                            }}
                            error={errorsFormData.confirmPassword}
                            shakeKey={shakeKey}
                            isPassword={true}
                            showPassword={showConfirmPassword}
                            setShowPassword={setShowConfirmPassword}
                        />

                        <CheckboxField
                            containerClassName="mt-4 font-medium"
                            label="Запам'ятати мене"
                            checked={rememberMe}
                            onChange={(e) =>
                                setRememberMe(e.target.checked)
                            }
                        />
                    </form>
                </div>
            )}

            {step === 4 && (
                <div className="flex flex-1 flex-col">
                    <div className="my-auto">
                        <h2 className="text-center text-xl font-medium tracking-tight">
                            Пароль успішно оновлено
                        </h2>
                    </div>
                </div>
            )}

            {/*Якщо запит повернув помилку вона буде відображена в цьому блоці*/}
            {errors && (
                <>
                    <p
                        role="alert"
                        className="mt-1.5 mb-5 text-center text-xs leading-snug text-red-500"
                    >
                        {errors}
                    </p>
                </>
            )}

            {/*Кнопки субміту на конкретні кнопки оновлення пароля*/}
            <div className={`${isAuthenticated && "mb-4"}`}>
                {step === 1 && (
                    <button
                        type="submit"
                        disabled={isCodeSending}
                        form={`reset-password-${step}`}
                        className={`mt-auto mb-10 flex h-11 w-full items-center justify-center rounded-full bg-olive px-5 text-sm font-medium text-white transition ${!isCodeSending && "cursor-pointer hover:bg-olive-light"} disabled:opacity-70`}
                    >
                        {isCodeSending && (
                            <span
                                aria-hidden="true"
                                className="h-4 w-4 me-2 animate-spin rounded-full border-2 border-white/30 border-t-white"
                            />
                        )}
                        <span>{isCodeSending ? "Надсилаємо код..." : "Надіслати код"}</span>
                    </button>
                )}

                {step === 2 && (
                    <button
                        type="submit"
                        form={`reset-password-${step}`}
                        className="mt-auto mb-10 flex h-11 w-full cursor-pointer items-center justify-center rounded-full bg-olive px-5 text-sm font-medium text-white transition hover:bg-olive-light"
                    >
                        Підтвердити
                    </button>
                )}

                {step === 3 && (
                    <div className="flex gap-px">
                        <button
                            type="button"
                            onClick={() => handleSetStep(2)}
                            className="flex h-11 w-full cursor-pointer items-center justify-center rounded-l-full bg-olive px-5 text-sm font-medium text-white transition hover:bg-olive-light"
                        >
                            Назад
                        </button>

                        <button
                            type="submit"
                            disabled={isResetingPassword}
                            form={`reset-password-${step}`}
                            className={`mt-auto mb-10 flex h-11 w-full items-center justify-center rounded-r-full bg-olive px-5 text-sm font-medium text-white transition ${!isResetingPassword && "cursor-pointer hover:bg-olive-light"} disabled:opacity-70`}
                        >
                            {isResetingPassword && (
                                <span
                                    aria-hidden="true"
                                    className="h-4 w-4 me-2 animate-spin rounded-full border-2 border-white/30 border-t-white"
                                />
                            )}
                            <span className="text-nowrap">{isResetingPassword ? "Оновлюємо пароль..." : "Оновити пароль"}</span>
                        </button>
                    </div>
                )}

                {step === 4 && (
                    <button
                        type="button"
                        onClick={onSuccess}
                        className="flex mb-10 h-11 w-full cursor-pointer items-center justify-center rounded-full bg-olive px-5 text-sm font-medium text-white transition hover:bg-olive-light"
                    >
                        Готово
                    </button>
                )}

                {/*Блок кнопок для комфортного тестування та переходу між кроками*/}
                {/*<div className="flex gap-px">*/}
                {/*    <button*/}
                {/*        type="button"*/}
                {/*        onClick={handlePrevStep}*/}
                {/*        className="flex h-11 w-full cursor-pointer items-center justify-center rounded-l-full bg-olive px-5 text-sm font-medium text-white transition hover:bg-olive-light"*/}
                {/*    >*/}
                {/*        Назад*/}
                {/*    </button>*/}

                {/*    <button*/}
                {/*        type="submit"*/}
                {/*        onClick={handleNexStep}*/}
                {/*        className="mt-auto flex h-11 w-full cursor-pointer items-center justify-center rounded-r-full bg-olive px-5 text-sm font-medium text-white transition hover:bg-olive-light"*/}
                {/*    >*/}
                {/*        Далі*/}
                {/*    </button>*/}
                {/*</div>*/}

                <StepDots totalSteps={4} currentStep={step} className={`${step === 4 && !isAuthenticated && 'mb-8'}`}/>
            </div>


            {step < 4 && !isAuthenticated && (
                <div className="mt-4 text-center text-xs font-medium">
                    <button
                        type="button"
                        onClick={onBackToLogin}
                        className="cursor-pointer text-gray-600 transition hover:text-gray-800 hover:underline"
                    >
                        Повернутися до входу
                    </button>
                </div>
            )}
        </div>
    );
};