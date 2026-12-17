import { useEffect, useRef, useState } from 'react'

/**
 * Vira `true` (e continua) quando o elemento chega perto da área visível.
 * Serve para só carregar o que está abaixo da dobra quando o usuário vai chegar nele.
 */
export function useInView<T extends Element>(rootMargin = '400px') {
    const ref = useRef<T>(null)
    const [isInView, setIsInView] = useState(() => typeof IntersectionObserver === 'undefined')

    useEffect(() => {
        const element = ref.current
        if (isInView || !element) return

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry?.isIntersecting) {
                    setIsInView(true)
                    observer.disconnect()
                }
            },
            { rootMargin },
        )
        observer.observe(element)
        return () => observer.disconnect()
    }, [isInView, rootMargin])

    return { ref, isInView }
}
