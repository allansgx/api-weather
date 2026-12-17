import { lazy, Suspense, type ComponentProps, type ReactNode } from 'react'
import { useAfterIdle } from '@/hooks/useAfterIdle'

// O player (lottie-web) pesa ~80 kB e as animações são decorativas: só são baixadas
// quando o navegador fica ocioso, sem competir com o conteúdo principal
const LottiePlayer = lazy(() => import('./LottieFile').then((module) => ({ default: module.LottieFile })))

type LottieFileProps = ComponentProps<typeof LottiePlayer> & {
    /** Exibido enquanto o player não chega */
    fallback?: ReactNode
}

export function LottieFile({ fallback = null, ...props }: LottieFileProps) {
    const isIdle = useAfterIdle()

    if (!isIdle) return <>{fallback}</>

    return (
        <Suspense fallback={fallback}>
            <LottiePlayer {...props} />
        </Suspense>
    )
}
