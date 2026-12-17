import { useEffect, useId, useState, type KeyboardEvent } from 'react'
import { CircularProgress, Dialog } from '@mui/material'
import SearchIcon from '@mui/icons-material/Search'
import PlaceOutlinedIcon from '@mui/icons-material/PlaceOutlined'
import { useRequestCompleteLocation } from '../../hooks/Request/useRequestCompleteLocation'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import { useLocationContext } from '../../contexts/LocationContext'
import type { GeoapifyPlace } from '../../types/geoapify'
import styles from './styles.module.css'

const MIN_SEARCH_LENGTH = 2
const SEARCH_DEBOUNCE_MS = 300

function placeName(place: GeoapifyPlace): string {
    return place.city ?? place.formatted.split(',')[0] ?? place.formatted
}

function placeDetails(place: GeoapifyPlace): string {
    return [place.state, place.country].filter(Boolean).join(', ')
}

interface SearchDialogProps {
    open: boolean
    onClose: () => void
}

export function SearchDialog({ open, onClose }: SearchDialogProps) {
    const { setLocation } = useLocationContext()
    const { getCompleteLocation } = useRequestCompleteLocation()
    const listboxId = useId()

    const [query, setQuery] = useState('')
    const [results, setResults] = useState<GeoapifyPlace[]>([])
    const [activeIndex, setActiveIndex] = useState(0)
    const [isSearching, setIsSearching] = useState(false)

    const searchText = useDebouncedValue(query.trim(), SEARCH_DEBOUNCE_MS)

    useEffect(() => {
        if (searchText.length < MIN_SEARCH_LENGTH) {
            setResults([])
            setIsSearching(false)
            return
        }

        let ignore = false
        setIsSearching(true)

        getCompleteLocation(searchText)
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
    }, [searchText])

    const handleClose = () => {
        onClose()
        setQuery('')
        setResults([])
    }

    const selectPlace = (place: GeoapifyPlace) => {
        setLocation({ query: `${place.lat},${place.lon}`, label: placeName(place), shareable: true })
        handleClose()
    }

    const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
        if (event.key === 'ArrowDown' && results.length > 0) {
            event.preventDefault()
            setActiveIndex((index) => (index + 1) % results.length)
        } else if (event.key === 'ArrowUp' && results.length > 0) {
            event.preventDefault()
            setActiveIndex((index) => (index - 1 + results.length) % results.length)
        } else if (event.key === 'Enter') {
            event.preventDefault()
            const place = results[activeIndex]
            if (place) selectPlace(place)
        }
    }

    const trimmedQuery = query.trim()
    const showEmpty = !isSearching && searchText.length >= MIN_SEARCH_LENGTH && results.length === 0 && trimmedQuery === searchText

    return (
        <Dialog
            open={open}
            onClose={handleClose}
            fullWidth
            maxWidth="sm"
            PaperProps={{ className: styles.paper }}
            slotProps={{ backdrop: { className: styles.backdrop } }}
            sx={{ '& .MuiDialog-container': { alignItems: 'flex-start' } }}
            aria-label="Search for a city"
        >
            <div className={styles.inputRow}>
                <SearchIcon className={styles.inputIcon} />
                <input
                    autoFocus
                    className={styles.input}
                    placeholder="Search for a city…"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    onKeyDown={handleKeyDown}
                    role="combobox"
                    aria-expanded={results.length > 0}
                    aria-controls={listboxId}
                    aria-autocomplete="list"
                    aria-activedescendant={results[activeIndex] ? `${listboxId}-${activeIndex}` : undefined}
                    autoComplete="off"
                    spellCheck={false}
                />
                {isSearching && <CircularProgress size={18} color="inherit" />}
                <kbd>Esc</kbd>
            </div>

            <ul id={listboxId} role="listbox" className={styles.results} aria-label="Cities">
                {results.map((place, index) => (
                    <li
                        key={place.place_id}
                        id={`${listboxId}-${index}`}
                        role="option"
                        aria-selected={index === activeIndex}
                        className={styles.result}
                        onMouseEnter={() => setActiveIndex(index)}
                        onClick={() => selectPlace(place)}
                    >
                        {/* Código do país em vez de emoji de bandeira, que o Windows não desenha */}
                        <span className={styles.country} aria-hidden="true">
                            {place.country_code?.toUpperCase() ?? <PlaceOutlinedIcon />}
                        </span>
                        <span className={styles.resultText}>
                            <span className={styles.resultName}>{placeName(place)}</span>
                            <span className={styles.resultDetails}>{placeDetails(place)}</span>
                        </span>
                    </li>
                ))}
            </ul>

            {trimmedQuery.length < MIN_SEARCH_LENGTH && (
                <p className={styles.hint}>
                    Type at least {MIN_SEARCH_LENGTH} letters. Use <kbd>↑</kbd> <kbd>↓</kbd> to move and <kbd>Enter</kbd> to
                    choose.
                </p>
            )}
            {showEmpty && <p className={styles.hint}>No cities found for “{searchText}”.</p>}
        </Dialog>
    )
}
