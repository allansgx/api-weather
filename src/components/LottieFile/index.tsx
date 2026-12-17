import { useEffect, useRef } from 'react'
import Lottie, { type LottieRefCurrentProps } from 'lottie-react'

interface LottieFileProps {
    animationData: unknown
    isStopped?: boolean
    isPaused?: boolean
    height?: string | number
    width?: string | number
    /** `cover` preenche a área cortando as bordas; `contain` mostra a animação inteira */
    fit?: 'cover' | 'contain'
}

export function LottieFile({
    animationData,
    isStopped = false,
    isPaused = false,
    height = 80,
    width = 80,
    fit = 'cover',
}: LottieFileProps) {
    const lottieRef = useRef<LottieRefCurrentProps>(null)

    useEffect(() => {
        const animation = lottieRef.current
        if (!animation) return

        if (isStopped) animation.stop()
        else if (isPaused) animation.pause()
        else animation.play()
    }, [isStopped, isPaused])

    return (
        <Lottie
            lottieRef={lottieRef}
            animationData={animationData}
            loop
            autoplay={!isStopped && !isPaused}
            rendererSettings={{ preserveAspectRatio: fit === 'cover' ? 'xMidYMid slice' : 'xMidYMid meet' }}
            style={{ height, width }}
        />
    )
}
