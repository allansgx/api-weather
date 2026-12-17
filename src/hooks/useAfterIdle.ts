import { useEffect, useState } from 'react'

/**
 * Vira `true` quando o navegador fica ocioso (ou após `timeout` ms).
 * Serve para adiar o que é decorativo e não pode competir com o conteúdo principal.
 */
export function useAfterIdle(timeout = 1500): boolean {
    const [isIdle, setIsIdle] = useState(false)

    useEffect(() => {
        if ('requestIdleCallback' in window) {
            const handle = window.requestIdleCallback(() => setIsIdle(true), { timeout })
            return () => window.cancelIdleCallback(handle)
        }

        const handle = setTimeout(() => setIsIdle(true), 200)
        return () => clearTimeout(handle)
    }, [timeout])

    return isIdle
}
