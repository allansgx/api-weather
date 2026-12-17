import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { LOCALES, MESSAGES, type Language, type MessageKey } from '../i18n/messages'

export type Units = 'metric' | 'imperial'

interface Preferences {
    units: Units
    language: Language
}

type TranslationValues = Record<string, string | number>

interface PreferencesContextValue extends Preferences {
    setUnits: (units: Units) => void
    setLanguage: (language: Language) => void
    /** Locale do Intl para o idioma atual, ex.: "pt-BR" */
    locale: string
    t: (key: MessageKey, values?: TranslationValues) => string
}

const STORAGE_KEY = 'weather:preferences'

function detectDefaults(): Preferences {
    const browserLanguage = navigator.language.toLowerCase()

    return {
        language: browserLanguage.startsWith('pt') ? 'pt' : 'en',
        // Fahrenheit só onde ele é o padrão
        units: ['en-us', 'en-lr', 'my'].some((code) => browserLanguage === code) ? 'imperial' : 'metric',
    }
}

function loadPreferences(): Preferences {
    const defaults = detectDefaults()

    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') as Partial<Preferences>
        return {
            units: saved.units === 'imperial' || saved.units === 'metric' ? saved.units : defaults.units,
            language: saved.language === 'pt' || saved.language === 'en' ? saved.language : defaults.language,
        }
    } catch {
        return defaults
    }
}

const PreferencesContext = createContext<PreferencesContextValue | null>(null)

export function PreferencesProvider({ children }: { children: ReactNode }) {
    const [preferences, setPreferences] = useState<Preferences>(loadPreferences)

    useEffect(() => {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences))
        } catch {
            // Armazenamento indisponível (modo privado, cota cheia): segue só em memória
        }
        document.documentElement.lang = LOCALES[preferences.language]
    }, [preferences])

    const setUnits = useCallback((units: Units) => setPreferences((current) => ({ ...current, units })), [])
    const setLanguage = useCallback((language: Language) => setPreferences((current) => ({ ...current, language })), [])

    const t = useCallback(
        (key: MessageKey, values?: TranslationValues) => {
            const message = MESSAGES[preferences.language][key]
            if (!values) return message
            return message.replace(/\{(\w+)\}/g, (match, name: string) => String(values[name] ?? match))
        },
        [preferences.language],
    )

    const value = useMemo(
        () => ({ ...preferences, setUnits, setLanguage, locale: LOCALES[preferences.language], t }),
        [preferences, setUnits, setLanguage, t],
    )

    return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>
}

export function usePreferences(): PreferencesContextValue {
    const context = useContext(PreferencesContext)

    if (!context) {
        throw new Error('usePreferences deve ser usado dentro de um <PreferencesProvider>')
    }

    return context
}
