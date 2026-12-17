import geoapi from '../../services/geoapi'
import type { GeoapifyReverseResponse } from '../../types/geoapify'

export function useRequestGeoLocation() {
    const getGeoLocation = async (latitude: number, longitude: number): Promise<GeoapifyReverseResponse> => {
        const response = await geoapi.get<GeoapifyReverseResponse>('/geocode/reverse', {
            params: {
                lat: latitude,
                lon: longitude,
            },
        })

        return response.data
    }

    return {
        getGeoLocation,
    }
}
