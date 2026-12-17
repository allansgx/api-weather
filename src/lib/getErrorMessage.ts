import { isAxiosError } from 'axios'
import type { MessageKey } from '@/features/preferences/i18n/messages'

/** Formato do corpo de erro da WeatherAPI, ex.: { error: { code: 1006, message: "No matching location found." } } */
interface WeatherApiErrorBody {
    error?: {
        code: number
        message: string
    }
}

/** Mensagem da API, quando houver (ela já vem no idioma pedido), ou uma chave de tradução genérica. */
export function getErrorMessage(error: unknown): { message: string } | { key: MessageKey } {
    if (isAxiosError<WeatherApiErrorBody>(error)) {
        const apiMessage = error.response?.data?.error?.message

        if (apiMessage) {
            return { message: apiMessage }
        }

        if (!error.response) {
            return { key: 'error.network' }
        }
    }

    return { key: 'error.generic' }
}
