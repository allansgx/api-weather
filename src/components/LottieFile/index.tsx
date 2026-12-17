import { useEffect, useRef } from 'react'
import Lottie, { type LottieRefCurrentProps } from 'lottie-react'

interface LottieFileProps {
    animationData: unknown
    isStopped?: boolean
    isPaused?: boolean
    height?: string | number
    width?: string | number
}

export function LottieFile({ animationData, isStopped = false, isPaused = false, height = 80, width = 80 }: LottieFileProps) {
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
            rendererSettings={{ preserveAspectRatio: 'xMidYMid slice' }}
            style={{ height, width }}
        />
    )
}
