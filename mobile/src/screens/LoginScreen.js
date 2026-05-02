import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import apiClient from '../api/apiClient';

export default function LoginScreen({ navigation }) {
    const [username, setUsername] = useState('admin');
    const [password, setPassword] = useState('admin123');
    const [loading, setLoading] = useState(false);

    const handleLogin = async () => {
        if (!username || !password) {
            Alert.alert('Error', 'Please fill in all fields');
            return;
        }

        setLoading(true);
        try {
            const response = await apiClient.post('/auth/login', { username, password });
            await AsyncStorage.setItem('userToken', response.data.token);
            await AsyncStorage.setItem('username', response.data.username);
            await AsyncStorage.setItem('userRole', response.data.role || 'sales');
            
            // Route based on user role
            const userRole = response.data.role || 'sales';
            if (userRole === 'sales') {
                // Sales staff goes to Sales Dashboard
                navigation.replace('SalesDashboard', { role: userRole });
            } else if (userRole === 'admin') {
                // Admin goes to Customer Management Dashboard
                navigation.replace('Dashboard', { role: userRole });
            }
        } catch (error) {
            Alert.alert('Login Failed', error.response?.data?.message || 'Server error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            <View style={styles.card}>
                <Text style={styles.title}>ERP System</Text>
                <Text style={styles.subtitle}>Customer Module Login</Text>

                <TextInput
                    style={styles.input}
                    placeholder="Username"
                    placeholderTextColor="#666"
                    value={username}
                    onChangeText={setUsername}
                    autoCapitalize="none"
                />
                
                <TextInput
                    style={styles.input}
                    placeholder="Password"
                    placeholderTextColor="#666"
                    secureTextEntry
                    value={password}
                    onChangeText={setPassword}
                />

                <TouchableOpacity style={styles.button} onPress={handleLogin} disabled={loading}>
                    {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>LOGIN</Text>}
                </TouchableOpacity>

                <TouchableOpacity style={styles.secondaryButton} onPress={() => navigation.replace('InventoryLogin')}>
                    <Text style={styles.secondaryButtonText}>Inventory Login</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#0B0B0F',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20
    },
    card: {
        backgroundColor: '#1E1E24',
        padding: 30,
        borderRadius: 15,
        width: '100%',
        elevation: 5
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#fff',
        textAlign: 'center',
        marginBottom: 5
    },
    subtitle: {
        fontSize: 14,
        color: '#aaa',
        textAlign: 'center',
        marginBottom: 30
    },
    input: {
        backgroundColor: '#2A2A35',
        color: '#fff',
        borderRadius: 8,
        padding: 15,
        marginBottom: 15,
        borderWidth: 1,
        borderColor: '#3a3a4a'
    },
    button: {
        backgroundColor: '#7C4DFF',
        padding: 15,
        borderRadius: 8,
        alignItems: 'center',
        marginTop: 10
    },
    buttonText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 16
    },
    secondaryButton: {
        marginTop: 12,
        alignItems: 'center'
    },
    secondaryButtonText: {
        color: '#9ca3af',
        fontSize: 13
    }
});
