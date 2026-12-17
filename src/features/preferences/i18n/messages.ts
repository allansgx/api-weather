// Textos da interface. O inglês define as chaves; o português precisa ter todas
// (o TypeScript acusa erro se faltar alguma, graças ao tipo `Messages`).
// Interpolação: "{name}" é trocado pelo valor passado em t('chave', { name }).

const en = {
    'app.name': 'Weather',
    'app.locating': 'Locating…',
    'app.footer.weather': 'Weather data by',
    'app.footer.geocoding': 'Geocoding by',
    'app.footer.radar': 'Radar by',
    'app.offline': "You're offline. Showing the last saved forecast.",

    'header.search': 'Search for a city',
    'header.locate': 'Use my location',
    'header.settings': 'Settings',

    'settings.units': 'Units',
    'settings.language': 'Language',
    'settings.install': 'Install app',

    'search.label': 'Search for a city',
    'search.placeholder': 'Search for a city…',
    'search.results': 'Cities',
    'search.hint': 'Type at least {min} letters. Use ↑ ↓ to move and Enter to choose.',
    'search.empty': 'No cities found for “{query}”.',
    'search.favorites': 'Favorites',

    'favorites.label': 'Favorite cities',
    'favorites.add': 'Add {city} to favorites',
    'favorites.remove': 'Remove {city} from favorites',

    'current.label': 'Current conditions',
    'current.high': 'High',
    'current.low': 'Low',
    'current.feelsLike': 'Feels like',

    'alerts.until': 'until {time}',
    'alerts.more': '+{count} more',
    'alerts.details': 'Details',

    'hourly.title': 'Hourly forecast',
    'hourly.now': 'Now',
    'hourly.listLabel': 'Temperature for the next 24 hours',
    'hourly.hourLabel': '{hour}: {temp}, {condition}, {rain}% chance of rain',

    'daily.title': '{count}-day forecast',
    'daily.today': 'Today',
    'daily.range': 'Low {min}, high {max}',
    'daily.now': 'Now {temp}',

    'details.airQuality': 'Air quality',
    'details.airQuality.unavailable': 'Air quality data is not available for this location.',
    'details.airQuality.index': 'US EPA index {index} of 6',
    'details.airQuality.units': 'Pollutants in μg/m³',
    'details.airQuality.label': 'Air quality: {level}',
    'aqi.1': 'Good',
    'aqi.2': 'Moderate',
    'aqi.3': 'Unhealthy for sensitive groups',
    'aqi.4': 'Unhealthy',
    'aqi.5': 'Very unhealthy',
    'aqi.6': 'Hazardous',

    'details.sunrise': 'Sunrise',
    'details.sunset': 'Sunset',
    'details.daylight': 'Daylight',
    'details.sun.title': 'Sunrise & sunset',
    'details.sun.none': "The sun doesn't rise or set here today.",
    'details.sun.sunriseIn': 'Sunrise in {duration}',
    'details.sun.sunsetIn': 'Sunset in {duration}',
    'details.sun.sunriseTomorrow': 'Sunrise tomorrow, in {duration}',

    'details.uv': 'UV index',
    'details.uv.label': 'UV index {value}, {level}',
    'uv.low': 'Low',
    'uv.moderate': 'Moderate',
    'uv.high': 'High',
    'uv.veryHigh': 'Very high',
    'uv.extreme': 'Extreme',

    'details.wind': 'Wind',
    'details.wind.description': 'From {direction} · gusts {gust} {unit}',

    'details.feelsLike': 'Feels like',
    'feelsLike.warmer': 'Humidity makes it feel warmer',
    'feelsLike.cooler': 'Wind makes it feel cooler',
    'feelsLike.similar': 'Similar to the actual temperature',

    'details.humidity': 'Humidity',
    'details.humidity.label': 'Humidity {value}%',
    'humidity.dry': 'Dry air',
    'humidity.comfortable': 'Comfortable',
    'humidity.humid': 'Humid',
    'humidity.veryHumid': 'Very humid',

    'details.precipitation': 'Precipitation',
    'details.precipitation.description': 'Expected today · {chance}% chance of rain',
    'details.precipitation.none': 'No data for today',

    'details.visibility': 'Visibility',
    'visibility.perfect': 'Perfectly clear view',
    'visibility.good': 'Good visibility',
    'visibility.haze': 'Haze is reducing visibility',
    'visibility.poor': 'Poor visibility, fog or heavy rain',

    'details.pressure': 'Pressure',
    'pressure.low': 'Low pressure, unsettled weather',
    'pressure.normal': 'Normal pressure',
    'pressure.high': 'High pressure, stable weather',

    'details.moon': 'Moon',
    'moon.New Moon': 'New moon',
    'moon.Waxing Crescent': 'Waxing crescent',
    'moon.First Quarter': 'First quarter',
    'moon.Waxing Gibbous': 'Waxing gibbous',
    'moon.Full Moon': 'Full moon',
    'moon.Waning Gibbous': 'Waning gibbous',
    'moon.Last Quarter': 'Last quarter',
    'moon.Waning Crescent': 'Waning crescent',

    'radar.title': 'Rain radar',
    'radar.play': 'Play radar animation',
    'radar.pause': 'Pause radar animation',
    'radar.timeline': 'Radar time',
    'radar.light': 'Light',
    'radar.heavy': 'Heavy',
    'radar.error': "The rain radar couldn't be loaded right now.",
    'radar.loading': 'Loading radar…',

    'error.title': "Couldn't load the forecast",
    'error.hint': 'Try again, or search for another city above.',
    'error.retry': 'Try again',
    'error.network': 'Could not reach the weather service. Check your connection.',
    'error.generic': 'Something went wrong while loading the forecast.',

    'loading.forecast': 'Loading forecast',
} as const

