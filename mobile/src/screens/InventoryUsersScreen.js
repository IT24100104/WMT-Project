import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, FlatList, ActivityIndicator, Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import inventoryApiClient from '../api/inventoryApiClient';

export default function InventoryUsersScreen({ navigation }) {
    const [users, setUsers] = useState([]);
    const [role, setRole] = useState('User');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [selectedRole, setSelectedRole] = useState('User');
    const [loading, setLoading] = useState(true);
    const [creating, setCreating] = useState(false);

    const loadRole = async () => {
        const stored = await AsyncStorage.getItem('inventoryUser');
        if (!stored) return;
        try {
            const parsed = JSON.parse(stored);
            setRole(parsed.role || 'User');
        } catch (error) {
            setRole('User');
        }
    };

    const fetchUsers = async () => {
        try {
            setLoading(true);
            const res = await inventoryApiClient.get('/users');
            setUsers(res.data);
        } catch (error) {
            Alert.alert('Error', error.response?.data?.message || 'Failed to fetch users');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadRole();
    }, []);

    useFocusEffect(
        useCallback(() => {
            if (role === 'Owner') {
                fetchUsers();
            } else {
                setLoading(false);
            }
        }, [role])
    );

    const handleCreateUser = async () => {
        if (!email.trim() || !password.trim()) {
            Alert.alert('Validation Error', 'Email and password are required');
            return;
        }

        setCreating(true);
        try {
            await inventoryApiClient.post('/auth/register', {
                email: email.trim(),
                password: password.trim(),
                role: selectedRole
            });
            Alert.alert('Success', 'User created');
            setEmail('');
            setPassword('');
            setSelectedRole('User');
            fetchUsers();
        } catch (error) {
            Alert.alert('Error', error.response?.data?.message || 'Failed to create user');
        } finally {
            setCreating(false);
        }
    };

    const isOwner = role === 'Owner';

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Text style={styles.backText}>← Back</Text>
                </TouchableOpacity>
                <Text style={styles.title}>Users</Text>
            </View>

            {!isOwner && (
                <View style={styles.noticeCard}>
                    <Text style={styles.noticeText}>Only Owners can manage users.</Text>
                </View>
            )}

            {isOwner && (
                <View style={styles.formCard}>
                    <Text style={styles.formTitle}>Create User</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Email"
                        placeholderTextColor="#666"
                        value={email}
                        onChangeText={setEmail}
                    />
                    <TextInput
                        style={styles.input}
                        placeholder="Password"
                        placeholderTextColor="#666"
                        value={password}
                        onChangeText={setPassword}
                        secureTextEntry
                    />
                    <View style={styles.roleRow}>
                        {['User', 'Owner'].map((value) => (
                            <TouchableOpacity
                                key={value}
                                style={[styles.roleBtn, selectedRole === value && styles.roleBtnActive]}
                                onPress={() => setSelectedRole(value)}
                            >
                                <Text style={[styles.roleText, selectedRole === value && styles.roleTextActive]}>{value}</Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                    <TouchableOpacity style={styles.primaryBtn} onPress={handleCreateUser} disabled={creating}>
                        {creating ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryText}>Create User</Text>}
                    </TouchableOpacity>
                </View>
            )}

            <View style={styles.listHeader}>
                <Text style={styles.listTitle}>Existing Users</Text>
            </View>

            {loading ? (
                <ActivityIndicator size="large" color="#2563eb" />
            ) : (
                <FlatList
                    data={users}
                    keyExtractor={(item) => item._id}
                    contentContainerStyle={{ paddingBottom: 20 }}
                    renderItem={({ item }) => (
                        <View style={styles.userCard}>
                            <Text style={styles.userEmail}>{item.email}</Text>
                            <Text style={styles.userRole}>{item.role}</Text>
                        </View>
                    )}
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#0B0B0F',
        padding: 16
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 12
    },
    backText: {
        color: '#9ca3af',
        fontSize: 14
    },
    title: {
        color: '#fff',
        fontSize: 18,
        fontWeight: '700'
    },
    noticeCard: {
        backgroundColor: '#1E1E24',
        padding: 12,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#2a2a35',
        marginBottom: 10
    },
    noticeText: {
        color: '#fbbf24'
    },
    formCard: {
        backgroundColor: '#1E1E24',
        padding: 14,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#2a2a35',
        marginBottom: 14
    },
    formTitle: {
        color: '#fff',
        fontWeight: '700',
        marginBottom: 10
    },
    input: {
        backgroundColor: '#2A2A35',
        color: '#fff',
        borderRadius: 8,
        padding: 12,
        marginBottom: 10,
        borderWidth: 1,
        borderColor: '#3a3a4a'
    },
    roleRow: {
        flexDirection: 'row',
        gap: 10,
        marginBottom: 10
    },
    roleBtn: {
        flex: 1,
        paddingVertical: 10,
        borderRadius: 10,
        backgroundColor: '#2a2a35',
        alignItems: 'center'
    },
    roleBtnActive: {
        backgroundColor: '#2563eb'
    },
    roleText: {
        color: '#a3a3b2',
        fontWeight: '600'
    },
    roleTextActive: {
        color: '#fff'
    },
    primaryBtn: {
        backgroundColor: '#2563eb',
        paddingVertical: 12,
        borderRadius: 10,
        alignItems: 'center'
    },
    primaryText: {
        color: '#fff',
        fontWeight: '700'
    },
    listHeader: {
        marginTop: 6,
        marginBottom: 6
    },
    listTitle: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '700'
    },
    userCard: {
        backgroundColor: '#1E1E24',
        padding: 12,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#2a2a35',
        marginBottom: 10
    },
    userEmail: {
        color: '#fff',
        fontWeight: '600'
    },
    userRole: {
        color: '#9ca3af',
        marginTop: 4
    }
});
