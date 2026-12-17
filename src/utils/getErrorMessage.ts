import { isAxiosError } from 'axios'

/** Formato do corpo de erro da WeatherAPI, ex.: { error: { code: 1006, message: "No matching location found." } } */
interface WeatherApiErrorBody {
    error?: {
        code: number
        message: string
    }
}

export function getErrorMessage(error: unknown): string {
    if (isAxiosError<WeatherApiErrorBody>(error)) {
        const apiMessage = error.response?.data?.error?.message

        if (apiMessage) {
            return apiMessage
        }

        if (!error.response) {
            return 'Could not reach the weather service. Check your connection.'
        }
    }

    return 'Something went wrong while loading the forecast.'
}
