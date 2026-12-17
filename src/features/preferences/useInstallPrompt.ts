import { useCallback, useEffect, useState } from 'react'

/** Evento do Chrome/Edge que permite mostrar o convite de instalação do PWA (ainda fora do lib.dom) */
interface BeforeInstallPromptEvent extends Event {
    prompt: () => Promise<void>
    userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

/**
 * Guarda o convite de instalação do navegador para mostrá-lo num botão próprio.
 * `canInstall` fica `false` em navegadores sem suporte ou quando o app já está instalado.
 */
export function useInstallPrompt() {
    const [promptEvent, setPromptEvent] = useState<BeforeInstallPromptEvent | null>(null)

    useEffect(() => {
        const handleBeforeInstall = (event: Event) => {
            event.preventDefault()
            setPromptEvent(event as BeforeInstallPromptEvent)
        }
        const handleInstalled = () => setPromptEvent(null)

        window.addEventListener('beforeinstallprompt', handleBeforeInstall)
        window.addEventListener('appinstalled', handleInstalled)
        return () => {
            window.removeEventListener('beforeinstallprompt', handleBeforeInstall)
            window.removeEventListener('appinstalled', handleInstalled)
        }
    }, [])

    const install = useCallback(async () => {
        if (!promptEvent) return
        await promptEvent.prompt()
        await promptEvent.userChoice
        // O mesmo evento não pode ser usado duas vezes
        setPromptEvent(null)
    }, [promptEvent])

    return { canInstall: promptEvent !== null, install }
}
