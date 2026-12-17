import type { AnimationKey } from '@/features/forecast/scenes'
import { useLottieAnimation } from '@/components/ui/LottieFile/useLottieAnimation'
import { getIconUrl } from '@/features/forecast/utils/weather'
import { LottieFile } from '@/components/ui/LottieFile'

interface WeatherAnimationProps {
    animation: AnimationKey | null
    /** Ícone da API, usado enquanto a animação carrega ou quando não há animação */
    fallbackIcon: string
    label: string
    size?: number
}

export function WeatherAnimation({ animation, fallbackIcon, label, size = 160 }: WeatherAnimationProps) {
    const animationData = useLottieAnimation(animation)
    const fallbackImage = <img src={getIconUrl(fallbackIcon, 128)} alt="" width={size * 0.8} height={size * 0.8} />

    return (
        <div role="img" aria-label={label} style={{ width: size, height: size, display: 'grid', placeItems: 'center' }}>
            {animationData ? (
                <LottieFile
                    animationData={animationData}
                    width={size}
                    height={size}
                    fit="contain"
                    fallback={fallbackImage}
                />
            ) : (
                fallbackImage
            )}
        </div>
    )
}
