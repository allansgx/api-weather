// Mapeia a condição do tempo (código da WeatherAPI + dia/noite) para o visual da tela.
// Lista de códigos: https://www.weatherapi.com/docs/weather_conditions.json

export type SceneKind = 'clear' | 'partly-cloudy' | 'cloudy' | 'fog' | 'rain' | 'storm' | 'snow'

/** `cloud` é usada só como nuvens de fundo */
export type AnimationKey = 'sun' | 'moon' | 'moon-clouds' | 'cloud' | 'rain-day' | 'rain-night' | 'storm'

export interface Scene {
    kind: SceneKind
    isDay: boolean
    /** Gradiente do céu, de cima para baixo */
    gradient: string
    particles: 'rain' | 'snow' | 'stars' | 'none'
    /** Nuvens animadas ao fundo */
    clouds: boolean
    /** Animação Lottie do destaque principal. `null` usa o ícone da API. */
    animation: AnimationKey | null
}

const STORM_CODES = new Set([1087, 1273, 1276, 1279, 1282])
// 1036 ("Smoky haze") não está na lista oficial, mas a API retorna
const FOG_CODES = new Set([1030, 1036, 1135, 1147])
const RAIN_CODES = new Set([
    1063, 1072, 1150, 1153, 1168, 1171, 1180, 1183, 1186, 1189, 1192, 1195, 1198, 1201, 1240, 1243, 1246,
])
const SNOW_CODES = new Set([
    1066, 1069, 1114, 1117, 1204, 1207, 1210, 1213, 1216, 1219, 1222, 1225, 1237, 1249, 1252, 1255, 1258, 1261, 1264,
])

export function getSceneKind(code: number): SceneKind {
    if (code === 1000) return 'clear'
    if (code === 1003) return 'partly-cloudy'
    if (code === 1006 || code === 1009) return 'cloudy'
    if (FOG_CODES.has(code)) return 'fog'
    if (STORM_CODES.has(code)) return 'storm'
    if (SNOW_CODES.has(code)) return 'snow'
    if (RAIN_CODES.has(code)) return 'rain'
    // Código desconhecido: nublado é a opção visual mais neutra
    return 'cloudy'
}

const sky = (top: string, middle: string, bottom: string) =>
    `linear-gradient(180deg, ${top} 0%, ${middle} 55%, ${bottom} 100%)`

// Tons escolhidos para manter texto branco legível em cima do gradiente.
const GRADIENTS: Record<SceneKind, { day: string; night: string }> = {
    clear: { day: sky('#1b5fb8', '#3d8bdb', '#6fb0e6'), night: sky('#070b1f', '#141d45', '#2a3570') },
    'partly-cloudy': { day: sky('#2a62a3', '#5384bb', '#86a9cf'), night: sky('#0d1430', '#1f2a4d', '#36426a') },
    cloudy: { day: sky('#4a5b70', '#6a7c91', '#8d9db0'), night: sky('#141a24', '#252e3b', '#3a4453') },
    fog: { day: sky('#5c6b78', '#7f8d99', '#9eaab4'), night: sky('#1b2027', '#2d343d', '#434b55') },
    rain: { day: sky('#2e4256', '#4a6076', '#687e93'), night: sky('#0c1520', '#1a2737', '#2c3c50') },
    storm: { day: sky('#2a2740', '#3f3a5c', '#5b5578'), night: sky('#120f1f', '#221d36', '#36304f') },
    snow: { day: sky('#4f6e8e', '#7390ad', '#9cb3ca'), night: sky('#142033', '#26354d', '#3d4e69') },
}

function getAnimation(kind: SceneKind, isDay: boolean): AnimationKey | null {
    switch (kind) {
        case 'clear':
            return isDay ? 'sun' : 'moon'
        case 'partly-cloudy':
            return isDay ? null : 'moon-clouds'
        // A animação de nuvens é uma cena larga, feita para o fundo; como destaque,
        // o ícone da API fica mais nítido
        case 'cloudy':
        case 'fog':
            return null
        case 'rain':
            return isDay ? 'rain-day' : 'rain-night'
        case 'storm':
            return 'storm'
        case 'snow':
            return null
    }
}

function getParticles(kind: SceneKind, isDay: boolean): Scene['particles'] {
    if (kind === 'rain' || kind === 'storm') return 'rain'
    if (kind === 'snow') return 'snow'
    if (!isDay && (kind === 'clear' || kind === 'partly-cloudy')) return 'stars'
    return 'none'
}

export function getScene(code: number, isDay: boolean): Scene {
    const kind = getSceneKind(code)

    return {
        kind,
        isDay,
        gradient: GRADIENTS[kind][isDay ? 'day' : 'night'],
        particles: getParticles(kind, isDay),
        clouds: kind === 'partly-cloudy' || kind === 'cloudy' || kind === 'fog',
        animation: getAnimation(kind, isDay),
    }
}

/** Cena usada enquanto a previsão ainda não carregou */
export const DEFAULT_SCENE: Scene = {
    kind: 'partly-cloudy',
    isDay: false,
    gradient: GRADIENTS['partly-cloudy'].night,
    particles: 'none',
    clouds: false,
    animation: null,
}
