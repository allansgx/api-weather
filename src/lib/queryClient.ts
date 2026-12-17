import { QueryClient } from '@tanstack/react-query'
import { isAxiosError } from 'axios'

/** Erros 4xx (cidade inexistente, chave inválida, cota) não mudam ao tentar de novo */
function shouldRetry(failureCount: number, error: unknown): boolean {
    if (isAxiosError(error) && error.response && error.response.status < 500) return false
    return failureCount < 2
}

export const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            retry: shouldRetry,
            // A previsão muda devagar: evita refazer a chamada ao voltar para uma cidade vista há pouco
            staleTime: 5 * 60 * 1000,
            gcTime: 30 * 60 * 1000,
            refetchOnWindowFocus: false,
        },
    },
})
