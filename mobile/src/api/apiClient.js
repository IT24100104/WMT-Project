import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// UPDATE THIS IP FOR LOCAL EXPO TESTING:
const DEV_URL = 'http://10.140.31.10:5001/api';
const PROD_URL = 'https://your-render-url.onrender.com/api'; // Replace with Render URL

const isProd = false;

const BASE_URL = isProd ? PROD_URL : DEV_URL;

console.log('API base URL:', BASE_URL);

const apiClient = axios.create({
    baseURL: BASE_URL,
    headers: {
        'Content-Type': 'application/json'
    }
});

// Request interceptor to add the JWT token to requests
apiClient.interceptors.request.use(
    async (config) => {
        const token = await AsyncStorage.getItem('userToken');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

export const getBaseApiUrl = () => BASE_URL;

export const getImageUrl = (path) => {
    if (!path) return null;
    const base = BASE_URL.replace('/api', '');
    return `${base}${path}`;
};

export default apiClient;
