import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList, Alert, ActivityIndicator } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import inventoryApiClient from '../api/inventoryApiClient';
import InventorySupplierModal from '../components/inventory/InventorySupplierModal';

export default function InventorySuppliersScreen({ navigation }) {
    const [suppliers, setSuppliers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingSupplier, setEditingSupplier] = useState(null);

    const fetchSuppliers = async () => {
        try {
            setLoading(true);
            const response = await inventoryApiClient.get('/suppliers');
            setSuppliers(response.data);
        } catch (error) {
            Alert.alert('Error', 'Failed to fetch suppliers');
        } finally {
            setLoading(false);
        }
    };

    useFocusEffect(
        useCallback(() => {
            fetchSuppliers();
        }, [])
    );

    const handleDelete = (supplier) => {
        Alert.alert('Delete Supplier', 'Are you sure you want to delete this supplier?', [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Delete',
                style: 'destructive',
                onPress: async () => {
                    try {
                        await inventoryApiClient.delete(`/suppliers/${supplier._id}`);
                        fetchSuppliers();
                    } catch (error) {
                        Alert.alert('Error', error.response?.data?.message || 'Failed to delete supplier');
                    }
                }
            }
        ]);
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Text style={styles.backText}>← Back</Text>
                </TouchableOpacity>
                <Text style={styles.title}>Suppliers</Text>
                <TouchableOpacity style={styles.addBtn} onPress={() => setShowModal(true)}>
                    <Text style={styles.addBtnText}>+ Add</Text>
                </TouchableOpacity>
            </View>

            {loading ? (
                <ActivityIndicator size="large" color="#2563eb" />
            ) : (
                <FlatList
                    data={suppliers}
                    keyExtractor={(item) => item._id}
                    contentContainerStyle={{ paddingBottom: 20 }}
                    renderItem={({ item }) => (
                        <View style={styles.card}>
                            <View style={styles.cardHeader}>
                                <Text style={styles.cardTitle}>{item.name}</Text>
                                <View style={styles.cardActions}>
                                    <TouchableOpacity onPress={() => { setEditingSupplier(item); setShowModal(true); }}>
                                        <Text style={styles.actionText}>Edit</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity onPress={() => handleDelete(item)}>
                                        <Text style={styles.deleteText}>Delete</Text>
                                    </TouchableOpacity>
                                </View>
                            </View>
                            <Text style={styles.metaText}>{item.email || 'No email'} • {item.contactNumber || 'No phone'}</Text>
                            <Text style={styles.metaText}>{item.address || 'No address'}</Text>
                            <View style={styles.productCard}>
                                <Text style={styles.productTitle}>{item.productName || 'No product assigned'}</Text>
                                <Text style={styles.productMeta}>Qty: {item.productQuantity ?? 0} | Price: ${Number(item.productPrice ?? 0).toFixed(2)}</Text>
                            </View>
                            {item.notes ? <Text style={styles.notesText}>"{item.notes}"</Text> : null}
                        </View>
                    )}
                />
            )}

            <InventorySupplierModal
                visible={showModal}
                supplier={editingSupplier}
                onClose={() => { setShowModal(false); setEditingSupplier(null); }}
                onSaved={() => {
                    setShowModal(false);
                    setEditingSupplier(null);
                    fetchSuppliers();
                }}
            />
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
    addBtn: {
        backgroundColor: '#2563eb',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 8
    },
    addBtnText: {
        color: '#fff',
        fontWeight: '700'
    },
    card: {
        backgroundColor: '#1E1E24',
        padding: 14,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#2a2a35',
        marginBottom: 12
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center'
    },
    cardTitle: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '700'
    },
    cardActions: {
        flexDirection: 'row',
        gap: 10
    },
    actionText: {
        color: '#60a5fa',
        fontSize: 12
    },
    deleteText: {
        color: '#f87171',
        fontSize: 12
    },
    metaText: {
        color: '#9ca3af',
        fontSize: 12,
        marginTop: 4
    },
    productCard: {
        marginTop: 10,
        padding: 10,
        borderRadius: 10,
        backgroundColor: '#262632'
    },
    productTitle: {
        color: '#e5e7eb',
        fontWeight: '600'
    },
    productMeta: {
        color: '#9ca3af',
        fontSize: 12,
        marginTop: 4
    },
    notesText: {
        color: '#a3a3b2',
        fontSize: 12,
        marginTop: 8,
        fontStyle: 'italic'
    }
});
