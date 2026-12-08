// Дістає текст помилки з відповіді API: { message } або ValidationProblemDetails { errors }
export const getApiErrorMessage = (err: unknown, fallback: string): string => {
    const data = (err as {
        data?: { message?: string | string[]; error?: string; title?: string; errors?: Record<string, string[]> };
    })?.data;

    if (!data) return fallback;
    if (Array.isArray(data.message)) return data.message[0] ?? fallback;
    if (data.message) return data.message;
    if (data.errors) {
        const first = Object.values(data.errors).flat()[0];
        if (first) return first;
    }
    return data.error || data.title || fallback;
};
