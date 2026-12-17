import { keepPreviousData, useQuery } from '@tanstack/react-query'
import geoapi from '@/lib/geoapi'
import type { GeoapifyAutocompleteResponse, GeoapifyPlace, GeoapifyReverseResponse } from '@/features/location/types'

export async function fetchPlaces(text: string, lang = 'en'): Promise<GeoapifyAutocompleteResponse> {
    const response = await geoapi.get<GeoapifyAutocompleteResponse>('/geocode/autocomplete', {
        params: { text, lang, limit: 3, type: 'city', format: 'json' },
    })

    return response.data
}

export async function fetchReverseGeocode(
    latitude: number,
    longitude: number,
    lang = 'en',
): Promise<GeoapifyReverseResponse> {
    const response = await geoapi.get<GeoapifyReverseResponse>('/geocode/reverse', {
        params: { lat: latitude, lon: longitude, lang },
    })

    return response.data
}

const NO_PLACES: GeoapifyPlace[] = []

/** Sugestões de cidades para o texto digitado (só busca quando `enabled`) */
export function usePlaceSearch(text: string, lang: string, enabled: boolean) {
    return useQuery({
        queryKey: ['places', text, lang],
        queryFn: async () => (await fetchPlaces(text, lang)).results ?? NO_PLACES,
        enabled,
        placeholderData: keepPreviousData,
        staleTime: 60 * 60 * 1000,
    })
}
