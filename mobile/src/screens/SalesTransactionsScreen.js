import React, { useState, useEffect, useCallback } from 'react';
import {
    View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator,
    Alert, Modal, TextInput
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import apiClient from '../api/apiClient';

// Filter Modal Component
const FilterModal = ({ visible, onApply, onClose, onReset }) => {
    const [selectedStatus, setSelectedStatus] = useState('');
    const [dateFrom, setDateFrom] = useState('');
    const [dateTo, setDateTo] = useState('');

    const handleApply = () => {
        onApply({
            status: selectedStatus,
            dateFrom,
            dateTo
        });
    };

    const handleReset = () => {
        setSelectedStatus('');
        setDateFrom('');
        setDateTo('');
        onReset();
    };

    return (
        <Modal visible={visible} transparent animationType="slide">
            <View style={styles.modalOverlay}>
                <View style={styles.filterModalContent}>
                    <View style={styles.filterModalHeader}>
                        <Text style={styles.filterModalTitle}>Filter Transactions</Text>
                        <TouchableOpacity onPress={onClose}>
                            <Text style={styles.filterModalClose}>✕</Text>
                        </TouchableOpacity>
                    </View>

                    {/* Status Filter */}
                    <View style={styles.filterSection}>
                        <Text style={styles.filterLabel}>Status</Text>
                        <View style={styles.statusOptions}>
                            {['All', 'Completed', 'Pending', 'Failed'].map((status) => (
                                <TouchableOpacity
                                    key={status}
                                    style={[
                                        styles.statusOption,
                                        selectedStatus === status && styles.statusOptionActive
                                    ]}
                                    onPress={() => setSelectedStatus(status === 'All' ? '' : status)}
                                >
                                    <Text style={[
                                        styles.statusOptionText,
                                        selectedStatus === status && styles.statusOptionTextActive
                                    ]}>
                                        {status}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>

                    {/* Date Filter */}
                    <View style={styles.filterSection}>
                        <Text style={styles.filterLabel}>Date Range</Text>
                        <TextInput
                            style={styles.dateInput}
                            placeholder="From (YYYY-MM-DD)"
                            placeholderTextColor="#666"
                            value={dateFrom}
                            onChangeText={setDateFrom}
                        />
                        <TextInput
                            style={styles.dateInput}
                            placeholder="To (YYYY-MM-DD)"
                            placeholderTextColor="#666"
                            value={dateTo}
                            onChangeText={setDateTo}
                        />
                    </View>

                    {/* Filter Buttons */}
                    <View style={styles.filterButtons}>
                        <TouchableOpacity
                            style={styles.filterResetBtn}
                            onPress={handleReset}
                        >
                            <Text style={styles.filterResetBtnText}>Reset</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={styles.filterApplyBtn}
                            onPress={handleApply}
                        >
                            <Text style={styles.filterApplyBtnText}>Apply</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </Modal>
    );
};

// Transaction Detail Modal
const TransactionDetailModal = ({ visible, transaction, onClose }) => {
    if (!transaction) return null;

    return (
        <Modal visible={visible} transparent animationType="fade">
            <View style={styles.modalOverlay}>
                <View style={styles.detailModalContent}>
                    <View style={styles.detailModalHeader}>
                        <Text style={styles.detailModalTitle}>Transaction Details</Text>
                        <TouchableOpacity onPress={onClose}>
                            <Text style={styles.detailModalClose}>✕</Text>
                        </TouchableOpacity>
                    </View>

                    <View style={styles.detailSection}>
                        <View style={styles.detailRow}>
                            <Text style={styles.detailLabel}>Invoice ID</Text>
                            <Text style={styles.detailValue}>{transaction.invoiceId}</Text>
                        </View>
                        <View style={styles.detailRow}>
                            <Text style={styles.detailLabel}>Customer</Text>
                            <Text style={styles.detailValue}>{transaction.customerName}</Text>
                        </View>
                        <View style={styles.detailRow}>
                            <Text style={styles.detailLabel}>Date</Text>
                            <Text style={styles.detailValue}>
                                {new Date(transaction.date).toLocaleDateString()}
                            </Text>
                        </View>
                        <View style={styles.detailRow}>
                            <Text style={styles.detailLabel}>Amount</Text>
                            <Text style={styles.detailAmount}>${transaction.amount?.toFixed(2)}</Text>
                        </View>
                        <View style={styles.detailRow}>
                            <Text style={styles.detailLabel}>Payment Method</Text>
                            <Text style={styles.detailValue}>{transaction.paymentMethod}</Text>
                        </View>
                        <View style={styles.detailRow}>
                            <Text style={styles.detailLabel}>Status</Text>
                            <View style={[
                                styles.statusBadge,
                                {
                                    backgroundColor: transaction.status === 'Completed' ? '#10b981' :
                                        transaction.status === 'Pending' ? '#f59e0b' : '#ef4444'
                                }
                            ]}>
                                <Text style={styles.statusBadgeText}>{transaction.status}</Text>
                            </View>
                        </View>

                        {/* Items */}
                        {transaction.items && transaction.items.length > 0 && (
                            <View style={styles.itemsSection}>
                                <Text style={styles.itemsSectionTitle}>Items</Text>
                                {transaction.items.map((item, index) => (
                                    <View key={index} style={styles.itemRow}>
                                        <Text style={styles.itemName}>{item.description}</Text>
                                        <Text style={styles.itemQty}>Qty: {item.quantity}</Text>
                                        <Text style={styles.itemTotal}>
                                            ${(item.quantity * item.unitPrice).toFixed(2)}
                                        </Text>
                                    </View>
                                ))}
                            </View>
                        )}

                        {/* Notes */}
                        {transaction.notes && (
                            <View style={styles.notesSection}>
                                <Text style={styles.notesTitle}>Notes</Text>
                                <Text style={styles.notesContent}>{transaction.notes}</Text>
                            </View>
                        )}
                    </View>

                    <TouchableOpacity style={styles.detailCloseBtn} onPress={onClose}>
                        <Text style={styles.detailCloseBtnText}>Close</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </Modal>
    );
};

// Transaction Item Component
const TransactionListItem = ({ transaction, onPress }) => (
    <TouchableOpacity style={styles.transactionItem} onPress={() => onPress(transaction)}>
        <View style={styles.transactionItemLeft}>
            <Text style={styles.transactionItemId}>{transaction.invoiceId}</Text>
            <Text style={styles.transactionItemCustomer}>{transaction.customerName}</Text>
            <Text style={styles.transactionItemDate}>
                {new Date(transaction.date).toLocaleDateString()}
            </Text>
        </View>
        <View style={styles.transactionItemRight}>
            <Text style={styles.transactionItemAmount}>${transaction.amount?.toFixed(2)}</Text>
            <View style={[
                styles.statusBadge,
                {
                    backgroundColor: transaction.status === 'Completed' ? '#10b981' :
                        transaction.status === 'Pending' ? '#f59e0b' : '#ef4444'
                }
            ]}>
                <Text style={styles.statusBadgeText}>{transaction.status}</Text>
            </View>
        </View>
    </TouchableOpacity>
);

export default function SalesTransactionsScreen({ navigation }) {
    const [transactions, setTransactions] = useState([]);
    const [filteredTransactions, setFilteredTransactions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filterModalVisible, setFilterModalVisible] = useState(false);
    const [detailModalVisible, setDetailModalVisible] = useState(false);
    const [selectedTransaction, setSelectedTransaction] = useState(null);
    const [activeFilters, setActiveFilters] = useState({});

    // Load transactions on screen focus
    useFocusEffect(
        useCallback(() => {
            loadTransactions();
        }, [])
    );

    const loadTransactions = async () => {
        try {
            setLoading(true);

            // TODO: Replace with API call when backend is ready
            // const response = await apiClient.get('/sales/transactions');
            // setTransactions(response.data);

            // Mock data for demonstration
            const mockTransactions = [
                {
                    _id: '1',
                    invoiceId: 'INV-2026-001',
                    date: new Date(2026, 3, 30).toISOString(),
                    customerId: 'CUST-1001',
                    customerName: 'Initech Solutions',
                    amount: 5000,
                    status: 'Completed',
                    paymentMethod: 'Card',
                    items: [
                        { description: 'Professional Services', quantity: 100, unitPrice: 50 }
                    ],
                    notes: 'Q2 Services'
                },
                {
                    _id: '2',
                    invoiceId: 'INV-2026-002',
                    date: new Date(2026, 3, 30).toISOString(),
                    customerId: 'CUST-1005',
                    customerName: 'Massive Dynamic',
                    amount: 3500,
                    status: 'Completed',
                    paymentMethod: 'Digital',
                    items: [
                        { description: 'Software License', quantity: 50, unitPrice: 70 }
                    ],
                    notes: ''
                },
                {
                    _id: '3',
                    invoiceId: 'INV-2026-003',
                    date: new Date(2026, 3, 29).toISOString(),
                    customerId: 'CUST-1009',
                    customerName: 'Acme Corp',
                    amount: 7500,
                    status: 'Pending',
                    paymentMethod: 'Cash',
                    items: [
                        { description: 'Consulting', quantity: 75, unitPrice: 100 }
                    ],
                    notes: 'Pending review'
                },
                {
                    _id: '4',
                    invoiceId: 'INV-2026-004',
                    date: new Date(2026, 3, 29).toISOString(),
                    customerId: 'CUST-1002',
                    customerName: 'Soylent Corp',
                    amount: 2450.50,
                    status: 'Completed',
                    paymentMethod: 'Card',
                    items: [
                        { description: 'Training', quantity: 35, unitPrice: 70 }
                    ],
                    notes: ''
                },
                {
                    _id: '5',
                    invoiceId: 'INV-2026-005',
                    date: new Date(2026, 3, 28).toISOString(),
                    customerId: 'CUST-1010',
                    customerName: 'Umbrella Corp',
                    amount: 12000,
                    status: 'Failed',
                    paymentMethod: 'Card',
                    items: [
                        { description: 'Enterprise Package', quantity: 1, unitPrice: 12000 }
                    ],
                    notes: 'Payment declined'
                }
            ];

            setTransactions(mockTransactions);
            setFilteredTransactions(mockTransactions);

        } catch (error) {
            console.error('Error loading transactions:', error);
            Alert.alert('Error', 'Failed to load transactions');
        } finally {
            setLoading(false);
        }
    };

    // Apply filters
    const applyFilters = (filters) => {
        setActiveFilters(filters);
        setFilterModalVisible(false);

        let filtered = [...transactions];

        // Filter by status
        if (filters.status) {
            filtered = filtered.filter(t => t.status === filters.status);
        }

        // Filter by date range
        if (filters.dateFrom) {
            const dateFrom = new Date(filters.dateFrom);
            filtered = filtered.filter(t => new Date(t.date) >= dateFrom);
        }
        if (filters.dateTo) {
            const dateTo = new Date(filters.dateTo);
            dateTo.setHours(23, 59, 59, 999);
            filtered = filtered.filter(t => new Date(t.date) <= dateTo);
        }

        setFilteredTransactions(filtered);
    };

    // Reset filters
    const resetFilters = () => {
        setActiveFilters({});
        setFilteredTransactions(transactions);
        setFilterModalVisible(false);
    };

    const handleTransactionPress = (transaction) => {
        setSelectedTransaction(transaction);
        setDetailModalVisible(true);
    };

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Text style={styles.backBtn}>← Back</Text>
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Transactions</Text>
                <TouchableOpacity onPress={() => setFilterModalVisible(true)}>
                    <Text style={styles.filterBtn}>⚙️</Text>
                </TouchableOpacity>
            </View>

            {/* Active Filters Display */}
            {Object.keys(activeFilters).length > 0 && (
                <View style={styles.activeFiltersBar}>
                    <Text style={styles.activeFiltersText}>Filters Active</Text>
                    <TouchableOpacity onPress={resetFilters}>
                        <Text style={styles.clearFiltersBtn}>Clear</Text>
                    </TouchableOpacity>
                </View>
            )}

            {/* Transactions List */}
            {loading ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#7C4DFF" />
                </View>
            ) : (
                <FlatList
                    data={filteredTransactions}
                    keyExtractor={(item) => item._id}
                    renderItem={({ item }) => (
                        <TransactionListItem
                            transaction={item}
                            onPress={handleTransactionPress}
                        />
                    )}
                    ListEmptyComponent={
                        <View style={styles.emptyContainer}>
                            <Text style={styles.emptyText}>No transactions found</Text>
                        </View>
                    }
                    contentContainerStyle={styles.listContent}
                    onRefresh={loadTransactions}
                    refreshing={loading}
                />
            )}

            {/* Modals */}
            <FilterModal
                visible={filterModalVisible}
                onApply={applyFilters}
                onClose={() => setFilterModalVisible(false)}
                onReset={resetFilters}
            />

            <TransactionDetailModal
                visible={detailModalVisible}
                transaction={selectedTransaction}
                onClose={() => setDetailModalVisible(false)}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#0B0B0F'
    },
    header: {
        backgroundColor: '#1E1E24',
        padding: 15,
        paddingTop: 30,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderBottomWidth: 1,
        borderBottomColor: '#2A2A35'
    },
    backBtn: {
        color: '#7C4DFF',
        fontSize: 14,
        fontWeight: 'bold'
    },
    headerTitle: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold'
    },
    filterBtn: {
        fontSize: 18
    },
    activeFiltersBar: {
        backgroundColor: '#1E1E24',
        paddingHorizontal: 15,
        paddingVertical: 10,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderBottomWidth: 1,
        borderBottomColor: '#2A2A35'
    },
    activeFiltersText: {
        color: '#7C4DFF',
        fontSize: 12,
        fontWeight: 'bold'
    },
    clearFiltersBtn: {
        color: '#ef4444',
        fontSize: 12,
        fontWeight: 'bold'
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center'
    },
    listContent: {
        padding: 15
    },
    transactionItem: {
        flexDirection: 'row',
        backgroundColor: '#1E1E24',
        borderRadius: 10,
        padding: 12,
        marginBottom: 8,
        justifyContent: 'space-between',
        alignItems: 'center'
    },
    transactionItemLeft: {
        flex: 1
    },
    transactionItemId: {
        color: '#fff',
        fontSize: 14,
        fontWeight: 'bold'
    },
    transactionItemCustomer: {
        color: '#aaa',
        fontSize: 12,
        marginTop: 3
    },
    transactionItemDate: {
        color: '#666',
        fontSize: 11,
        marginTop: 2
    },
    transactionItemRight: {
        alignItems: 'flex-end'
    },
    transactionItemAmount: {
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
    statusBadgeText: {
        color: '#fff',
        fontSize: 10,
        fontWeight: 'bold'
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 50
    },
    emptyText: {
        color: '#aaa',
        fontSize: 16,
        textAlign: 'center'
    },
    // Filter Modal Styles
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        justifyContent: 'flex-end'
    },
    filterModalContent: {
        backgroundColor: '#1E1E24',
        borderTopLeftRadius: 15,
        borderTopRightRadius: 15,
        padding: 20,
        paddingBottom: 30
    },
    filterModalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
        paddingBottomWidth: 1,
        paddingBottomColor: '#2A2A35'
    },
    filterModalTitle: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold'
    },
    filterModalClose: {
        color: '#aaa',
        fontSize: 20
    },
    filterSection: {
        marginBottom: 20
    },
    filterLabel: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 10
    },
    statusOptions: {
        flexDirection: 'row',
        gap: 8,
        flexWrap: 'wrap'
    },
    statusOption: {
        borderWidth: 1,
        borderColor: '#2A2A35',
        borderRadius: 6,
        paddingHorizontal: 12,
        paddingVertical: 6
    },
    statusOptionActive: {
        backgroundColor: '#7C4DFF',
        borderColor: '#7C4DFF'
    },
    statusOptionText: {
        color: '#aaa',
        fontSize: 12
    },
    statusOptionTextActive: {
        color: '#fff',
        fontWeight: 'bold'
    },
    dateInput: {
        backgroundColor: '#0B0B0F',
        borderWidth: 1,
        borderColor: '#2A2A35',
        borderRadius: 6,
        padding: 10,
        color: '#fff',
        fontSize: 12,
        marginBottom: 8
    },
    filterButtons: {
        flexDirection: 'row',
        gap: 10,
        marginTop: 20
    },
    filterResetBtn: {
        flex: 1,
        borderWidth: 1,
        borderColor: '#2A2A35',
        borderRadius: 6,
        padding: 12,
        alignItems: 'center'
    },
    filterResetBtnText: {
        color: '#aaa',
        fontSize: 14,
        fontWeight: 'bold'
    },
    filterApplyBtn: {
        flex: 1,
        backgroundColor: '#7C4DFF',
        borderRadius: 6,
        padding: 12,
        alignItems: 'center'
    },
    filterApplyBtnText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: 'bold'
    },
    // Detail Modal Styles
    detailModalContent: {
        backgroundColor: '#1E1E24',
        borderTopLeftRadius: 15,
        borderTopRightRadius: 15,
        padding: 20,
        paddingBottom: 30,
        maxHeight: '90%'
    },
    detailModalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
        paddingBottomWidth: 1,
        paddingBottomColor: '#2A2A35'
    },
    detailModalTitle: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold'
    },
    detailModalClose: {
        color: '#aaa',
        fontSize: 20
    },
    detailSection: {
        marginBottom: 20
    },
    detailRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#2A2A35'
    },
    detailLabel: {
        color: '#aaa',
        fontSize: 12,
        fontWeight: '600'
    },
    detailValue: {
        color: '#fff',
        fontSize: 13,
        fontWeight: '600'
    },
    detailAmount: {
        color: '#10b981',
        fontSize: 13,
        fontWeight: 'bold'
    },
    itemsSection: {
        marginTop: 15,
        paddingTop: 15,
        borderTopWidth: 1,
        borderTopColor: '#2A2A35'
    },
    itemsSectionTitle: {
        color: '#fff',
        fontSize: 13,
        fontWeight: 'bold',
        marginBottom: 10
    },
    itemRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 6
    },
    itemName: {
        color: '#aaa',
        fontSize: 11,
        flex: 1
    },
    itemQty: {
        color: '#aaa',
        fontSize: 11,
        marginHorizontal: 5
    },
    itemTotal: {
        color: '#fff',
        fontSize: 11,
        fontWeight: '600'
    },
    notesSection: {
        marginTop: 15,
        paddingTop: 15,
        borderTopWidth: 1,
        borderTopColor: '#2A2A35'
    },
    notesTitle: {
        color: '#fff',
        fontSize: 13,
        fontWeight: 'bold',
        marginBottom: 8
    },
    notesContent: {
        color: '#aaa',
        fontSize: 12,
        lineHeight: 18
    },
    detailCloseBtn: {
        backgroundColor: '#7C4DFF',
        borderRadius: 6,
        padding: 12,
        alignItems: 'center'
    },
    detailCloseBtnText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: 'bold'
    }
});
