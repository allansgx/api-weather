import geoapi from '../../services/geoapi'
import type { GeoapifyReverseResponse } from '../../types/geoapify'

export function useRequestGeoLocation() {
    const getGeoLocation = async (latitude: number, longitude: number, lang = 'en'): Promise<GeoapifyReverseResponse> => {
        const response = await geoapi.get<GeoapifyReverseResponse>('/geocode/reverse', {
            params: {
                lat: latitude,
                lon: longitude,
                lang,
            },
        })

        return response.data
    }

    return {
        getGeoLocation,
    }
}
