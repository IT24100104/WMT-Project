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
import ReviewCard from '../components/ReviewCard';
import StatCard from '../components/StatCard';

const emptyForm = {
    customerName: '',
    customerEmail: '',
    rating: '5',
    category: 'Service',
    comment: ''
};

const statuses = ['All', 'Pending', 'Approved', 'Rejected'];

export default function ReviewsScreen({ navigation }) {
    const [reviews, setReviews] = useState([]);
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [modalVisible, setModalVisible] = useState(false);
    const [form, setForm] = useState(emptyForm);
    const [search, setSearch] = useState('');
    const [status, setStatus] = useState('All');
    const [role, setRole] = useState('sales');

    const isAdmin = role === 'admin';

    useEffect(() => {
        AsyncStorage.getItem('userRole').then((storedRole) => {
            if (storedRole) setRole(storedRole);
        });
    }, []);

    const loadData = useCallback(async () => {
        const params = {};

        if (search.trim()) {
            params.search = search.trim();
        }

        if (status !== 'All') {
            params.status = status;
        }

        const [reviewsResponse, statsResponse] = await Promise.all([
            apiClient.get('/reviews', { params }),
            apiClient.get('/reviews/stats')
        ]);
        setReviews(reviewsResponse.data);
        setStats(statsResponse.data);
    }, [search, status]);

    useEffect(() => {
        loadData()
            .catch((error) => Alert.alert('Failed to load reviews', error.response?.data?.message || 'Try again.'))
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

    const submitReview = async () => {
        const ratingValue = Number(form.rating);

        if (!form.customerName || !form.comment) {
            Alert.alert('Missing details', 'Customer name and comment are required.');
            return;
        }

        if (!Number.isInteger(ratingValue) || ratingValue < 1 || ratingValue > 5) {
            Alert.alert('Invalid rating', 'Please enter a rating from 1 to 5.');
            return;
        }

        try {
            await apiClient.post('/reviews', {
                ...form,
                rating: ratingValue
            });
            setForm(emptyForm);
            setModalVisible(false);
            refresh();
        } catch (error) {
            Alert.alert('Save failed', error.response?.data?.message || 'Try again.');
        }
    };

    const updateStatus = async (review, nextStatus) => {
        try {
            await apiClient.patch(`/reviews/${review._id}`, { status: nextStatus });
            refresh();
        } catch (error) {
            Alert.alert('Update failed', error.response?.data?.message || 'Try again.');
        }
    };

    const deleteReview = (review) => {
        Alert.alert('Delete review', `Delete ${review.customerName}'s review?`, [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Delete',
                style: 'destructive',
                onPress: async () => {
                    try {
                        await apiClient.delete(`/reviews/${review._id}`);
                        refresh();
                    } catch (error) {
                        Alert.alert('Delete failed', error.response?.data?.message || 'Try again.');
                    }
                }
            }
        ]);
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
                data={reviews}
                keyExtractor={(item) => item._id}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}
                ListHeaderComponent={
                    <View>
                        <View style={styles.header}>
                            <TouchableOpacity onPress={() => navigation.goBack()}>
                                <Text style={styles.backText}>Back</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.addButton} onPress={() => setModalVisible(true)}>
                                <Text style={styles.addText}>Add</Text>
                            </TouchableOpacity>
                        </View>
                        <Text style={styles.title}>Customer Reviews</Text>
                        <Text style={styles.subtitle}>{isAdmin ? 'Admin review control' : 'Sales review entry'}</Text>
                        <View style={styles.statsRow}>
                            <StatCard label="Total" value={stats?.total || 0} />
                            <StatCard label="Avg rating" value={stats?.averageRating || 0} tone="green" />
                        </View>
                        <View style={styles.statsRow}>
                            <StatCard label="Pending" value={stats?.statuses?.Pending || 0} tone="amber" />
                            <StatCard label="Approved" value={stats?.statuses?.Approved || 0} tone="green" />
                            <StatCard label="Rejected" value={stats?.statuses?.Rejected || 0} tone="red" />
                        </View>
                        <TextInput
                            autoCapitalize="none"
                            style={styles.searchInput}
                            placeholder="Search customer, email, or comment"
                            placeholderTextColor="#666"
                            value={search}
                            onChangeText={setSearch}
                        />
                        <View style={styles.filterRow}>
                            {statuses.map((item) => (
                                <TouchableOpacity
                                    key={item}
                                    style={[styles.filterButton, status === item && styles.filterActive]}
                                    onPress={() => setStatus(item)}
                                >
                                    <Text style={[styles.filterText, status === item && styles.filterActiveText]}>{item}</Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>
                }
                renderItem={({ item }) => (
                    <ReviewCard
                        review={item}
                        isAdmin={isAdmin}
                        onApprove={(review) => updateStatus(review, 'Approved')}
                        onReject={(review) => updateStatus(review, 'Rejected')}
                        onDelete={deleteReview}
                    />
                )}
                contentContainerStyle={styles.list}
                ListEmptyComponent={<Text style={styles.empty}>No reviews found.</Text>}
            />

            <Modal visible={modalVisible} animationType="slide" onRequestClose={() => setModalVisible(false)}>
                <View style={styles.modal}>
                    <Text style={styles.title}>Add Review</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Customer name"
                        placeholderTextColor="#666"
                        value={form.customerName}
                        onChangeText={(value) => setForm((current) => ({ ...current, customerName: value }))}
                    />
                    <TextInput
                        autoCapitalize="none"
                        keyboardType="email-address"
                        style={styles.input}
                        placeholder="Customer email"
                        placeholderTextColor="#666"
                        value={form.customerEmail}
                        onChangeText={(value) => setForm((current) => ({ ...current, customerEmail: value }))}
                    />
                    <TextInput
                        keyboardType="number-pad"
                        maxLength={1}
                        style={styles.input}
                        placeholder="Rating 1-5"
                        placeholderTextColor="#666"
                        value={form.rating}
                        onChangeText={(value) => setForm((current) => ({ ...current, rating: value }))}
                    />
                    <TextInput
                        style={[styles.input, styles.textArea]}
                        multiline
                        placeholder="Comment"
                        placeholderTextColor="#666"
                        value={form.comment}
                        onChangeText={(value) => setForm((current) => ({ ...current, comment: value }))}
                    />
                    <TouchableOpacity style={styles.primaryButton} onPress={submitReview}>
                        <Text style={styles.primaryText}>Save Review</Text>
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
    header: {
        alignItems: 'center',
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 14,
        paddingTop: 14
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
        marginTop: 3,
        marginBottom: 14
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
    statsRow: {
        flexDirection: 'row',
        gap: 10,
        marginBottom: 12
    },
    searchInput: {
        backgroundColor: '#2A2A35',
        borderColor: '#3a3a4a',
        borderRadius: 8,
        borderWidth: 1,
        color: '#fff',
        fontSize: 15,
        marginBottom: 10,
        padding: 12
    },
    filterRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
        marginBottom: 12
    },
    filterButton: {
        backgroundColor: '#1E1E24',
        borderColor: '#2a2a35',
        borderRadius: 8,
        borderWidth: 1,
        paddingHorizontal: 12,
        paddingVertical: 9
    },
    filterActive: {
        backgroundColor: '#7C4DFF',
        borderColor: '#7C4DFF'
    },
    filterText: {
        color: '#d1d5db',
        fontSize: 12,
        fontWeight: '800'
    },
    filterActiveText: {
        color: '#fff'
    },
    empty: {
        color: '#9ca3af',
        marginTop: 28,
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
        minHeight: 130,
        textAlignVertical: 'top'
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
