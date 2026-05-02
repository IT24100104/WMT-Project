import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { NativeModules } from 'react-native';

// UPDATE THIS IP FOR LOCAL EXPO TESTING:
// For Android device, use your computer's IP address instead of localhost
// Find your IP: Settings > Network & Internet > Wi-Fi > click your network > IP address
const API_PORT = 5001;
const FALLBACK_HOST = '192.168.48.4';
const getDevHost = () => {
    const scriptURL = NativeModules.SourceCode?.scriptURL;
    const match = scriptURL?.match(/\/\/([^:/]+):/);
    return match?.[1] || FALLBACK_HOST;
};

const DEV_URL = `http://${getDevHost()}:${API_PORT}/api`;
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

// Response interceptor for error handling
apiClient.interceptors.response.use(
    (response) => response,
    (error) => {
        console.error('API Error:', error.message);
        if (error.response) {
            console.error('Response status:', error.response.status);
            console.error('Response data:', error.response.data);
        } else if (error.request) {
            console.error('No response received:', error.request);
        }
        return Promise.reject(error);
    }
);

export const getBaseApiUrl = () => BASE_URL.replace('/api', '');

export const getImageUrl = (path) => {
    if (!path) return null;
    const base = getBaseApiUrl();
    return `${base}${path}`;
};

export default apiClient;
