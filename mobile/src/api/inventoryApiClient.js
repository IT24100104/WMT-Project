import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { NativeModules } from 'react-native';

// Inventory API URL
const API_PORT = 5001;
const FALLBACK_HOST = '192.168.48.4';
const getDevHost = () => {
    const scriptURL = NativeModules.SourceCode?.scriptURL;
    const match = scriptURL?.match(/\/\/([^:/]+):/);
    return match?.[1] || FALLBACK_HOST;
};

const BASE_URL = `http://${getDevHost()}:${API_PORT}/api/inventory`;

const inventoryApiClient = axios.create({
    baseURL: BASE_URL,
    headers: {
        'Content-Type': 'application/json'
    }
});

inventoryApiClient.interceptors.request.use(
    async (config) => {
        const token = await AsyncStorage.getItem('inventoryToken');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Response interceptor for error handling
inventoryApiClient.interceptors.response.use(
    (response) => response,
    (error) => {
        console.error('Inventory API Error:', error.message);
        if (error.response) {
            console.error('Response status:', error.response.status);
            console.error('Response data:', error.response.data);
        } else if (error.request) {
            console.error('No response received:', error.request);
        }
        return Promise.reject(error);
    }
);

export default inventoryApiClient;
