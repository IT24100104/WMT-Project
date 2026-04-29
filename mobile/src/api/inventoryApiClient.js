import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getBaseApiUrl } from './apiClient';

const inventoryApiClient = axios.create({
    baseURL: `${getBaseApiUrl()}/inventory`,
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

export default inventoryApiClient;
