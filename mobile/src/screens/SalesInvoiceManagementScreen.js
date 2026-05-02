import React, { useState, useEffect, useCallback } from 'react';
import {
    View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Modal,
    FlatList, ActivityIndicator, TextInput, Switch
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import apiClient from '../api/apiClient';
import { useFocusEffect } from '@react-navigation/native';

// Invoice Management Screen - View, Edit, Delete Invoices
const SalesInvoiceManagementScreen = ({ navigation }) => {
    const [invoices, setInvoices] = useState([]);
    const [filteredInvoices, setFilteredInvoices] = useState([]);
    const [loading, setLoading] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [editModalVisible, setEditModalVisible] = useState(false);
    const [selectedInvoice, setSelectedInvoice] = useState(null);
    const [editedInvoice, setEditedInvoice] = useState(null);
    const [filterStatus, setFilterStatus] = useState('all');

    // Mock invoice data
    const mockInvoices = [
        {
            id: 'INV-001',
            invoiceNumber: 'INV-001',
            customerName: 'Acme Corporation',
            customerId: 'CUST-001',
            date: '2026-04-28',
            totalAmount: 5000,
            status: 'Completed',
            paymentMethod: 'Card',
            items: [
                { id: 1, description: 'Product A', quantity: 5, unitPrice: 500, tax: 5 },
                { id: 2, description: 'Product B', quantity: 3, unitPrice: 500, tax: 5 }
            ],
            notes: 'Standard order'
        },
        {
            id: 'INV-002',
            invoiceNumber: 'INV-002',
            customerName: 'Tech Solutions Inc',
            customerId: 'CUST-002',
            date: '2026-04-27',
            totalAmount: 3200,
            status: 'Pending',
            paymentMethod: 'Cash',
            items: [
                { id: 1, description: 'Service Package', quantity: 1, unitPrice: 3000, tax: 10 }
            ],
            notes: 'Custom service'
        },
        {
            id: 'INV-003',
            invoiceNumber: 'INV-003',
            customerName: 'Global Traders',
            customerId: 'CUST-003',
            date: '2026-04-26',
            totalAmount: 7500,
            status: 'Completed',
            paymentMethod: 'Digital',
            items: [
                { id: 1, description: 'Bulk Order', quantity: 10, unitPrice: 700, tax: 15 }
            ],
            notes: 'Wholesale'
        },
        {
            id: 'INV-004',
            invoiceNumber: 'INV-004',
            customerName: 'Quick Commerce',
            customerId: 'CUST-004',
            date: '2026-04-25',
            totalAmount: 1500,
            status: 'Failed',
            paymentMethod: 'Card',
            items: [
                { id: 1, description: 'Small Order', quantity: 2, unitPrice: 700, tax: 5 }
            ],
            notes: 'Retail order'
        },
        {
            id: 'INV-005',
            invoiceNumber: 'INV-005',
            customerName: 'Enterprise Plus',
            customerId: 'CUST-005',
            date: '2026-04-24',
            totalAmount: 12000,
            status: 'Pending',
            paymentMethod: 'Cash',
            items: [
                { id: 1, description: 'Enterprise Package', quantity: 1, unitPrice: 10000, tax: 20 },
                { id: 2, description: 'Support Services', quantity: 1, unitPrice: 1500, tax: 5 }
            ],
            notes: 'Major contract'
        }
    ];

    // Load invoices on screen focus
    useFocusEffect(
        useCallback(() => {
            loadInvoices();
        }, [])
    );

    // Load invoices
    const loadInvoices = async () => {
        try {
            setLoading(true);
            // TODO: Replace with real API call
            // const response = await apiClient.get('/sales/invoices');
            // setInvoices(response.data);
            setInvoices(mockInvoices);
        } catch (error) {
            console.error('Error loading invoices:', error);
            Alert.alert('Error', 'Failed to load invoices');
        } finally {
            setLoading(false);
        }
    };

    // Filter invoices based on search and status
    useEffect(() => {
        let filtered = invoices;

        // Filter by status
        if (filterStatus !== 'all') {
            filtered = filtered.filter(inv => inv.status.toLowerCase() === filterStatus.toLowerCase());
        }

        // Filter by search query (customer name or invoice number)
        if (searchQuery.trim()) {
            filtered = filtered.filter(inv =>
                inv.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                inv.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase())
            );
        }

        setFilteredInvoices(filtered);
    }, [invoices, searchQuery, filterStatus]);

    // Open edit modal
    const handleEditInvoice = (invoice) => {
        setSelectedInvoice(invoice);
        setEditedInvoice({ ...invoice });
        setEditModalVisible(true);
    };

    // Save edited invoice
    const handleSaveInvoice = async () => {
        if (!editedInvoice.customerName.trim()) {
            Alert.alert('Error', 'Customer name is required');
            return;
        }

        try {
            setLoading(true);
            // TODO: Replace with real API call
            // await apiClient.put(`/sales/invoices/${editedInvoice.id}`, editedInvoice);
            
            // Update local state
            setInvoices(invoices.map(inv => inv.id === editedInvoice.id ? editedInvoice : inv));
            setEditModalVisible(false);
            Alert.alert('Success', 'Invoice updated successfully');
        } catch (error) {
            console.error('Error updating invoice:', error);
            Alert.alert('Error', 'Failed to update invoice');
        } finally {
            setLoading(false);
        }
    };

    // Delete invoice
    const handleDeleteInvoice = (invoiceId, invoiceNumber) => {
        Alert.alert(
            'Delete Invoice',
            `Are you sure you want to delete ${invoiceNumber}?`,
            [
                { text: 'Cancel', onPress: () => {} },
                {
                    text: 'Delete',
                    onPress: async () => {
                        try {
                            setLoading(true);
                            // TODO: Replace with real API call
                            // await apiClient.delete(`/sales/invoices/${invoiceId}`);
                            
                            // Update local state
                            setInvoices(invoices.filter(inv => inv.id !== invoiceId));
                            Alert.alert('Success', 'Invoice deleted successfully');
                        } catch (error) {
                            console.error('Error deleting invoice:', error);
                            Alert.alert('Error', 'Failed to delete invoice');
                        } finally {
                            setLoading(false);
                        }
                    },
                    style: 'destructive'
                }
            ]
        );
    };

    // Get status color
    const getStatusColor = (status) => {
        switch (status?.toLowerCase()) {
            case 'completed':
                return '#10b981';
            case 'pending':
                return '#f59e0b';
            case 'failed':
                return '#ef4444';
            default:
                return '#6b7280';
        }
    };

    // Invoice List Item
    const renderInvoiceItem = ({ item }) => (
        <View style={styles.invoiceCard}>
            <View style={styles.invoiceHeader}>
                <View style={styles.invoiceInfo}>
                    <Text style={styles.invoiceNumber}>{item.invoiceNumber}</Text>
                    <Text style={styles.customerName}>{item.customerName}</Text>
                </View>
                <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
                    <Text style={styles.statusText}>{item.status}</Text>
                </View>
            </View>

            <View style={styles.invoiceDetails}>
                <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Date:</Text>
                    <Text style={styles.detailValue}>{item.date}</Text>
                </View>
                <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Amount:</Text>
                    <Text style={styles.detailValue}>${item.totalAmount.toFixed(2)}</Text>
                </View>
                <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Payment:</Text>
                    <Text style={styles.detailValue}>{item.paymentMethod}</Text>
                </View>
            </View>

            <View style={styles.invoiceActions}>
                <TouchableOpacity
                    style={[styles.actionBtn, styles.editBtn]}
                    onPress={() => handleEditInvoice(item)}
                >
                    <Text style={styles.actionBtnText}>✏️ Edit</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.actionBtn, styles.deleteBtn]}
                    onPress={() => handleDeleteInvoice(item.id, item.invoiceNumber)}
                >
                    <Text style={styles.actionBtnText}>🗑️ Delete</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.actionBtn, styles.viewBtn]}
                    onPress={() => navigation.navigate('SalesTransactionDetail', { transaction: item })}
                >
                    <Text style={styles.actionBtnText}>👁️ View</Text>
                </TouchableOpacity>
            </View>
        </View>
    );

    if (loading && !invoices.length) {
        return (
            <View style={styles.centerContainer}>
                <ActivityIndicator size="large" color="#7C4DFF" />
                <Text style={styles.loadingText}>Loading invoices...</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Manage Invoices</Text>
                <TouchableOpacity
                    style={styles.createBtn}
                    onPress={() => navigation.navigate('SalesInvoice')}
                >
                    <Text style={styles.createBtnText}>➕ New</Text>
                </TouchableOpacity>
            </View>

            {/* Search and Filter */}
            <View style={styles.searchContainer}>
                <TextInput
                    style={styles.searchInput}
                    placeholder="Search by customer or invoice #"
                    placeholderTextColor="#9CA3AF"
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                />
            </View>

            {/* Filter Tabs */}
            <View style={styles.filterTabs}>
                {['all', 'Pending', 'Completed', 'Failed'].map((status) => (
                    <TouchableOpacity
                        key={status}
                        style={[
                            styles.filterTab,
                            filterStatus === status && styles.filterTabActive
                        ]}
                        onPress={() => setFilterStatus(status)}
                    >
                        <Text style={[
                            styles.filterTabText,
                            filterStatus === status && styles.filterTabTextActive
                        ]}>
                            {status === 'all' ? 'All' : status}
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>

            {/* Invoices List */}
            {filteredInvoices.length === 0 ? (
                <View style={styles.emptyContainer}>
                    <Text style={styles.emptyIcon}>📋</Text>
                    <Text style={styles.emptyTitle}>No invoices found</Text>
                    <Text style={styles.emptyText}>Create a new invoice to get started</Text>
                    <TouchableOpacity
                        style={styles.emptyCreateBtn}
                        onPress={() => navigation.navigate('SalesInvoice')}
                    >
                        <Text style={styles.emptyCreateBtnText}>Create Invoice</Text>
                    </TouchableOpacity>
                </View>
            ) : (
                <FlatList
                    data={filteredInvoices}
                    renderItem={renderInvoiceItem}
                    keyExtractor={(item) => item.id}
                    contentContainerStyle={styles.listContainer}
                    scrollEnabled={true}
                />
            )}

            {/* Edit Invoice Modal */}
            <Modal visible={editModalVisible} transparent animationType="slide">
                <View style={styles.modalOverlay}>
                    <View style={styles.editModalContent}>
                        <View style={styles.editModalHeader}>
                            <Text style={styles.editModalTitle}>Edit Invoice</Text>
                            <TouchableOpacity onPress={() => setEditModalVisible(false)}>
                                <Text style={styles.editModalClose}>✕</Text>
                            </TouchableOpacity>
                        </View>

                        {editedInvoice && (
                            <ScrollView style={styles.editForm}>
                                {/* Customer Name */}
                                <Text style={styles.editLabel}>Customer Name</Text>
                                <TextInput
                                    style={styles.editInput}
                                    placeholder="Customer name"
                                    value={editedInvoice.customerName}
                                    onChangeText={(text) =>
                                        setEditedInvoice({ ...editedInvoice, customerName: text })
                                    }
                                />

                                {/* Invoice Number */}
                                <Text style={styles.editLabel}>Invoice Number</Text>
                                <TextInput
                                    style={[styles.editInput, styles.disabledInput]}
                                    placeholder="Invoice number"
                                    value={editedInvoice.invoiceNumber}
                                    editable={false}
                                />

                                {/* Date */}
                                <Text style={styles.editLabel}>Date</Text>
                                <TextInput
                                    style={styles.editInput}
                                    placeholder="YYYY-MM-DD"
                                    value={editedInvoice.date}
                                    onChangeText={(text) =>
                                        setEditedInvoice({ ...editedInvoice, date: text })
                                    }
                                />

                                {/* Total Amount */}
                                <Text style={styles.editLabel}>Total Amount</Text>
                                <TextInput
                                    style={styles.editInput}
                                    placeholder="0.00"
                                    keyboardType="decimal-pad"
                                    value={editedInvoice.totalAmount.toString()}
                                    onChangeText={(text) =>
                                        setEditedInvoice({
                                            ...editedInvoice,
                                            totalAmount: parseFloat(text) || 0
                                        })
                                    }
                                />

                                {/* Payment Method */}
                                <Text style={styles.editLabel}>Payment Method</Text>
                                <View style={styles.paymentMethodsContainer}>
                                    {['Cash', 'Card', 'Digital'].map((method) => (
                                        <TouchableOpacity
                                            key={method}
                                            style={[
                                                styles.paymentMethodOption,
                                                editedInvoice.paymentMethod === method &&
                                                styles.paymentMethodSelected
                                            ]}
                                            onPress={() =>
                                                setEditedInvoice({
                                                    ...editedInvoice,
                                                    paymentMethod: method
                                                })
                                            }
                                        >
                                            <Text style={styles.paymentMethodText}>{method}</Text>
                                        </TouchableOpacity>
                                    ))}
                                </View>

                                {/* Status */}
                                <Text style={styles.editLabel}>Status</Text>
                                <View style={styles.statusOptionsContainer}>
                                    {['Pending', 'Completed', 'Failed'].map((status) => (
                                        <TouchableOpacity
                                            key={status}
                                            style={[
                                                styles.statusOptionBtn,
                                                editedInvoice.status === status &&
                                                styles.statusOptionSelected
                                            ]}
                                            onPress={() =>
                                                setEditedInvoice({
                                                    ...editedInvoice,
                                                    status: status
                                                })
                                            }
                                        >
                                            <Text style={styles.statusOptionText}>{status}</Text>
                                        </TouchableOpacity>
                                    ))}
                                </View>

                                {/* Notes */}
                                <Text style={styles.editLabel}>Notes</Text>
                                <TextInput
                                    style={[styles.editInput, styles.notesInput]}
                                    placeholder="Add notes..."
                                    multiline
                                    numberOfLines={3}
                                    value={editedInvoice.notes}
                                    onChangeText={(text) =>
                                        setEditedInvoice({ ...editedInvoice, notes: text })
                                    }
                                />

                                {/* Save Button */}
                                <TouchableOpacity
                                    style={styles.saveBtn}
                                    onPress={handleSaveInvoice}
                                    disabled={loading}
                                >
                                    {loading ? (
                                        <ActivityIndicator color="#fff" />
                                    ) : (
                                        <Text style={styles.saveBtnText}>Save Changes</Text>
                                    )}
                                </TouchableOpacity>

                                {/* Cancel Button */}
                                <TouchableOpacity
                                    style={styles.cancelBtn}
                                    onPress={() => setEditModalVisible(false)}
                                >
                                    <Text style={styles.cancelBtnText}>Cancel</Text>
                                </TouchableOpacity>
                            </ScrollView>
                        )}
                    </View>
                </View>
            </Modal>
        </View>
    );
};

// Styles
const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#0B0B0F',
    },
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#0B0B0F',
    },
    loadingText: {
        color: '#E5E5EA',
        marginTop: 10,
        fontSize: 16,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 16,
        backgroundColor: '#1E1E24',
    },
    headerTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#E5E5EA',
    },
    createBtn: {
        backgroundColor: '#7C4DFF',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 6,
    },
    createBtnText: {
        color: '#fff',
        fontWeight: '600',
        fontSize: 14,
    },
    searchContainer: {
        paddingHorizontal: 16,
        paddingVertical: 12,
    },
    searchInput: {
        backgroundColor: '#1E1E24',
        color: '#E5E5EA',
        paddingHorizontal: 12,
        paddingVertical: 10,
        borderRadius: 8,
        fontSize: 14,
        borderWidth: 1,
        borderColor: '#2D2D32',
    },
    filterTabs: {
        flexDirection: 'row',
        paddingHorizontal: 16,
        paddingVertical: 8,
        gap: 8,
    },
    filterTab: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 6,
        backgroundColor: '#1E1E24',
        borderWidth: 1,
        borderColor: '#2D2D32',
    },
    filterTabActive: {
        backgroundColor: '#7C4DFF',
        borderColor: '#7C4DFF',
    },
    filterTabText: {
        color: '#9CA3AF',
        fontSize: 12,
        fontWeight: '500',
    },
    filterTabTextActive: {
        color: '#fff',
    },
    listContainer: {
        paddingHorizontal: 16,
        paddingVertical: 12,
        gap: 12,
    },
    invoiceCard: {
        backgroundColor: '#1E1E24',
        borderRadius: 12,
        padding: 16,
        borderLeftWidth: 4,
        borderLeftColor: '#7C4DFF',
        marginBottom: 8,
    },
    invoiceHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 12,
    },
    invoiceInfo: {
        flex: 1,
    },
    invoiceNumber: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#E5E5EA',
    },
    customerName: {
        fontSize: 14,
        color: '#9CA3AF',
        marginTop: 4,
    },
    statusBadge: {
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 4,
        marginLeft: 8,
    },
    statusText: {
        color: '#fff',
        fontSize: 11,
        fontWeight: '600',
    },
    invoiceDetails: {
        backgroundColor: '#0B0B0F',
        borderRadius: 8,
        paddingVertical: 8,
        paddingHorizontal: 12,
        marginBottom: 12,
    },
    detailRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 4,
    },
    detailLabel: {
        color: '#9CA3AF',
        fontSize: 12,
    },
    detailValue: {
        color: '#E5E5EA',
        fontSize: 12,
        fontWeight: '500',
    },
    invoiceActions: {
        flexDirection: 'row',
        gap: 8,
    },
    actionBtn: {
        flex: 1,
        paddingVertical: 8,
        paddingHorizontal: 8,
        borderRadius: 6,
        alignItems: 'center',
    },
    editBtn: {
        backgroundColor: '#3B82F6',
    },
    deleteBtn: {
        backgroundColor: '#EF4444',
    },
    viewBtn: {
        backgroundColor: '#7C4DFF',
    },
    actionBtnText: {
        color: '#fff',
        fontSize: 12,
        fontWeight: '600',
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 32,
    },
    emptyIcon: {
        fontSize: 48,
        marginBottom: 12,
    },
    emptyTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#E5E5EA',
        marginBottom: 8,
        textAlign: 'center',
    },
    emptyText: {
        fontSize: 14,
        color: '#9CA3AF',
        marginBottom: 20,
        textAlign: 'center',
    },
    emptyCreateBtn: {
        backgroundColor: '#7C4DFF',
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 8,
    },
    emptyCreateBtnText: {
        color: '#fff',
        fontWeight: '600',
        fontSize: 14,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        justifyContent: 'flex-end',
    },
    editModalContent: {
        backgroundColor: '#1E1E24',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        maxHeight: '85%',
    },
    editModalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#2D2D32',
    },
    editModalTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#E5E5EA',
    },
    editModalClose: {
        fontSize: 24,
        color: '#9CA3AF',
    },
    editForm: {
        paddingHorizontal: 16,
        paddingVertical: 16,
    },
    editLabel: {
        fontSize: 14,
        fontWeight: '600',
        color: '#E5E5EA',
        marginBottom: 8,
        marginTop: 12,
    },
    editInput: {
        backgroundColor: '#0B0B0F',
        color: '#E5E5EA',
        paddingHorizontal: 12,
        paddingVertical: 10,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#2D2D32',
        fontSize: 14,
    },
    disabledInput: {
        backgroundColor: '#0B0B0F',
        opacity: 0.6,
    },
    notesInput: {
        minHeight: 80,
        textAlignVertical: 'top',
        paddingTop: 10,
    },
    paymentMethodsContainer: {
        flexDirection: 'row',
        gap: 8,
    },
    paymentMethodOption: {
        flex: 1,
        paddingVertical: 10,
        paddingHorizontal: 8,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#2D2D32',
        backgroundColor: '#0B0B0F',
        alignItems: 'center',
    },
    paymentMethodSelected: {
        borderColor: '#7C4DFF',
        backgroundColor: '#7C4DFF',
    },
    paymentMethodText: {
        color: '#E5E5EA',
        fontSize: 12,
        fontWeight: '600',
    },
    statusOptionsContainer: {
        flexDirection: 'row',
        gap: 8,
    },
    statusOptionBtn: {
        flex: 1,
        paddingVertical: 10,
        paddingHorizontal: 8,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#2D2D32',
        backgroundColor: '#0B0B0F',
        alignItems: 'center',
    },
    statusOptionSelected: {
        borderColor: '#7C4DFF',
        backgroundColor: '#7C4DFF',
    },
    statusOptionText: {
        color: '#E5E5EA',
        fontSize: 12,
        fontWeight: '600',
    },
    saveBtn: {
        backgroundColor: '#10b981',
        paddingVertical: 12,
        borderRadius: 8,
        alignItems: 'center',
        marginTop: 20,
        marginBottom: 8,
    },
    saveBtnText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
    cancelBtn: {
        backgroundColor: '#2D2D32',
        paddingVertical: 12,
        borderRadius: 8,
        alignItems: 'center',
        marginBottom: 20,
    },
    cancelBtnText: {
        color: '#E5E5EA',
        fontSize: 16,
        fontWeight: '600',
    },
});

export default SalesInvoiceManagementScreen;
