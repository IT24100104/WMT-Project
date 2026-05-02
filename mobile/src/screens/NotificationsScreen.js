import React, { useCallback, useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
    Modal,
    RefreshControl,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import apiClient from '../api/apiClient';
import NotificationCard from '../components/NotificationCard';

export default function NotificationsScreen({ navigation }) {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [modalVisible, setModalVisible] = useState(false);
    const [form, setForm] = useState({ title: '', message: '', targetRole: 'all' });
    const [role, setRole] = useState('sales');

    const isAdmin = role === 'admin';

    useEffect(() => {
        AsyncStorage.getItem('userRole').then((storedRole) => {
            if (storedRole) setRole(storedRole);
        });
    }, []);

    const loadData = useCallback(async () => {
        const { data } = await apiClient.get('/review-notifications');
        setNotifications(data);
    }, []);

    useEffect(() => {
        loadData()
            .catch((error) => Alert.alert('Failed to load notifications', error.response?.data?.message || 'Try again.'))
            .finally(() => setLoading(false));
    }, [loadData]);

    const refresh = async () => {
        setRefreshing(true);
        try {
            await loadData();
        } finally {
            setRefreshing(false);
        }
    };

    const markRead = async (item) => {
        try {
            await apiClient.patch(`/review-notifications/${item._id}/read`);
            refresh();
        } catch (error) {
            Alert.alert('Update failed', error.response?.data?.message || 'Try again.');
        }
    };

    const markAllRead = async () => {
        try {
            await apiClient.patch('/review-notifications/read-all');
            refresh();
        } catch (error) {
            Alert.alert('Update failed', error.response?.data?.message || 'Try again.');
        }
    };

    const createNotification = async () => {
        if (!form.title || !form.message) {
            Alert.alert('Missing details', 'Title and message are required.');
            return;
        }

        try {
            await apiClient.post('/review-notifications', { ...form, type: 'info' });
            setForm({ title: '', message: '', targetRole: 'all' });
            setModalVisible(false);
            refresh();
        } catch (error) {
            Alert.alert('Save failed', error.response?.data?.message || 'Try again.');
        }
    };

    const deleteNotification = async (item) => {
        try {
            await apiClient.delete(`/review-notifications/${item._id}`);
            refresh();
        } catch (error) {
            Alert.alert('Delete failed', error.response?.data?.message || 'Try again.');
        }
    };

    if (loading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color="#7C4DFF" />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <FlatList
                data={notifications}
                keyExtractor={(item) => item._id}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}
                ListHeaderComponent={
                    <View style={styles.headerWrap}>
                        <View style={styles.header}>
                            <TouchableOpacity onPress={() => navigation.goBack()}>
                                <Text style={styles.backText}>Back</Text>
                            </TouchableOpacity>
                            {isAdmin && (
                                <TouchableOpacity style={styles.addButton} onPress={() => setModalVisible(true)}>
                                    <Text style={styles.addText}>New</Text>
                                </TouchableOpacity>
                            )}
                        </View>
                        <Text style={styles.title}>Review Notifications</Text>
                        <Text style={styles.subtitle}>{notifications.filter((item) => !item.isRead).length} unread</Text>
                        <TouchableOpacity style={styles.readAllButton} onPress={markAllRead}>
                            <Text style={styles.readAllText}>Mark all as read</Text>
                        </TouchableOpacity>
                    </View>
                }
                renderItem={({ item }) => (
                    <NotificationCard item={item} isAdmin={isAdmin} onRead={markRead} onDelete={deleteNotification} />
                )}
                contentContainerStyle={styles.list}
                ListEmptyComponent={<Text style={styles.empty}>No review notifications yet.</Text>}
            />

            <Modal visible={modalVisible} animationType="slide" onRequestClose={() => setModalVisible(false)}>
                <View style={styles.modal}>
                    <Text style={styles.title}>Create Notification</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Title"
                        placeholderTextColor="#666"
                        value={form.title}
                        onChangeText={(value) => setForm((current) => ({ ...current, title: value }))}
                    />
                    <TextInput
                        style={[styles.input, styles.textArea]}
                        multiline
                        placeholder="Message"
                        placeholderTextColor="#666"
                        value={form.message}
                        onChangeText={(value) => setForm((current) => ({ ...current, message: value }))}
                    />
                    <View style={styles.segment}>
                        {['all', 'admin', 'sales'].map((targetRole) => (
                            <TouchableOpacity
                                key={targetRole}
                                style={[styles.segmentButton, form.targetRole === targetRole && styles.segmentActive]}
                                onPress={() => setForm((current) => ({ ...current, targetRole }))}
                            >
                                <Text style={[styles.segmentText, form.targetRole === targetRole && styles.segmentActiveText]}>
                                    {targetRole}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                    <TouchableOpacity style={styles.primaryButton} onPress={createNotification}>
                        <Text style={styles.primaryText}>Send Notification</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.secondaryButton} onPress={() => setModalVisible(false)}>
                        <Text style={styles.secondaryText}>Cancel</Text>
                    </TouchableOpacity>
                </View>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#0B0B0F'
    },
    center: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#0B0B0F'
    },
    list: {
        padding: 16,
        paddingBottom: 28
    },
    headerWrap: {
        marginBottom: 12,
        paddingTop: 14
    },
    header: {
        alignItems: 'center',
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 14
    },
    backText: {
        color: '#9ca3af',
        fontSize: 14
    },
    title: {
        color: '#fff',
        fontSize: 24,
        fontWeight: '900'
    },
    subtitle: {
        color: '#9ca3af',
        marginTop: 3
    },
    addButton: {
        backgroundColor: '#7C4DFF',
        borderRadius: 8,
        paddingHorizontal: 16,
        paddingVertical: 10
    },
    addText: {
        color: '#fff',
        fontWeight: '800'
    },
    readAllButton: {
        alignItems: 'center',
        backgroundColor: '#1E1E24',
        borderRadius: 8,
        marginTop: 12,
        paddingVertical: 10
    },
    readAllText: {
        color: '#e5e7eb',
        fontWeight: '800'
    },
    empty: {
        color: '#9ca3af',
        marginTop: 30,
        textAlign: 'center'
    },
    modal: {
        flex: 1,
        backgroundColor: '#0B0B0F',
        padding: 20,
        paddingTop: 70
    },
    input: {
        backgroundColor: '#2A2A35',
        borderColor: '#3a3a4a',
        borderRadius: 8,
        borderWidth: 1,
        color: '#fff',
        fontSize: 16,
        marginTop: 12,
        padding: 13
    },
    textArea: {
        minHeight: 150,
        textAlignVertical: 'top'
    },
    segment: {
        flexDirection: 'row',
        gap: 8,
        marginTop: 12
    },
    segmentButton: {
        flex: 1,
        alignItems: 'center',
        backgroundColor: '#1E1E24',
        borderColor: '#2a2a35',
        borderRadius: 8,
        borderWidth: 1,
        paddingVertical: 11
    },
    segmentActive: {
        backgroundColor: '#7C4DFF',
        borderColor: '#7C4DFF'
    },
    segmentText: {
        color: '#d1d5db',
        fontWeight: '800'
    },
    segmentActiveText: {
        color: '#fff'
    },
    primaryButton: {
        alignItems: 'center',
        backgroundColor: '#7C4DFF',
        borderRadius: 8,
        marginTop: 16,
        paddingVertical: 14
    },
    primaryText: {
        color: '#fff',
        fontWeight: '900'
    },
    secondaryButton: {
        alignItems: 'center',
        paddingVertical: 14
    },
    secondaryText: {
        color: '#9ca3af',
        fontWeight: '800'
    }
});
