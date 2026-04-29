import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import inventoryApiClient from '../api/inventoryApiClient';
import PieChartComponent from '../components/PieChartComponent';
import InventoryProductList from '../components/inventory/InventoryProductList';
import InventoryProductModal from '../components/inventory/InventoryProductModal';
import InventoryStockModal from '../components/inventory/InventoryStockModal';

export default function InventoryDashboardScreen({ navigation }) {
    const [products, setProducts] = useState([]);
    const [suppliers, setSuppliers] = useState([]);
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [role, setRole] = useState('User');

    const [showProductModal, setShowProductModal] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const [stockProduct, setStockProduct] = useState(null);

    const loadUser = async () => {
        const storedUser = await AsyncStorage.getItem('inventoryUser');
        if (!storedUser) {
            navigation.replace('InventoryLogin');
            return;
        }
        try {
            const parsed = JSON.parse(storedUser);
            setRole(parsed.role || 'User');
        } catch (error) {
            setRole('User');
        }
    };

    const fetchDashboardData = async () => {
        try {
            setLoading(true);
            const [productsRes, suppliersRes, notificationsRes] = await Promise.all([
                inventoryApiClient.get('/products'),
                inventoryApiClient.get('/suppliers'),
                inventoryApiClient.get('/notifications')
            ]);
            setProducts(productsRes.data);
            setSuppliers(suppliersRes.data);
            setNotifications(notificationsRes.data);
        } catch (error) {
            Alert.alert('Error', 'Failed to fetch inventory data');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadUser();
    }, []);

    useFocusEffect(
        useCallback(() => {
            fetchDashboardData();
        }, [])
    );

    const handleLogout = async () => {
        await AsyncStorage.multiRemove(['inventoryToken', 'inventoryUser']);
        navigation.replace('InventoryLogin');
    };

    const stats = {
        total: products.length,
        inStock: products.filter((p) => p.status === 'InStock').length,
        lowStock: products.filter((p) => p.status === 'LowStock').length,
        outOfStock: products.filter((p) => p.status === 'OutOfStock').length
    };

    const chartData = [
        { name: 'In Stock', count: stats.inStock, color: '#10B981' },
        { name: 'Low Stock', count: stats.lowStock, color: '#F59E0B' },
        { name: 'Out of Stock', count: stats.outOfStock, color: '#EF4444' }
    ];

    const unreadCount = notifications.filter((n) => !n.isRead).length;
    const isOwner = role === 'Owner';

    const handleDelete = (product) => {
        Alert.alert('Delete Product', 'Are you sure you want to delete this product?', [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Delete',
                style: 'destructive',
                onPress: async () => {
                    try {
                        await inventoryApiClient.delete(`/products/${product._id}`);
                        fetchDashboardData();
                    } catch (error) {
                        Alert.alert('Error', error.response?.data?.message || 'Failed to delete product');
                    }
                }
            }
        ]);
    };

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#2563eb" />
            </View>
        );
    }

    const listHeader = (
        <View>
            <View style={styles.header}>
                <View>
                    <Text style={styles.headerTitle}>Inventory Dashboard</Text>
                    <Text style={styles.headerSubtitle}>Role: {role}</Text>
                </View>
                <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
                    <Text style={styles.logoutText}>Logout</Text>
                </TouchableOpacity>
            </View>

            <View style={styles.quickActions}>
                <TouchableOpacity style={styles.quickBtn} onPress={() => setShowProductModal(true)}>
                    <Text style={styles.quickBtnText}>+ Add Product</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.quickBtn} onPress={() => navigation.navigate('InventorySuppliers')}>
                    <Text style={styles.quickBtnText}>Suppliers</Text>
                </TouchableOpacity>
                {isOwner && (
                    <TouchableOpacity style={styles.quickBtn} onPress={() => navigation.navigate('InventoryUsers')}>
                        <Text style={styles.quickBtnText}>Users</Text>
                    </TouchableOpacity>
                )}
                <TouchableOpacity style={styles.quickBtn} onPress={() => navigation.navigate('InventoryNotifications')}>
                    <Text style={styles.quickBtnText}>Alerts ({unreadCount})</Text>
                </TouchableOpacity>
            </View>

            <View style={styles.statsGrid}>
                <View style={styles.statCard}>
                    <Text style={styles.statLabel}>Total Products</Text>
                    <Text style={styles.statValue}>{stats.total}</Text>
                </View>
                <View style={styles.statCard}>
                    <Text style={styles.statLabel}>In Stock</Text>
                    <Text style={styles.statValue}>{stats.inStock}</Text>
                </View>
                <View style={styles.statCard}>
                    <Text style={styles.statLabel}>Low Stock</Text>
                    <Text style={styles.statValue}>{stats.lowStock}</Text>
                </View>
                <View style={styles.statCard}>
                    <Text style={styles.statLabel}>Out of Stock</Text>
                    <Text style={styles.statValue}>{stats.outOfStock}</Text>
                </View>
            </View>

            <PieChartComponent data={chartData} />

            <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Products</Text>
            </View>
        </View>
    );

    return (
        <View style={styles.container}>
            <InventoryProductList
                header={listHeader}
                products={products}
                onEdit={(product) => { setEditingProduct(product); setShowProductModal(true); }}
                onUpdateStock={(product) => setStockProduct(product)}
                onDelete={handleDelete}
                canDelete={isOwner}
            />

            <InventoryProductModal
                visible={showProductModal}
                product={editingProduct}
                suppliers={suppliers}
                onClose={() => { setShowProductModal(false); setEditingProduct(null); }}
                onSaved={() => {
                    setShowProductModal(false);
                    setEditingProduct(null);
                    fetchDashboardData();
                }}
            />

            <InventoryStockModal
                visible={!!stockProduct}
                product={stockProduct}
                onClose={() => setStockProduct(null)}
                onUpdated={() => {
                    setStockProduct(null);
                    fetchDashboardData();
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
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#0B0B0F'
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16
    },
    headerTitle: {
        color: '#fff',
        fontSize: 22,
        fontWeight: '700'
    },
    headerSubtitle: {
        color: '#9ca3af',
        marginTop: 2,
        fontSize: 12
    },
    logoutBtn: {
        backgroundColor: '#3b1414',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 8
    },
    logoutText: {
        color: '#f87171',
        fontWeight: '700'
    },
    quickActions: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 10,
        marginBottom: 16
    },
    quickBtn: {
        backgroundColor: '#1E1E24',
        paddingHorizontal: 12,
        paddingVertical: 10,
        borderRadius: 10
    },
    quickBtnText: {
        color: '#e5e7eb',
        fontSize: 12,
        fontWeight: '600'
    },
    statsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 10,
        marginBottom: 12
    },
    statCard: {
        flexBasis: '48%',
        backgroundColor: '#1E1E24',
        padding: 12,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#2a2a35'
    },
    statLabel: {
        color: '#9ca3af',
        fontSize: 12
    },
    statValue: {
        color: '#fff',
        fontSize: 20,
        fontWeight: '700'
    },
    sectionHeader: {
        marginTop: 14,
        marginBottom: 8
    },
    sectionTitle: {
        color: '#fff',
        fontSize: 18,
        fontWeight: '700'
    }
});