export type MessageKey = keyof typeof en
type Messages = Record<MessageKey, string>

const pt: Messages = {
    'app.name': 'Weather',
    'app.locating': 'Localizando…',
    'app.footer.weather': 'Dados do tempo por',
    'app.footer.geocoding': 'Geocodificação por',
    'app.footer.radar': 'Radar por',
    'app.offline': 'Você está offline. Mostrando a última previsão salva.',

    'header.search': 'Buscar uma cidade',
    'header.locate': 'Usar minha localização',
    'header.settings': 'Configurações',

    'settings.units': 'Unidades',
    'settings.language': 'Idioma',
    'settings.install': 'Instalar app',

    'search.label': 'Buscar uma cidade',
    'search.placeholder': 'Buscar uma cidade…',
    'search.results': 'Cidades',
    'search.hint': 'Digite pelo menos {min} letras. Use ↑ ↓ para navegar e Enter para escolher.',
    'search.empty': 'Nenhuma cidade encontrada para “{query}”.',
    'search.favorites': 'Favoritas',

    'favorites.label': 'Cidades favoritas',
    'favorites.add': 'Adicionar {city} às favoritas',
    'favorites.remove': 'Remover {city} das favoritas',

    'current.label': 'Condições atuais',
    'current.high': 'Máx.',
    'current.low': 'Mín.',
    'current.feelsLike': 'Sensação',

    'alerts.until': 'até {time}',
    'alerts.more': '+{count} outros',
    'alerts.details': 'Detalhes',

    'hourly.title': 'Previsão por hora',
    'hourly.now': 'Agora',
    'hourly.listLabel': 'Temperatura nas próximas 24 horas',
    'hourly.hourLabel': '{hour}: {temp}, {condition}, {rain}% de chance de chuva',

    'daily.title': 'Previsão de {count} dias',
    'daily.today': 'Hoje',
    'daily.range': 'Mínima {min}, máxima {max}',
    'daily.now': 'Agora {temp}',

    'details.airQuality': 'Qualidade do ar',
    'details.airQuality.unavailable': 'Não há dados de qualidade do ar para este local.',
    'details.airQuality.index': 'Índice US EPA {index} de 6',
    'details.airQuality.units': 'Poluentes em μg/m³',
    'details.airQuality.label': 'Qualidade do ar: {level}',
    'aqi.1': 'Boa',
    'aqi.2': 'Moderada',
    'aqi.3': 'Ruim para grupos sensíveis',
    'aqi.4': 'Ruim',
    'aqi.5': 'Muito ruim',
    'aqi.6': 'Perigosa',

    'details.sunrise': 'Nascer do sol',
    'details.sunset': 'Pôr do sol',
    'details.daylight': 'Duração do dia',
    'details.sun.title': 'Nascer e pôr do sol',
    'details.sun.none': 'O sol não nasce nem se põe aqui hoje.',
    'details.sun.sunriseIn': 'Nasce em {duration}',
    'details.sun.sunsetIn': 'Se põe em {duration}',
    'details.sun.sunriseTomorrow': 'Nasce amanhã, em {duration}',

    'details.uv': 'Índice UV',
    'details.uv.label': 'Índice UV {value}, {level}',
    'uv.low': 'Baixo',
    'uv.moderate': 'Moderado',
    'uv.high': 'Alto',
    'uv.veryHigh': 'Muito alto',
    'uv.extreme': 'Extremo',

    'details.wind': 'Vento',
    'details.wind.description': 'De {direction} · rajadas de {gust} {unit}',

    'details.feelsLike': 'Sensação térmica',
    'feelsLike.warmer': 'A umidade faz parecer mais quente',
    'feelsLike.cooler': 'O vento faz parecer mais frio',
    'feelsLike.similar': 'Parecida com a temperatura real',

    'details.humidity': 'Umidade',
    'details.humidity.label': 'Umidade {value}%',
    'humidity.dry': 'Ar seco',
    'humidity.comfortable': 'Confortável',
    'humidity.humid': 'Úmido',
    'humidity.veryHumid': 'Muito úmido',

    'details.precipitation': 'Precipitação',
    'details.precipitation.description': 'Esperada hoje · {chance}% de chance de chuva',
    'details.precipitation.none': 'Sem dados para hoje',

    'details.visibility': 'Visibilidade',
    'visibility.perfect': 'Visão perfeitamente limpa',
    'visibility.good': 'Boa visibilidade',
    'visibility.haze': 'Névoa seca reduzindo a visibilidade',
    'visibility.poor': 'Visibilidade ruim, neblina ou chuva forte',

    'details.pressure': 'Pressão',
    'pressure.low': 'Pressão baixa, tempo instável',
    'pressure.normal': 'Pressão normal',
    'pressure.high': 'Pressão alta, tempo estável',

    'details.moon': 'Lua',
    'moon.New Moon': 'Lua nova',
    'moon.Waxing Crescent': 'Lua crescente',
    'moon.First Quarter': 'Quarto crescente',
    'moon.Waxing Gibbous': 'Crescente gibosa',
    'moon.Full Moon': 'Lua cheia',
    'moon.Waning Gibbous': 'Minguante gibosa',
    'moon.Last Quarter': 'Quarto minguante',
    'moon.Waning Crescent': 'Lua minguante',

    'radar.title': 'Radar de chuva',
    'radar.play': 'Reproduzir animação do radar',
    'radar.pause': 'Pausar animação do radar',
    'radar.timeline': 'Horário do radar',
    'radar.light': 'Fraca',
    'radar.heavy': 'Forte',
    'radar.error': 'Não foi possível carregar o radar de chuva agora.',
    'radar.loading': 'Carregando radar…',

    'error.title': 'Não foi possível carregar a previsão',
    'error.hint': 'Tente de novo ou busque outra cidade acima.',
    'error.retry': 'Tentar de novo',
    'error.network': 'Não foi possível acessar o serviço de previsão. Verifique sua conexão.',
    'error.generic': 'Algo deu errado ao carregar a previsão.',

    'loading.forecast': 'Carregando previsão',
}

export type Language = 'en' | 'pt'

export const MESSAGES: Record<Language, Messages> = { en, pt }

/** Locale usado pelo Intl (datas e números) */
export const LOCALES: Record<Language, string> = { en: 'en-US', pt: 'pt-BR' }

/** Direções do vento em 16 pontos, a partir do norte, no sentido horário */
export const WIND_DIRECTIONS: Record<Language, readonly string[]> = {
    en: ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'],
    pt: ['N', 'NNE', 'NE', 'ENE', 'L', 'ESE', 'SE', 'SSE', 'S', 'SSO', 'SO', 'OSO', 'O', 'ONO', 'NO', 'NNO'],
}

/** Letras da bússola: norte, leste, sul, oeste */
export const COMPASS_LETTERS: Record<Language, readonly [string, string, string, string]> = {
    en: ['N', 'E', 'S', 'W'],
    pt: ['N', 'L', 'S', 'O'],
}
