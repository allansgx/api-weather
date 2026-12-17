import { useEffect, useId, useState, type KeyboardEvent } from 'react'
import { CircularProgress, Dialog } from '@mui/material'
import SearchIcon from '@mui/icons-material/Search'
import PlaceOutlinedIcon from '@mui/icons-material/PlaceOutlined'
import StarRoundedIcon from '@mui/icons-material/StarRounded'
import { useRequestCompleteLocation } from '../../hooks/Request/useRequestCompleteLocation'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import { useLocationContext } from '../../contexts/LocationContext'
import { useFavorites } from '../../contexts/FavoritesContext'
import { usePreferences } from '../../contexts/PreferencesContext'
import type { GeoapifyPlace } from '../../types/geoapify'
import styles from './styles.module.css'

const MIN_SEARCH_LENGTH = 2
const SEARCH_DEBOUNCE_MS = 300

/** Item exibido na lista: resultado da busca ou cidade favorita */
interface Option {
    id: string
    name: string
    details: string
    badge?: string
    isFavorite: boolean
    query: string
}

function placeName(place: GeoapifyPlace): string {
    return place.city ?? place.formatted.split(',')[0] ?? place.formatted
}

function toOption(place: GeoapifyPlace): Option {
    return {
        id: place.place_id,
        name: placeName(place),
        details: [place.state, place.country].filter(Boolean).join(', '),
        badge: place.country_code?.toUpperCase(),
        isFavorite: false,
        query: `${place.lat},${place.lon}`,
    }
}

interface SearchDialogProps {
    open: boolean
    onClose: () => void
}

export function SearchDialog({ open, onClose }: SearchDialogProps) {
    const { setLocation } = useLocationContext()
    const { favorites } = useFavorites()
    const { language, t } = usePreferences()
    const { getCompleteLocation } = useRequestCompleteLocation()
    const listboxId = useId()

    const [query, setQuery] = useState('')
    const [results, setResults] = useState<GeoapifyPlace[]>([])
    const [activeIndex, setActiveIndex] = useState(0)
    const [isSearching, setIsSearching] = useState(false)

    const searchText = useDebouncedValue(query.trim(), SEARCH_DEBOUNCE_MS)
    const trimmedQuery = query.trim()
    const isSearchMode = trimmedQuery.length >= MIN_SEARCH_LENGTH

    useEffect(() => {
        if (searchText.length < MIN_SEARCH_LENGTH) {
            setResults([])
            setIsSearching(false)
            return
        }

        let ignore = false
        setIsSearching(true)

        getCompleteLocation(searchText, language)
            .then((data) => {
                if (ignore) return
                setResults(data.results ?? [])
                setActiveIndex(0)
            })
            .catch((error: unknown) => {
                console.error('Falha ao buscar sugestões de cidades:', error)
                if (!ignore) setResults([])
            })
            .finally(() => {
                if (!ignore) setIsSearching(false)
            })

        return () => {
            ignore = true
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [searchText, language])

    // Campo vazio: mostra as favoritas para troca rápida pelo teclado
    const options: Option[] = isSearchMode
        ? results.map(toOption)
        : favorites.map((city) => ({
              id: city.id,
              name: city.label,
              details: city.country ?? '',
              isFavorite: true,
              query: city.query,
          }))

    const handleClose = () => {
        onClose()
        setQuery('')
        setResults([])
        setActiveIndex(0)
    }

    const selectOption = (option: Option) => {
        setLocation({ query: option.query, label: option.name, shareable: true })
        handleClose()
    }

    const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
        if (event.key === 'ArrowDown' && options.length > 0) {
            event.preventDefault()
            setActiveIndex((index) => (index + 1) % options.length)
        } else if (event.key === 'ArrowUp' && options.length > 0) {
            event.preventDefault()
            setActiveIndex((index) => (index - 1 + options.length) % options.length)
        } else if (event.key === 'Enter') {
            event.preventDefault()
            const option = options[activeIndex]
            if (option) selectOption(option)
        }
    }

    const showEmpty = !isSearching && isSearchMode && results.length === 0 && trimmedQuery === searchText

    return (
        <Dialog
            open={open}
            onClose={handleClose}
            fullWidth
            maxWidth="sm"
            PaperProps={{ className: styles.paper }}
            slotProps={{ backdrop: { className: styles.backdrop } }}
            sx={{ '& .MuiDialog-container': { alignItems: 'flex-start' } }}
            aria-label={t('search.label')}
        >
            <div className={styles.inputRow}>
                <SearchIcon className={styles.inputIcon} />
                <input
                    autoFocus
                    className={styles.input}
                    placeholder={t('search.placeholder')}
                    value={query}
                    onChange={(event) => {
                        setQuery(event.target.value)
                        setActiveIndex(0)
                    }}
                    onKeyDown={handleKeyDown}
                    role="combobox"
                    aria-expanded={options.length > 0}
                    aria-controls={listboxId}
                    aria-autocomplete="list"
                    aria-activedescendant={options[activeIndex] ? `${listboxId}-${activeIndex}` : undefined}
                    autoComplete="off"
                    spellCheck={false}
                />
                {isSearching && <CircularProgress size={18} color="inherit" />}
                <kbd>Esc</kbd>
            </div>

            {!isSearchMode && options.length > 0 && <p className={styles.sectionTitle}>{t('search.favorites')}</p>}

            <ul
                id={listboxId}
                role="listbox"
                className={styles.results}
                aria-label={isSearchMode ? t('search.results') : t('search.favorites')}
            >
                {options.map((option, index) => (
                    <li
                        key={option.id}
                        id={`${listboxId}-${index}`}
                        role="option"
                        aria-selected={index === activeIndex}
                        className={styles.result}
                        onMouseEnter={() => setActiveIndex(index)}
                        onClick={() => selectOption(option)}
                    >
                        {/* Código do país em vez de emoji de bandeira, que o Windows não desenha */}
                        <span className={styles.country} aria-hidden="true">
                            {option.isFavorite ? (
                                <StarRoundedIcon className={styles.star} />
                            ) : (
                                option.badge ?? <PlaceOutlinedIcon />
                            )}
                        </span>
                        <span className={styles.resultText}>
                            <span className={styles.resultName}>{option.name}</span>
                            {option.details && <span className={styles.resultDetails}>{option.details}</span>}
                        </span>
                    </li>
                ))}
            </ul>

            {!isSearchMode && <p className={styles.hint}>{t('search.hint', { min: MIN_SEARCH_LENGTH })}</p>}
            {showEmpty && <p className={styles.hint}>{t('search.empty', { query: searchText })}</p>}
        </Dialog>
    )
}
