import {type SyntheticEvent, useEffect, useMemo, useState} from "react";
import { Input } from "./ui/Input.tsx";
import { StepDots } from "./ui/StepDots.tsx";
import { CodeInput } from "./ui/CodeInput.tsx";
import { useAuth } from "../hooks/useAuth.ts";
import {useConfirmCodeMutation, useRequestCodeMutation} from "../apis/emailVerifacationApi.ts";
import {createEmailVerificationSchema} from "../validation/auth/emailVerificationSchema.ts";
import {z} from "zod";
import {useRefreshMutation} from "../apis/authApi.ts";
import { useTranslation } from "react-i18next";
type VerifyEmailStep = 1 | 2 | 3;

const TOTAL_STEPS: VerifyEmailStep = 3;
const RESEND_TIMEOUT_SECONDS = 60;

interface EmailVerificationFormProps {
    onSuccess: () => void;
    initialEmail?: string;
}

interface EmailVerificationFormData {
    email: string;
    code: string;
}

interface ErrorsEmailVerificationFormData {
    email: string | undefined;
    code: string | undefined;
}

const INITIAL_ERRORS_DATA: ErrorsEmailVerificationFormData = {
    email: undefined,
    code: undefined,
};

export const EmailVerificationForm = ({
                                          onSuccess,
                                          initialEmail = "",
                                      }: EmailVerificationFormProps) => {
    const { t } = useTranslation("auth");
    const { step1Schema, step2Schema } = useMemo(() => createEmailVerificationSchema(t), [t]);
    const [step, setStep] = useState<VerifyEmailStep>(1);
    const [shakeKey, setShakeKey] = useState(0);
    const [resendSeconds, setResendSeconds] = useState(0);
    const [formData, setFormData] = useState<EmailVerificationFormData>({ email: initialEmail, code: "" });
    const [errorsFormData, setErrorsFormData] = useState<ErrorsEmailVerificationFormData>(INITIAL_ERRORS_DATA);
    const [errors, setErrors] = useState<string | undefined>(undefined);

    const { isAuthenticated } = useAuth();
    const [requestCode, { isLoading: isCodeSending }] = useRequestCodeMutation();
    const [confirmCode, {isLoading: isVerifying}] = useConfirmCodeMutation();
    const [refresh] = useRefreshMutation();

    useEffect(() => {
        if (resendSeconds <= 0) return;

        const timerId = window.setInterval(() => {
            setResendSeconds((prev) => (prev > 1 ? prev - 1 : 0));
        }, 1000);

        return () => window.clearInterval(timerId);
    }, [resendSeconds]);

    const mapZodErrors = (
        error: z.ZodError,
    ): Partial<ErrorsEmailVerificationFormData> => {
        const nextErrors: Partial<ErrorsEmailVerificationFormData> = {};

        for (const issue of error.issues) {
            const field = issue.path[0] as keyof ErrorsEmailVerificationFormData | undefined;
            if (field && !nextErrors[field]) {
                nextErrors[field] = issue.message;
            }
        }

        return nextErrors;
    };

    const clearFieldError = (field: keyof ErrorsEmailVerificationFormData) => {
        setErrorsFormData((prev) => ({
            ...prev,
            [field]: undefined,
        }));
    };

    const updateField = <K extends keyof EmailVerificationFormData>(
        field: K,
        value: EmailVerificationFormData[K],
    ) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
    };

    const handleSendCode = async (): Promise<boolean> => {
        setErrors(undefined);
        try {
            await requestCode(formData.email).unwrap();
            setResendSeconds(RESEND_TIMEOUT_SECONDS);
            return true;
        } catch (err) {
            const data = (
                err as { data?: { message?: string | string[]; error?: string } }
            )?.data;
            const message = Array.isArray(data?.message)
                ? data.message[0]
                : data?.message || data?.error || t("emailVerification.errors.sendCodeFailed");

            setErrors(message);
            setShakeKey((prev) => prev + 1);
            return false;
        }
    };

    const handleVerifyCode = async (): Promise<boolean> => {
        setErrors(undefined);
        try {
            await confirmCode({
                email: formData.email,
                code: formData.code,
            }).unwrap();
            await refresh().unwrap();
            return true;
        } catch (err) {
            const data = (
                err as { data?: { message?: string | string[]; error?: string } }
            )?.data;
            const message = Array.isArray(data?.message)
                ? data.message[0]
                : data?.message || data?.error || t("emailVerification.errors.verifyFailed");

            setErrors(message);
            setShakeKey((prev) => prev + 1);
            return false;
        }
    };

    const handleSubmit = async (e: SyntheticEvent<HTMLFormElement>) => {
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
                email: undefined
            }));

            const isSent = await handleSendCode();
            if (isSent) {
                setStep(2);
            }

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

            setErrorsFormData((prev) => ({
                ...prev,
                code: undefined
            }));

            const isVerified = await handleVerifyCode();
            if (isVerified) {
                setStep(3);
            }
        }
    };

    return (
        <div className="flex flex-1 flex-col">
            {step === 1 && (
                <div className="flex flex-1 flex-col">
                    <h2 className="text-center text-xl font-medium tracking-tight">
                        {t("emailVerification.step1.title")}
                    </h2>

                    <form
                        id="verify-email-1"
                        onSubmit={handleSubmit}
                        noValidate
                        className="mt-6 flex flex-1 flex-col"
                    >
                        <Input
                            label={t("emailVerification.step1.emailLabel")}
                            type="email"
                            autoComplete="email"
                            required
                            helperText={t("emailVerification.step1.emailHelper")}
                            value={formData.email}
                            onChange={(e) => {
                                updateField("email", e.target.value);
                                clearFieldError("email");
                                setErrors(undefined);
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
                        {t("emailVerification.step2.title")}
                    </h2>

                    <form
                        id="verify-email-2"
                        onSubmit={handleSubmit}
                        noValidate
                        className="mt-6 flex flex-1 flex-col"
                    >
                        <CodeInput
                            label={t("emailVerification.step2.codeLabel")}
                            helperText={formData.email ? t("emailVerification.step2.codeHelperWithEmail", { email: formData.email }) : t("emailVerification.step2.codeHelperGeneric")}
                            value={formData.code}
                            onChange={(value) => {
                                updateField("code", value);
                                clearFieldError("code");
                                setErrors(undefined);
                            }}
                            error={errorsFormData.code}
                            shakeKey={shakeKey}
                        />

                        <div className="mt-4 flex items-center justify-between text-xs font-medium">
                            <button
                                type="button"
                                disabled={resendSeconds > 0 || isCodeSending}
                                onClick={() => void handleSendCode()}
                                className={`${resendSeconds <= 0 && !isCodeSending && "cursor-pointer hover:text-gray-800 hover:underline"} text-gray-600 transition disabled:no-underline`}
                            >
                                {resendSeconds > 0 ? (
                                    <span className="text-gray-500">
                                        {t("emailVerification.resend.countdown", { seconds: resendSeconds })}
                                    </span>
                                ) : (
                                    <span>
                                        {isCodeSending ? t("emailVerification.resend.sending") : t("emailVerification.resend.action")}
                                    </span>
                                )}
                            </button>

                            <button
                                type="button"
                                onClick={() => {
                                    setErrors(undefined);
                                    setStep(1);
                                }}
                                className="cursor-pointer text-gray-600 transition hover:text-gray-800 hover:underline"
                            >
                                {t("emailVerification.step2.changeEmail")}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {step === 3 && (
                <div className="flex flex-1 flex-col">
                    <div className="my-auto">
                        <h2 className="text-center text-xl font-medium tracking-tight">
                            {t("emailVerification.step3.title")}
                        </h2>
                    </div>
                </div>
            )}

            {errors && (
                <p
                    role="alert"
                    className="mt-1.5 mb-5 text-center text-xs leading-snug text-red-500"
                >
                    {errors}
                </p>
            )}

            <div className={`${isAuthenticated ? "mb-4" : ""}`}>
                {step === 1 && (
                    <button
                        type="submit"
                        disabled={resendSeconds > 0 || isCodeSending}
                        form="verify-email-1"
                        className={`${resendSeconds <= 0 && !isCodeSending && "cursor-pointer hover:bg-olive-light"} mt-auto mb-10 flex h-11 w-full items-center justify-center rounded-full bg-olive px-5 text-sm font-medium text-white transition  disabled:opacity-70`}
                    >
                        {isCodeSending && (
                            <span
                                aria-hidden="true"
                                className="me-2 h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white"
                            />
                        )}
                        {resendSeconds > 0 ? (
                            <span>
                                {t("emailVerification.resend.countdown", { seconds: resendSeconds })}
                            </span>
                        ) : (
                            <span>{isCodeSending ? t("emailVerification.resend.sending") : t("emailVerification.step1.submit")}</span>
                        )}

                    </button>
                )}

                {step === 2 && (
                    <button
                        type="submit"
                        disabled={isVerifying}
                        form="verify-email-2"
                        className={`mt-auto mb-10 flex h-11 w-full items-center justify-center rounded-full bg-olive px-5 text-sm font-medium text-white transition ${!isVerifying && "cursor-pointer hover:bg-olive-light"} disabled:opacity-70`}
                    >
                        {isVerifying && (
                            <span
                                aria-hidden="true"
                                className="me-2 h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white"
                            />
                        )}
                        <span>{isVerifying ? t("emailVerification.step2.verifying") : t("emailVerification.step2.submit")}</span>
                    </button>
                )}

                {step === 3 && (
                    <button
                        type="button"
                        onClick={onSuccess}
                        className="mb-10 flex h-11 w-full cursor-pointer items-center justify-center rounded-full bg-olive px-5 text-sm font-medium text-white transition hover:bg-olive-light"
                    >
                        {t("emailVerification.step3.done")}
                    </button>
                )}

                <StepDots totalSteps={TOTAL_STEPS}
                          currentStep={step}
                          className={`${step === TOTAL_STEPS && !isAuthenticated ? "mb-8" : ""}`}/>
            </div>
        </div>
    );
};