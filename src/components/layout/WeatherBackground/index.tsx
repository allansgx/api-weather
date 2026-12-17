import { AnimatePresence, motion } from 'motion/react'
import type { Scene } from '@/features/forecast/scenes'
import { useLottieAnimation } from '@/components/ui/LottieFile/useLottieAnimation'
import { LottieFile } from '@/components/ui/LottieFile'
import styles from './styles.module.css'

interface WeatherBackgroundProps {
    scene: Scene
}

/** Céu em tela cheia que muda conforme o tempo e a hora do dia, com transição suave. */
export function WeatherBackground({ scene }: WeatherBackgroundProps) {
    const sceneId = `${scene.kind}-${scene.isDay ? 'day' : 'night'}`
    const cloudAnimation = useLottieAnimation(scene.clouds ? 'cloud' : null)

    return (
        <div className={styles.root} aria-hidden="true">
            <AnimatePresence initial={false}>
                <motion.div
                    key={sceneId}
                    className={styles.layer}
                    style={{ background: scene.gradient }}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 1.2, ease: 'easeInOut' }}
                >
                    {scene.particles === 'stars' && <div className={styles.stars} />}
                    {scene.particles === 'rain' && <div className={styles.rain} />}
                    {scene.particles === 'snow' && <div className={styles.snow} />}
                    {scene.clouds && cloudAnimation !== null && (
                        <div className={styles.clouds}>
                            <LottieFile animationData={cloudAnimation} width="100%" height="100%" />
                        </div>
                    )}
                    {scene.kind === 'storm' && <div className={styles.lightning} />}
                </motion.div>
            </AnimatePresence>
            <div className={styles.vignette} />
        </div>
    )
}
