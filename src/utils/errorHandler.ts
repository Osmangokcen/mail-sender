import { AxiosError } from "axios";

export const getErrorMessage = (error: unknown, defaultMessage: string = "Bir hata oluştu.", suppressValidation: boolean = false): string => {
    let errorMessage = defaultMessage;

    const axiosError = error as AxiosError<any>; // Type casting for AxiosError properties

    if (axiosError.response) {
        const data = axiosError.response.data;

        if (!suppressValidation && data?.errors && Array.isArray(data.errors) && data.errors.length > 0) {
            errorMessage = data.errors[0].detail;
        } else if (data?.message) {
            if (data.message.includes("JDBC") || data.message.includes("SQL") || data.message.length > 100) {
                errorMessage = defaultMessage;
            } else {
                errorMessage = data.message || defaultMessage;
            }
        } else if (typeof data === "string") {
            if (data.includes("JDBC") || data.includes("SQL") || data.length > 100) {
                errorMessage = defaultMessage;
            } else {
                errorMessage = data || defaultMessage;
            }
        } else {
            // Backend'den data geliyor ama message veya string değilse (örn. boş obje, belirsiz tip vb.)
            errorMessage = defaultMessage;
        }
    } else if (axiosError.request) {
        errorMessage = "Sunucuya erişilemiyor. (Network Error)";
    } else if (axiosError.message) {
        errorMessage = defaultMessage;
    }

    return errorMessage;
};
