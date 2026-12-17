// Tipos da resposta de https://api.weatherapi.com/v1/forecast.json
// Referência: https://www.weatherapi.com/docs/

export interface WeatherCondition {
    text: string
    /** URL sem protocolo, ex.: //cdn.weatherapi.com/weather/64x64/day/116.png */
    icon: string
    code: number
}

export interface AirQuality {
    co: number
    no2: number
    o3: number
    so2: number
    pm2_5: number
    pm10: number
    /** 1 (bom) a 6 (perigoso) */
    'us-epa-index': number
    /** 1 (baixo) a 10 (muito alto) */
    'gb-defra-index': number
}

export interface WeatherLocation {
    name: string
    region: string
    country: string
    lat: number
    lon: number
    tz_id: string
    localtime_epoch: number
    /** Hora local da cidade no formato "yyyy-MM-dd HH:mm" */
    localtime: string
}

/** 1 = sim, 0 = não */
type BinaryFlag = 0 | 1

export interface CurrentWeather {
    last_updated_epoch: number
    last_updated: string
    temp_c: number
    temp_f: number
    is_day: BinaryFlag
    condition: WeatherCondition
    wind_mph: number
    wind_kph: number
    wind_degree: number
    wind_dir: string
    pressure_mb: number
    pressure_in: number
    precip_mm: number
    precip_in: number
    humidity: number
    cloud: number
    feelslike_c: number
    feelslike_f: number
    vis_km: number
    vis_miles: number
    uv: number
    gust_mph: number
    gust_kph: number
    air_quality?: AirQuality
}

export interface DaySummary {
    maxtemp_c: number
    maxtemp_f: number
    mintemp_c: number
    mintemp_f: number
    avgtemp_c: number
    avgtemp_f: number
    maxwind_mph: number
    maxwind_kph: number
    totalprecip_mm: number
    totalprecip_in: number
    avgvis_km: number
    avghumidity: number
    daily_will_it_rain: BinaryFlag
    daily_chance_of_rain: number
    daily_will_it_snow: BinaryFlag
    daily_chance_of_snow: number
    condition: WeatherCondition
    uv: number
    air_quality?: AirQuality
}

export interface Astro {
    /** Ex.: "05:12 AM" */
    sunrise: string
    sunset: string
    moonrise: string
    moonset: string
    moon_phase: string
    moon_illumination: number
    is_moon_up: BinaryFlag
    is_sun_up: BinaryFlag
}

export interface HourForecast {
    time_epoch: number
    /** Hora local da cidade no formato "yyyy-MM-dd HH:mm" */
    time: string
    temp_c: number
    temp_f: number
    is_day: BinaryFlag
    condition: WeatherCondition
    wind_mph: number
    wind_kph: number
    wind_degree: number
    wind_dir: string
    pressure_mb: number
    precip_mm: number
    humidity: number
    cloud: number
    feelslike_c: number
    feelslike_f: number
    will_it_rain: BinaryFlag
    chance_of_rain: number
    will_it_snow: BinaryFlag
    chance_of_snow: number
    vis_km: number
    gust_kph: number
    uv: number
    air_quality?: AirQuality
}

export interface ForecastDay {
    /** Formato "yyyy-MM-dd" */
    date: string
    date_epoch: number
    day: DaySummary
    astro: Astro
    hour: HourForecast[]
}

export interface WeatherAlert {
    headline: string
    msgtype: string
    severity: string
    urgency: string
    areas: string
    category: string
    certainty: string
    event: string
    note: string
    effective: string
    expires: string
    desc: string
    instruction: string
}

export interface ForecastResponse {
    location: WeatherLocation
    current: CurrentWeather
    forecast: {
        forecastday: ForecastDay[]
    }
    alerts?: {
        alert: WeatherAlert[]
    }
}
