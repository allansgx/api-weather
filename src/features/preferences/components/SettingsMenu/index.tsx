import { useId, useState } from 'react'
import { Button, IconButton, Popover, ToggleButton, ToggleButtonGroup, Tooltip } from '@mui/material'
import TuneRoundedIcon from '@mui/icons-material/TuneRounded'
import InstallDesktopRoundedIcon from '@mui/icons-material/InstallDesktopRounded'
import { usePreferences, type Units } from '@/features/preferences/PreferencesContext'
import { useInstallPrompt } from '@/features/preferences/useInstallPrompt'
import type { Language } from '@/features/preferences/i18n/messages'
import styles from './styles.module.css'

interface SettingsMenuProps {
    buttonClassName?: string
}

export function SettingsMenu({ buttonClassName }: SettingsMenuProps) {
    const { units, setUnits, language, setLanguage, t } = usePreferences()
    const { canInstall, install } = useInstallPrompt()
    const [anchor, setAnchor] = useState<HTMLElement | null>(null)
    const popoverId = useId()
    const unitsLabelId = useId()
    const languageLabelId = useId()

    return (
        <>
            <Tooltip title={t('header.settings')}>
                <IconButton
                    className={buttonClassName}
                    onClick={(event) => setAnchor(event.currentTarget)}
                    aria-label={t('header.settings')}
                    aria-haspopup="dialog"
                    aria-expanded={anchor !== null}
                    aria-controls={anchor ? popoverId : undefined}
                >
                    <TuneRoundedIcon />
                </IconButton>
            </Tooltip>

            <Popover
                id={popoverId}
                open={anchor !== null}
                anchorEl={anchor}
                onClose={() => setAnchor(null)}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                slotProps={{ paper: { className: styles.paper } }}
            >
                <div className={styles.group}>
                    <span id={unitsLabelId} className={styles.label}>
                        {t('settings.units')}
                    </span>
                    <ToggleButtonGroup
                        value={units}
                        exclusive
                        fullWidth
                        size="small"
                        onChange={(_event, value: Units | null) => value && setUnits(value)}
                        aria-labelledby={unitsLabelId}
                    >
                        <ToggleButton value="metric">°C · km/h</ToggleButton>
                        <ToggleButton value="imperial">°F · mph</ToggleButton>
                    </ToggleButtonGroup>
                </div>

                <div className={styles.group}>
                    <span id={languageLabelId} className={styles.label}>
                        {t('settings.language')}
                    </span>
                    <ToggleButtonGroup
                        value={language}
                        exclusive
                        fullWidth
                        size="small"
                        onChange={(_event, value: Language | null) => value && setLanguage(value)}
                        aria-labelledby={languageLabelId}
                    >
                        <ToggleButton value="en" lang="en">
                            English
                        </ToggleButton>
                        <ToggleButton value="pt" lang="pt-BR">
                            Português
                        </ToggleButton>
                    </ToggleButtonGroup>
                </div>

                {canInstall && (
                    <Button
                        variant="outlined"
                        color="inherit"
                        startIcon={<InstallDesktopRoundedIcon />}
                        onClick={() => {
                            setAnchor(null)
                            void install()
                        }}
                    >
                        {t('settings.install')}
                    </Button>
                )}
            </Popover>
        </>
    )
}
