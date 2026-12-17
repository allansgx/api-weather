import geoapi from '../../services/geoapi'
import type { GeoapifyAutocompleteResponse } from '../../types/geoapify'

export function useRequestCompleteLocation() {
    const getCompleteLocation = async (text: string, lang = 'en'): Promise<GeoapifyAutocompleteResponse> => {
        const response = await geoapi.get<GeoapifyAutocompleteResponse>('/geocode/autocomplete', {
            params: {
                text,
                lang,
                limit: 3,
                type: 'city',
                format: 'json',
            },
        })

        return response.data
    }

    return {
        getCompleteLocation,
    }
}
