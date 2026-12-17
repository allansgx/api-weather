import { useEffect, useState } from 'react'
import { CircularProgress, IconButton, Tooltip } from '@mui/material'
import SearchIcon from '@mui/icons-material/Search'
import MyLocationIcon from '@mui/icons-material/MyLocation'
import WbSunnyIcon from '@mui/icons-material/WbSunnyRounded'
import { SearchDialog } from '../SearchDialog'
import styles from './styles.module.css'

const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform)

interface HeaderProps {
    onLocate: () => void
    isLocating: boolean
}

export function Header({ onLocate, isLocating }: HeaderProps) {
    const [isSearchOpen, setIsSearchOpen] = useState(false)

    // Ctrl+K (ou ⌘K) e "/" abrem a busca de qualquer lugar da página
    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            const target = event.target as HTMLElement | null
            const isTyping = target?.closest('input, textarea, [contenteditable="true"]')

            if ((event.key === 'k' && (event.ctrlKey || event.metaKey)) || (event.key === '/' && !isTyping)) {
                event.preventDefault()
                setIsSearchOpen(true)
            }
        }

        window.addEventListener('keydown', handleKeyDown)
        return () => window.removeEventListener('keydown', handleKeyDown)
    }, [])

    return (
        <header className={styles.header}>
            <div className={styles.brand}>
                <WbSunnyIcon className={styles.logo} />
                <span>Weather</span>
            </div>

            <div className={styles.actions}>
                <button type="button" className={`glass ${styles.searchTrigger}`} onClick={() => setIsSearchOpen(true)}>
                    <SearchIcon className={styles.searchIcon} />
                    <span className={styles.searchLabel}>Search for a city</span>
                    <kbd className={styles.shortcut}>{isMac ? '⌘K' : 'Ctrl K'}</kbd>
                </button>

                <Tooltip title="Use my location">
                    <span>
                        <IconButton
                            className={`glass ${styles.locateButton}`}
                            onClick={onLocate}
                            disabled={isLocating}
                            aria-label="Use my location"
                        >
                            {isLocating ? <CircularProgress size={18} color="inherit" /> : <MyLocationIcon />}
                        </IconButton>
                    </span>
                </Tooltip>
            </div>

            <SearchDialog open={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
        </header>
    )
}
