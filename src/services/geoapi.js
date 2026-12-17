import axios from "axios";

const geoapi = axios.create({
    baseURL: 'https://api.geoapify.com/v1',
    params: {
        'apiKey': import.meta.env.VITE_GEOAPIFY_API_KEY
    }
})

export default geoapi
