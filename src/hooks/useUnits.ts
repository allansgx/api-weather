import { useMemo } from 'react'
import { usePreferences } from '../contexts/PreferencesContext'

/**
 * Converte e formata os valores da API (sempre lidos em unidades métricas)
 * para as unidades escolhidas pelo usuário, no formato numérico do idioma.
 */
export function useUnits() {
    const { units, locale } = usePreferences()

    return useMemo(() => {
        const imperial = units === 'imperial'
        const number = (value: number, fractionDigits = 0) =>
            new Intl.NumberFormat(locale, {
                minimumFractionDigits: fractionDigits,
                maximumFractionDigits: fractionDigits,
            }).format(value)

        /** °C -> unidade escolhida, sem arredondar */
        const toTemp = (celsius: number) => (imperial ? (celsius * 9) / 5 + 32 : celsius)

        return {
            units,
            tempUnit: imperial ? '°F' : '°C',
            toTemp,
            /** 26.7 °C -> "27°" (ou "80°" em Fahrenheit) */
            formatTemp: (celsius: number) => `${Math.round(toTemp(celsius))}°`,

            speedUnit: imperial ? 'mph' : 'km/h',
            formatSpeed: (kph: number) => number(imperial ? kph / 1.609344 : kph),

            precipitationUnit: imperial ? 'in' : 'mm',
            formatPrecipitation: (mm: number) => (imperial ? number(mm / 25.4, 2) : number(mm, 1)),

            distanceUnit: imperial ? 'mi' : 'km',
            formatDistance: (km: number) => number(imperial ? km / 1.609344 : km),

            pressureUnit: imperial ? 'inHg' : 'hPa',
            formatPressure: (mb: number) => (imperial ? number(mb * 0.02953, 2) : number(mb)),

            formatNumber: number,
        }
    }, [units, locale])
}
