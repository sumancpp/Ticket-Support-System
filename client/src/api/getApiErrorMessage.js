export function getApiErrorMessage(error, fallback) {
    const responseMessage =
        error?.response?.data?.error?.message ||
        error?.response?.data?.message;

    if (responseMessage) {
        return responseMessage;
    }

    if (error?.request) {
        return "Cannot connect to the Help Desk API. Check that the backend is running and VITE_API_URL is correct.";
    }

    return fallback;
}
