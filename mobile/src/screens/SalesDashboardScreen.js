//Implement Sales Summary section here using existing UI components.
import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, Alert, ScrollView } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import apiClient from '../api/apiClient';

// Sales Summary Card Component
const SummaryCard = ({ title, value, icon, bgColor }) => (
    <View style={[styles.summaryCard, { backgroundColor: bgColor }]}>
        <Text style={styles.summaryIcon}>{icon}</Text>
        <Text style={styles.summaryTitle}>{title}</Text>
        <Text style={styles.summaryValue}>{value}</Text>
    </View>
);

// Transaction Item Component
const TransactionItem = ({ transaction, onPress }) => (
    <TouchableOpacity style={styles.transactionItem} onPress={() => onPress(transaction)}>
        <View style={styles.transactionLeft}>
            <Text style={styles.transactionId}>{transaction.invoiceId}</Text>
            <Text style={styles.transactionDate}>{new Date(transaction.date).toLocaleDateString()}</Text>
        </View>
        <View style={styles.transactionRight}>
            <Text style={styles.transactionAmount}>${transaction.amount?.toFixed(2) || '0.00'}</Text>
            <View style={[
                styles.statusBadge,
                {
                    backgroundColor: transaction.status === 'Completed' ? '#10b981' :
                        transaction.status === 'Pending' ? '#f59e0b' : '#ef4444'
                }
            ]}>
                <Text style={styles.statusText}>{transaction.status}</Text>
            </View>
        </View>
    </TouchableOpacity>
);

