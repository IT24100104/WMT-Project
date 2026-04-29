import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import inventoryApiClient from '../api/inventoryApiClient';

export default function InventoryLoginScreen({ navigation }) {
    const [email, setEmail] = useState('kinu');
    const [password, setPassword] = useState('kinu123');
    const [loading, setLoading] = useState(false);

    const handleLogin = async () => {
        if (!email || !password) {
            Alert.alert('Error', 'Please fill in all fields');
            return;
        }

        setLoading(true);
        try {
            const response = await inventoryApiClient.post('/auth/login', { email, password });
            await AsyncStorage.setItem('inventoryToken', response.data.token);
            await AsyncStorage.setItem('inventoryUser', JSON.stringify({
                email: response.data.email,
                role: response.data.role
            }));
            navigation.replace('InventoryDashboard');
        } catch (error) {
            Alert.alert('Login Failed', error.response?.data?.message || 'Server error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            <View style={styles.card}>
                <Text style={styles.title}>Inventory Access</Text>
                <Text style={styles.subtitle}>Sign in to manage products and suppliers</Text>

                <TextInput
                    style={styles.input}
                    placeholder="Email"
                    placeholderTextColor="#666"
                    value={email}
                    onChangeText={setEmail}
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

                <TouchableOpacity style={styles.linkButton} onPress={() => navigation.replace('Login')}>
                    <Text style={styles.linkText}>Back to Customer Login</Text>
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
        fontSize: 26,
        fontWeight: 'bold',
        color: '#fff',
        textAlign: 'center',
        marginBottom: 8
    },
    subtitle: {
        fontSize: 13,
        color: '#aaa',
        textAlign: 'center',
        marginBottom: 26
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
        backgroundColor: '#2563eb',
        padding: 15,
        borderRadius: 8,
        alignItems: 'center',
        marginTop: 6
    },
    buttonText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 16
    },
    linkButton: {
        marginTop: 14,
        alignItems: 'center'
    },
    linkText: {
        color: '#9ca3af',
        fontSize: 13
    }
});
