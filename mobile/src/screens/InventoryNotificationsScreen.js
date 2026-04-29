import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList, ActivityIndicator } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import inventoryApiClient from '../api/inventoryApiClient';

export default function InventoryNotificationsScreen({ navigation }) {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchNotifications = async () => {
        try {
            setLoading(true);
            const response = await inventoryApiClient.get('/notifications');
            setNotifications(response.data);
        } catch (error) {
            setNotifications([]);
        } finally {
            setLoading(false);
        }
    };

    useFocusEffect(
        useCallback(() => {
            fetchNotifications();
        }, [])
    );

    const markAllAsRead = async () => {
        try {
            await inventoryApiClient.patch('/notifications/read-all');
            fetchNotifications();
        } catch (error) {
            return;
        }
    };

    const markAsRead = async (notificationId) => {
        try {
            await inventoryApiClient.patch(`/notifications/${notificationId}/read`);
            fetchNotifications();
        } catch (error) {
            return;
        }
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Text style={styles.backText}>← Back</Text>
                </TouchableOpacity>
                <Text style={styles.title}>Alerts</Text>
                <TouchableOpacity onPress={markAllAsRead}>
                    <Text style={styles.actionText}>Mark all read</Text>
                </TouchableOpacity>
            </View>

            {loading ? (
                <ActivityIndicator size="large" color="#2563eb" />
            ) : (
                <FlatList
                    data={notifications}
                    keyExtractor={(item) => item._id}
                    contentContainerStyle={{ paddingBottom: 20 }}
                    renderItem={({ item }) => (
                        <TouchableOpacity
                            style={[styles.card, item.isRead ? styles.cardRead : styles.cardUnread]}
                            onPress={() => !item.isRead && markAsRead(item._id)}
                        >
                            <Text style={styles.cardTitle}>{item.type}</Text>
                            <Text style={styles.cardMessage}>{item.message}</Text>
                            <Text style={styles.cardTime}>{new Date(item.createdAt).toLocaleString()}</Text>
                        </TouchableOpacity>
                    )}
                    ListEmptyComponent={<Text style={styles.emptyText}>No notifications yet.</Text>}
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
    actionText: {
        color: '#60a5fa',
        fontSize: 12
    },
    card: {
        padding: 14,
        borderRadius: 12,
        marginBottom: 10,
        borderWidth: 1
    },
    cardUnread: {
        backgroundColor: '#2a1a12',
        borderColor: '#f59e0b'
    },
    cardRead: {
        backgroundColor: '#1E1E24',
        borderColor: '#2a2a35'
    },
    cardTitle: {
        color: '#fbbf24',
        fontWeight: '700'
    },
    cardMessage: {
        color: '#e5e7eb',
        marginTop: 6
    },
    cardTime: {
        color: '#9ca3af',
        fontSize: 11,
        marginTop: 6
    },
    emptyText: {
        color: '#9ca3af',
        textAlign: 'center',
        marginTop: 20
    }
});
