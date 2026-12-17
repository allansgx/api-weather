// Tipos das respostas da Geoapify (apenas os campos usados pelo app).
// Referência: https://apidocs.geoapify.com/

export interface GeoapifyPlace {
    formatted: string
    city?: string
    county?: string
    state?: string
    country?: string
    country_code?: string
    lat: number
    lon: number
    place_id: string
}

/** Resposta de /geocode/autocomplete com format=json */
export interface GeoapifyAutocompleteResponse {
    results: GeoapifyPlace[]
}

/** Resposta de /geocode/reverse (formato GeoJSON, o padrão) */
export interface GeoapifyReverseResponse {
    type: 'FeatureCollection'
    features: Array<{
        type: 'Feature'
        properties: GeoapifyPlace
    }>
}
