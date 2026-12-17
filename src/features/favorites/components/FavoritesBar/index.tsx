import StarRoundedIcon from '@mui/icons-material/StarRounded'
import { makeFavoriteId, useFavorites } from '@/features/favorites/FavoritesContext'
import { useLocationContext } from '@/features/location/LocationContext'
import { usePreferences } from '@/features/preferences/PreferencesContext'
import type { ForecastResponse } from '@/features/forecast/types'
import styles from './styles.module.css'

interface FavoritesBarProps {
    forecast: ForecastResponse | null
}

/** Atalhos para as cidades favoritas, logo abaixo do cabeçalho */
export function FavoritesBar({ forecast }: FavoritesBarProps) {
    const { favorites } = useFavorites()
    const { setLocation } = useLocationContext()
    const { t } = usePreferences()

    if (favorites.length === 0) return null

    const activeId = forecast ? makeFavoriteId(forecast.location.lat, forecast.location.lon) : null

    return (
        <nav className={styles.bar} aria-label={t('favorites.label')}>
            <StarRoundedIcon className={styles.icon} aria-hidden="true" />
            <ul className={styles.list}>
                {favorites.map((city) => (
                    <li key={city.id}>
                        <button
                            type="button"
                            className={`glass ${styles.chip}`}
                            aria-current={city.id === activeId ? 'location' : undefined}
                            onClick={() => setLocation({ query: city.query, label: city.label, shareable: true })}
                        >
                            {city.label}
                            {city.country && <span className={styles.country}>{city.country}</span>}
                        </button>
                    </li>
                ))}
            </ul>
        </nav>
    )
}
