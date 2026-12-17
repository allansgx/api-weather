import type { AnimationKey } from '../../theme/scenes'
import { useLottieAnimation } from '../../hooks/useLottieAnimation'
import { getIconUrl } from '../../utils/weather'
import { LottieFile } from '../LottieFile'

interface WeatherAnimationProps {
    animation: AnimationKey | null
    /** Ícone da API, usado enquanto a animação carrega ou quando não há animação */
    fallbackIcon: string
    label: string
    size?: number
}

export function WeatherAnimation({ animation, fallbackIcon, label, size = 160 }: WeatherAnimationProps) {
    const animationData = useLottieAnimation(animation)

    return (
        <div role="img" aria-label={label} style={{ width: size, height: size, display: 'grid', placeItems: 'center' }}>
            {animationData ? (
                <LottieFile animationData={animationData} width={size} height={size} fit="contain" />
            ) : (
                <img src={getIconUrl(fallbackIcon, 128)} alt="" width={size * 0.8} height={size * 0.8} />
            )}
        </div>
    )
}
