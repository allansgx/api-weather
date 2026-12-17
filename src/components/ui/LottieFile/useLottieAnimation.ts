import { useEffect, useState } from 'react'
import type { AnimationKey } from '@/features/forecast/scenes'

// Cada animação vira um chunk separado no build e só é baixada quando usada.
const loaders: Record<AnimationKey, () => Promise<{ default: unknown }>> = {
    sun: () => import('@/assets/lotties/sun.json'),
    moon: () => import('@/assets/lotties/moonclear.json'),
    'moon-clouds': () => import('@/assets/lotties/moonclouds.json'),
    cloud: () => import('@/assets/lotties/cloud.json'),
    'rain-day': () => import('@/assets/lotties/raincloudblue.json'),
    'rain-night': () => import('@/assets/lotties/raincloudgrey.json'),
    storm: () => import('@/assets/lotties/thunderstorm.json'),
}

/** Carrega o JSON de uma animação Lottie sob demanda. Retorna `null` enquanto carrega. */
export function useLottieAnimation(key: AnimationKey | null): unknown {
    const [loaded, setLoaded] = useState<{ key: AnimationKey; data: unknown } | null>(null)

    useEffect(() => {
        if (!key) return

        let ignore = false
        loaders[key]()
            .then((module) => {
                if (!ignore) setLoaded({ key, data: module.default })
            })
            .catch((error: unknown) => console.error('Falha ao carregar a animação:', error))

        return () => {
            ignore = true
        }
    }, [key])

    return key !== null && loaded?.key === key ? loaded.data : null
}
