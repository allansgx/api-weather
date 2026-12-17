import { useEffect, useState } from 'react'
import { CircularProgress, IconButton, Tooltip } from '@mui/material'
import SearchIcon from '@mui/icons-material/Search'
import MyLocationIcon from '@mui/icons-material/MyLocation'
import WbSunnyIcon from '@mui/icons-material/WbSunnyRounded'
import { usePreferences } from '@/features/preferences/PreferencesContext'
import { SearchDialog } from '@/features/location/components/SearchDialog'
import { SettingsMenu } from '@/features/preferences/components/SettingsMenu'
import styles from './styles.module.css'

const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform)

interface HeaderProps {
    onLocate: () => void
    isLocating: boolean
}

export function Header({ onLocate, isLocating }: HeaderProps) {
    const [isSearchOpen, setIsSearchOpen] = useState(false)
    const { t } = usePreferences()

    // Ctrl+K (ou ⌘K) e "/" abrem a busca de qualquer lugar da página
    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            const isTyping =
                event.target instanceof Element &&
                event.target.closest('input, textarea, [contenteditable="true"]') !== null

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
                <span>{t('app.name')}</span>
            </div>

            <div className={styles.actions}>
                <button type="button" className={`glass ${styles.searchTrigger}`} onClick={() => setIsSearchOpen(true)}>
                    <SearchIcon className={styles.searchIcon} />
                    <span className={styles.searchLabel}>{t('header.search')}</span>
                    <kbd className={styles.shortcut}>{isMac ? '⌘K' : 'Ctrl K'}</kbd>
                </button>

                <Tooltip title={t('header.locate')}>
                    <span>
                        <IconButton
                            className={`glass ${styles.locateButton}`}
                            onClick={onLocate}
                            disabled={isLocating}
                            aria-label={t('header.locate')}
                        >
                            {isLocating ? <CircularProgress size={18} color="inherit" /> : <MyLocationIcon />}
                        </IconButton>
                    </span>
                </Tooltip>

                <SettingsMenu buttonClassName={`glass ${styles.locateButton}`} />
            </div>

            <SearchDialog open={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
        </header>
    )
}
