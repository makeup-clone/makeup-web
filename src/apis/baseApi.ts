import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import APP_ENV from "../env";
import type { BaseQueryFn, FetchArgs, FetchBaseQueryError } from "@reduxjs/toolkit/query";

// Базовий клієнт RTK Query: вказуємо префікс API і дозволяємо передачу/прийом HttpOnly cookies між портами
const rawBaseQuery = fetchBaseQuery({
    baseUrl: `${APP_ENV.API_BASE_URL}/api/`,
    credentials: "include",
});

// Спільний проміс поточного рефрешу (захист від гонки при паралельних 401 і ротації refresh_token)
let refreshPromise: Promise<boolean> | null = null;

// Запам'ятовуємо час (у мілісекундах), до якого заборонено знову смикати /auth/refresh,
// якщо попередня спроба оновити токен уже провалилася
let failedRefreshUntil = 0;

// Скільки мілісекунд чекаємо після невдалого refresh (тут 10 секунд = 10_000 мс)
const REFRESH_COOLDOWN_MS = 10_000;

async function refreshAccessToken(
    api: Parameters<BaseQueryFn>[1],
    extraOptions: Parameters<BaseQueryFn>[2]
): Promise<boolean> {
    // Якщо /auth/refresh нещодавно вже впав і пауза ще не спливла — навіть не пробуємо оновлювати токен
    if (Date.now() < failedRefreshUntil) {
        return false;
    }

    // Якщо рефреш ще не запущений — стартуємо один запит на оновлення токенів
    if (!refreshPromise) {
        refreshPromise = (async () => {
            const refreshResult = await rawBaseQuery(
                { url: "auth/refresh", method: "POST" },
                api,
                extraOptions
            );

            // Якщо оновлення токена не вдалося — ставимо паузу на 10 сек, щоб не спамити /auth/refresh
            if (refreshResult.error) {
                failedRefreshUntil = Date.now() + REFRESH_COOLDOWN_MS;
                return false;
            }

            // Якщо все ок — скидаємо паузу і повертаємо true
            failedRefreshUntil = 0;
            return true;
        })().finally(() => {
            // Очищаємо замок після завершення, щоб наступні рефреші в майбутньому працювали
            refreshPromise = null;
        });
    }

    // Усі запити, які прийшли під час активного рефрешу, чекають на той самий проміс
    return refreshPromise;
}

// Додаткові внутрішні налаштування для одного конкретного запиту
interface CustomExtraOptions {
    // Прапорець-мітка: true означає, що цей запит уже повторювали після оновлення токена
    _retriedAfterRefresh?: boolean;
}

const baseQueryWithReAuth: BaseQueryFn<
    string | FetchArgs,
    unknown,
    FetchBaseQueryError,
    CustomExtraOptions
> = async (args, api, extraOptions = {}) => {
    // Якщо оновлення токена вже йде — чекаємо його, щоб не відправити запит зі старим access_token
    if (refreshPromise) {
        await refreshPromise;
    }

    // Виконуємо початковий запит (наприклад, GET auth/profile)
    let result = await rawBaseQuery(args, api, extraOptions);

    // Нормалізуємо URL, щоб коректно перевірити, чи це не auth-ендпоінт
    // Додатково захищаємось через `?.` і `?? ''`, щоб не впасти, якщо url раптом відсутній
    const rawUrl = typeof args === "string" ? args : args?.url ?? "";
    const normalizedUrl = rawUrl.replace(/^\/+/, "").toLowerCase();

    // Для логіну, реєстрації, Google-входу та самого refresh авто-рефреш при 401 не запускаємо
    const isAuthEndpoint =
        normalizedUrl === "auth/login" ||
        normalizedUrl === "auth/register" ||
        normalizedUrl === "auth/googlelogin" ||
        normalizedUrl === "auth/refresh";

    // Якщо користувач успішно залогінився/зареєструвався — знімаємо паузу невдалого refresh
    if (
        !result.error &&
        (normalizedUrl === "auth/login" ||
            normalizedUrl === "auth/register" ||
            normalizedUrl === "auth/googlelogin")
    ) {
        failedRefreshUntil = 0;
    }

    // Перевіряємо, чи цей запит уже повторювався після refresh (щоб не зациклити повтор одного й того ж запиту)
    const alreadyRetried = Boolean(extraOptions?._retriedAfterRefresh);

    // Перевіряємо, чи не діє зараз 10-секундна пауза після невдалого refresh
    const isRefreshAllowed = Date.now() >= failedRefreshUntil;

    if (result.error?.status === 401 && !isAuthEndpoint && !alreadyRetried && isRefreshAllowed) {
        const refreshed = await refreshAccessToken(api, extraOptions);

        if (refreshed) {
            // Новий access_token уже в cookie — повторюємо початковий запит РІВНО один раз
            // і ставимо позначку _retriedAfterRefresh: true, щоб вдруге він уже не повторювався
            result = await rawBaseQuery(args, api, {
                ...extraOptions,
                _retriedAfterRefresh: true,
            });
        }
    }

    return result;
};

// Кореневий API для RTK Query: інші модулі підключають свої ендпоінти через injectEndpoints
export const baseApi = createApi({
    reducerPath: "baseApi",
    baseQuery: baseQueryWithReAuth,
    tagTypes: ["Auth", "Category", "Product", "Brand"],
    endpoints: () => ({}),
});