export default function SalesDashboardScreen({ navigation, route }) {
    const [salesData, setSalesData] = useState({
        totalSalesToday: 0,
        transactionCount: 0,
        totalRevenue: 0
    });
    const [recentTransactions, setRecentTransactions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [username, setUsername] = useState('');

    // Load user info and fetch sales data
    useEffect(() => {
        const loadUserInfo = async () => {
            try {
                const storedUsername = await AsyncStorage.getItem('username');
                if (storedUsername) setUsername(storedUsername);
            } catch (error) {
                console.error('Error loading user info:', error);
            }
        };
        loadUserInfo();
    }, []);

    // Fetch sales data from mock/API
    const fetchSalesData = async () => {
        try {
            setLoading(true);

            // Fetch today's summary and all transactions concurrently
            const [summaryResponse, transactionsResponse] = await Promise.all([
                apiClient.get('/sales/summary/daily'),
                apiClient.get('/sales/transactions')
            ]);

            // Map backend response specifically to dashboard state format
            setSalesData({
                totalSalesToday: summaryResponse.data.totalRevenue,
                transactionCount: summaryResponse.data.transactionCount,
                totalRevenue: summaryResponse.data.totalRevenue
            });

            // Take only the top 5 most recent transactions for the dashboard view
            setRecentTransactions(transactionsResponse.data.slice(0, 5));


        } catch (error) {
            console.error('Error fetching sales data:', error);
            Alert.alert('Error', 'Failed to load sales data');
        } finally {
            setLoading(false);
        }
    };

    // Refresh data on screen focus
    useFocusEffect(
        useCallback(() => {
            fetchSalesData();
        }, [])
    );

    const handleLogout = async () => {
        try {
            await AsyncStorage.multiRemove(['userToken', 'username', 'userRole']);
            navigation.replace('Login');
        } catch (error) {
            Alert.alert('Error', 'Failed to logout');
        }
    };

    const handleTransactionPress = (transaction) => {
        // Navigate to transaction details
        navigation.navigate('SalesTransactionDetail', { transaction });
    };

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <View style={styles.headerTopRow}>
                    <View>
                        <Text style={styles.headerTitle}>Sales Dashboard</Text>
                        <Text style={styles.greeting}>Welcome back, {username}! 👋</Text>
                    </View>
                    <TouchableOpacity onPress={handleLogout} style={styles.logoutBtn}>
                        <Text style={styles.logoutBtnText}>🚪</Text>
                    </TouchableOpacity>
                </View>
            </View>

            {loading ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#7C4DFF" />
                </View>
            ) : (
                <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                    {/* Summary Cards */}
                    <View style={styles.summaryContainer}>
                        <SummaryCard
                            title="Today's Sales"
                            value={`$${salesData.totalSalesToday.toLocaleString('en-US', { maximumFractionDigits: 0 })}`}
                            icon="📈"
                            bgColor="#1f3a3a"
                        />
                        <SummaryCard
                            title="Transactions"
                            value={salesData.transactionCount.toString()}
                            icon="🧾"
                            bgColor="#2d1f3a"
                        />
                        <SummaryCard
                            title="Total Revenue"
                            value={`$${salesData.totalRevenue.toLocaleString('en-US', { maximumFractionDigits: 0 })}`}
                            icon="💰"
                            bgColor="#3a2d1f"
                        />
                    </View>

                    {/* Action Buttons */}
                    <View style={styles.actionButtons}>
                        <TouchableOpacity
                            style={[styles.actionBtn, styles.createInvoiceBtn]}
                            onPress={() => navigation.navigate('SalesInvoice')}
                        >
                            <Text style={styles.actionBtnIcon}>📄</Text>
                            <Text style={styles.actionBtnText}>Create Invoice</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.actionBtn, styles.viewTransactionsBtn]}
                            onPress={() => navigation.navigate('SalesTransactions')}
                        >
                            <Text style={styles.actionBtnIcon}>📊</Text>
                            <Text style={styles.actionBtnText}>View All</Text>
                        </TouchableOpacity>
                    </View>

                    {/* Manage Invoices Button */}
                    <TouchableOpacity
                        style={styles.manageInvoicesBtn}
                        onPress={() => navigation.navigate('SalesInvoiceManagement')}
                    >
                        <Text style={styles.manageInvoicesBtnIcon}>⚙️</Text>
                        <Text style={styles.manageInvoicesBtnText}>Manage Invoices</Text>
                        <Text style={styles.manageInvoicesBtnArrow}>→</Text>
                    </TouchableOpacity>

                    <View style={styles.reviewButtons}>
                        <TouchableOpacity
                            style={[styles.reviewBtn, styles.reviewsBtn]}
                            onPress={() => navigation.navigate('Reviews')}
                        >
                            <Text style={styles.reviewBtnText}>Reviews</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.reviewBtn, styles.notificationsBtn]}
                            onPress={() => navigation.navigate('Notifications')}
                        >
                            <Text style={styles.reviewBtnText}>Review Alerts</Text>
                        </TouchableOpacity>
                    </View>

                    {/* Recent Transactions */}
                    <View style={styles.transactionSection}>
                        <View style={styles.transactionHeader}>
                            <Text style={styles.transactionSectionTitle}>Recent Transactions</Text>
                            <TouchableOpacity onPress={fetchSalesData}>
                                <Text style={styles.refreshBtn}>🔄</Text>
                            </TouchableOpacity>
                        </View>

                        {recentTransactions.length > 0 ? (
                            <FlatList
                                data={recentTransactions}
                                keyExtractor={(item) => item._id}
                                renderItem={({ item }) => (
                                    <TransactionItem
                                        transaction={item}
                                        onPress={handleTransactionPress}
                                    />
                                )}
                                scrollEnabled={false}
                            />
                        ) : (
                            <Text style={styles.emptyText}>No transactions yet</Text>
                        )}
                    </View>

                    {/* Footer spacing */}
                    <View style={{ height: 20 }} />
                </ScrollView>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#0B0B0F',
    },
    header: {
        backgroundColor: '#1E1E24',
        padding: 15,
        paddingTop: 30,
        borderBottomWidth: 1,
        borderBottomColor: '#2A2A35'
    },
    headerTopRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start'
    },
    headerTitle: {
        color: '#fff',
        fontSize: 24,
        fontWeight: 'bold'
    },
    greeting: {
        color: '#aaa',
        fontSize: 12,
        marginTop: 4
    },
    logoutBtn: {
        backgroundColor: '#ef4444',
        width: 40,
        height: 40,
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center'
    },
    logoutBtnText: {
        fontSize: 18
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center'
    },
    content: {
        flex: 1,
        padding: 15
    },
    summaryContainer: {
        marginBottom: 20,
        gap: 10
    },
    summaryCard: {
        borderRadius: 12,
        padding: 15,
        marginBottom: 5
    },
    summaryIcon: {
        fontSize: 28,
        marginBottom: 8
    },
    summaryTitle: {
        color: '#aaa',
        fontSize: 12,
        fontWeight: '600',
        marginBottom: 6
    },
    summaryValue: {
        color: '#fff',
        fontSize: 20,
        fontWeight: 'bold'
    },
    actionButtons: {
        flexDirection: 'row',
        gap: 10,
        marginBottom: 15
    },
    actionBtn: {
        flex: 1,
        borderRadius: 12,
        padding: 15,
        alignItems: 'center',
        justifyContent: 'center'
    },
    createInvoiceBtn: {
        backgroundColor: '#7C4DFF'
    },
    viewTransactionsBtn: {
        backgroundColor: '#10b981'
    },
    manageInvoicesBtn: {
        backgroundColor: '#3B82F6',
        flexDirection: 'row',
        padding: 15,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 20
    },
    manageInvoicesBtnIcon: {
        fontSize: 20,
        marginRight: 10
    },
    manageInvoicesBtnText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '600',
        flex: 1
    },
    manageInvoicesBtnArrow: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold'
    },
    reviewButtons: {
        flexDirection: 'row',
        gap: 10,
        marginBottom: 20
    },
    reviewBtn: {
        flex: 1,
        borderRadius: 12,
        padding: 14,
        alignItems: 'center'
    },
    reviewsBtn: {
        backgroundColor: '#7C4DFF'
    },
    notificationsBtn: {
        backgroundColor: '#2563eb'
    },
    reviewBtnText: {
        color: '#fff',
        fontSize: 13,
        fontWeight: 'bold'
    },
    actionBtnIcon: {
        fontSize: 24,
        marginBottom: 5
    },
    actionBtnText: {
        color: '#fff',
        fontSize: 13,
        fontWeight: 'bold',
        textAlign: 'center'
    },
    transactionSection: {
        marginTop: 10
    },
    transactionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12
    },
    transactionSectionTitle: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold'
    },
    refreshBtn: {
        fontSize: 18
    },
    transactionItem: {
        flexDirection: 'row',
        backgroundColor: '#1E1E24',
        padding: 12,
        borderRadius: 10,
        marginBottom: 8,
        justifyContent: 'space-between',
        alignItems: 'center'
    },
    transactionLeft: {
        flex: 1
    },
    transactionId: {
        color: '#fff',
        fontSize: 14,
        fontWeight: 'bold'
    },
    transactionDate: {
        color: '#aaa',
        fontSize: 12,
        marginTop: 3
    },
    transactionRight: {
        alignItems: 'flex-end'
    },
    transactionAmount: {
        color: '#fff',
        fontSize: 14,
        fontWeight: 'bold',
        marginBottom: 4
    },
    statusBadge: {
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 6
    },
    statusText: {
        color: '#fff',
        fontSize: 10,
        fontWeight: 'bold'
    },
    emptyText: {
        color: '#aaa',
        textAlign: 'center',
        paddingVertical: 20,
        fontSize: 14
    }
});
