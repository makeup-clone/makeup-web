import {z} from "zod";

export const step1Schema = z.object({
    email: z
        .string()
        .trim()
        .min(1, "Введіть електронну пошту")
        .email("Некоректний формат електронної пошти"),
});

export const step2Schema = z.object({
    code: z
        .string()
        .trim()
        .length(6, "Введіть 6-значний код підтвердження")
        .regex(/^\d{6}$/, "Код має складатися лише з 6 цифр"),
})

export const step3Schema = z.object({
    newPassword: z
        .string()
        .min(1, "Створіть пароль")
        .min(8, "Новий пароль має містити щонайменше 8 символів"),
    confirmPassword: z.string().min(1, "Підтвердіть новий пароль"),
})
    .refine((data) => data.newPassword === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Паролі не співпадають",
});