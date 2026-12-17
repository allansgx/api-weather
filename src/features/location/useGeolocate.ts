import { useCallback, useEffect, useRef, useState } from 'react'
import { useLocationContext } from './LocationContext'
import { usePreferences } from '@/features/preferences/PreferencesContext'
import { fetchReverseGeocode } from './api/geocoding'

/** Localização aproximada pelo IP, usada quando o navegador não informa a posição */
const IP_LOCATION_QUERY = 'auto:ip'

/**
 * Descobre a posição do dispositivo e a define como localização atual.
 * Se o usuário negar a permissão (ou o navegador não suportar), usa a localização pelo IP.
 */
export function useGeolocate() {
    const { setLocation } = useLocationContext()
    const { language } = usePreferences()
    const [isLocating, setIsLocating] = useState(false)
    const isMounted = useRef(true)

    useEffect(() => {
        isMounted.current = true
        return () => {
            isMounted.current = false
        }
    }, [])

    const locate = useCallback(() => {
        const finish = (query: string, label?: string) => {
            if (!isMounted.current) return
            setLocation({ query, label })
            setIsLocating(false)
        }

        setIsLocating(true)

        if (!('geolocation' in navigator)) {
            finish(IP_LOCATION_QUERY)
            return
        }

        navigator.geolocation.getCurrentPosition(
            ({ coords }) => {
                const query = `${coords.latitude},${coords.longitude}`

                fetchReverseGeocode(coords.latitude, coords.longitude, language)
                    .then((data) => finish(query, data.features[0]?.properties.city))
                    .catch((error: unknown) => {
                        console.error('Falha ao identificar a cidade:', error)
                        finish(query)
                    })
            },
            () => finish(IP_LOCATION_QUERY),
            { timeout: 10_000, maximumAge: 10 * 60 * 1000 },
        )
    }, [setLocation, language])

    return { locate, isLocating }
}
