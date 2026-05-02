import React, { useState, useEffect } from 'react';
import {
    View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, Alert,
    ActivityIndicator, Modal, FlatList
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import apiClient from '../api/apiClient';

// Invoice Line Item Component
const InvoiceLineItem = ({ item, index, onChangeQuantity, onRemove }) => (
    <View style={styles.lineItem}>
        <View style={styles.lineItemInfo}>
            <Text style={styles.lineItemName} numberOfLines={1}>{item.customerName}</Text>
            <Text style={styles.lineItemDesc} numberOfLines={1}>{item.description}</Text>
            <Text style={styles.lineItemPrice}>
                Qty: {item.quantity} × ${item.unitPrice?.toFixed(2) || '0.00'}
            </Text>
        </View>
        <View style={styles.lineItemActions}>
            <Text style={styles.lineItemAmount}>
                ${(item.quantity * (item.unitPrice || 0)).toFixed(2)}
            </Text>
            <TouchableOpacity onPress={() => onRemove(index)} style={styles.removeBtn}>
                <Text style={styles.removeBtnText}>✕</Text>
            </TouchableOpacity>
        </View>
    </View>
);

// Payment Method Selector
const PaymentMethodModal = ({ visible, onSelect, onClose }) => {
    const paymentMethods = [
        { name: 'Cash', icon: '💵' },
        { name: 'Card', icon: '💳' },
        { name: 'Digital', icon: '📱' }
    ];

    return (
        <Modal visible={visible} transparent animationType="fade">
            <View style={styles.modalOverlay}>
                <View style={styles.paymentModalContent}>
                    <Text style={styles.paymentModalTitle}>Select Payment Method</Text>
                    {paymentMethods.map((method) => (
                        <TouchableOpacity
                            key={method.name}
                            style={styles.paymentMethodOption}
                            onPress={() => {
                                onSelect(method.name);
                                onClose();
                            }}
                        >
                            <Text style={styles.paymentMethodIcon}>{method.icon}</Text>
                            <Text style={styles.paymentMethodName}>{method.name}</Text>
                        </TouchableOpacity>
                    ))}
                    <TouchableOpacity onPress={onClose} style={styles.paymentModalCloseBtn}>
                        <Text style={styles.paymentModalCloseBtnText}>Cancel</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </Modal>
    );
};

// Customer Selector Modal
const CustomerSelectorModal = ({ visible, customers, onSelect, onClose, loading }) => {
    return (
        <Modal visible={visible} transparent animationType="slide">
            <View style={styles.modalOverlay}>
                <View style={styles.customerSelectorContent}>
                    <View style={styles.modalHeader}>
                        <Text style={styles.modalHeaderTitle}>Select Customer</Text>
                        <TouchableOpacity onPress={onClose}>
                            <Text style={styles.modalHeaderClose}>✕</Text>
                        </TouchableOpacity>
                    </View>

                    {loading ? (
                        <ActivityIndicator size="large" color="#7C4DFF" style={{ marginTop: 20 }} />
                    ) : (
                        <FlatList
                            data={customers}
                            keyExtractor={(item) => item._id}
                            renderItem={({ item }) => (
                                <TouchableOpacity
                                    style={styles.customerOption}
                                    onPress={() => {
                                        onSelect(item);
                                        onClose();
                                    }}
                                >
                                    <Text style={styles.customerName}>{item.companyName}</Text>
                                    <Text style={styles.customerId}>{item.customerId}</Text>
                                </TouchableOpacity>
                            )}
                            ListEmptyComponent={
                                <Text style={styles.emptyText}>No customers available</Text>
                            }
                        />
                    )}
                </View>
            </View>
        </Modal>
    );
};

export default function SalesInvoiceScreen({ navigation }) {
    const [invoiceNumber, setInvoiceNumber] = useState('');
    const [selectedCustomer, setSelectedCustomer] = useState(null);
    const [customers, setCustomers] = useState([]);
    const [lineItems, setLineItems] = useState([]);
    const [paymentMethod, setPaymentMethod] = useState('');
    const [notes, setNotes] = useState('');
    const [loading, setLoading] = useState(false);
    const [customersLoading, setCustomersLoading] = useState(false);

    // Modals
    const [customerSelectorVisible, setCustomerSelectorVisible] = useState(false);
    const [paymentMethodVisible, setPaymentMethodVisible] = useState(false);

    // New line item input
    const [newLineItem, setNewLineItem] = useState({
        description: '',
        quantity: '',
        unitPrice: ''
    });

    // Generate invoice number on mount
    useEffect(() => {
        const generateInvoiceNumber = () => {
            const date = new Date();
            const timestamp = date.getTime().toString().slice(-6);
            setInvoiceNumber(`INV-${date.getFullYear()}-${timestamp}`);
        };
        generateInvoiceNumber();
        loadCustomers();
    }, []);

    // Load available customers
    const loadCustomers = async () => {
        try {
            setCustomersLoading(true);
            // TODO: Replace with API call when backend is ready
            // const response = await apiClient.get('/customers?limit=100');
            // setCustomers(response.data.customers);

            // Mock data for now
            const mockCustomers = [
                { _id: '1', customerId: 'CUST-1001', companyName: 'Initech Solutions' },
                { _id: '2', customerId: 'CUST-1002', companyName: 'Soylent Corp' },
                { _id: '3', customerId: 'CUST-1005', companyName: 'Massive Dynamic' },
                { _id: '4', customerId: 'CUST-1009', companyName: 'Acme Corp' },
                { _id: '5', customerId: 'CUST-1010', companyName: 'Umbrella Corp' }
            ];
            setCustomers(mockCustomers);
        } catch (error) {
            console.error('Error loading customers:', error);
            Alert.alert('Error', 'Failed to load customers');
        } finally {
            setCustomersLoading(false);
        }
    };

    // Validate line item before adding
    const validateLineItem = () => {
        if (!newLineItem.description.trim()) {
            Alert.alert('Validation Error', 'Please enter item description');
            return false;
        }
        const quantity = parseFloat(newLineItem.quantity);
        if (isNaN(quantity) || quantity <= 0) {
            Alert.alert('Validation Error', 'Quantity must be greater than 0');
            return false;
        }
        const price = parseFloat(newLineItem.unitPrice);
        if (isNaN(price) || price < 0) {
            Alert.alert('Validation Error', 'Please enter a valid unit price');
            return false;
        }
        return true;
    };

    // Add line item to invoice
    const addLineItem = () => {
        if (!validateLineItem()) return;

        const newItem = {
            id: Date.now().toString(),
            customerName: selectedCustomer?.companyName || 'Customer',
            description: newLineItem.description,
            quantity: parseFloat(newLineItem.quantity),
            unitPrice: parseFloat(newLineItem.unitPrice)
        };

        setLineItems([...lineItems, newItem]);
        setNewLineItem({ description: '', quantity: '', unitPrice: '' });
    };

    // Remove line item
    const removeLineItem = (index) => {
        setLineItems(lineItems.filter((_, i) => i !== index));
    };

    // Calculate totals
    const calculateTotals = () => {
        const subtotal = lineItems.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
        const tax = subtotal * 0.1; // 10% tax
        const total = subtotal + tax;
        return { subtotal, tax, total };
    };

    // Validate invoice before submission
    const validateInvoice = () => {
        if (!selectedCustomer) {
            Alert.alert('Validation Error', 'Please select a customer');
            return false;
        }
        if (lineItems.length === 0) {
            Alert.alert('Validation Error', 'Please add at least one item to the invoice');
            return false;
        }
        if (!paymentMethod) {
            Alert.alert('Validation Error', 'Please select a payment method');
            return false;
        }
        return true;
    };

    // Submit invoice
    const handleCreateInvoice = async () => {
        if (!validateInvoice()) return;

        const { subtotal, tax, total } = calculateTotals();

        try {
            setLoading(true);

            const invoiceData = {
                invoiceNumber,
                customerId: selectedCustomer._id,
                customerName: selectedCustomer.companyName,
                items: lineItems,
                subtotal,
                tax,
                total,
                paymentMethod,
                status: 'Completed',
                notes,
                createdAt: new Date().toISOString()
            };

            // TODO: Replace with API call when backend is ready
            // const response = await apiClient.post('/sales/invoices', invoiceData);
            // Alert.alert('Success', 'Invoice created successfully!');
            // navigation.goBack();

            // Note: We use strictly '/sales' here to hit the POST endpoint on the backend
            const response = await apiClient.post('/sales', invoiceData);
            Alert.alert('Success', `Invoice ${invoiceNumber} created successfully!`);
            navigation.goBack();


        } catch (error) {
            console.error('Error creating invoice:', error);
            Alert.alert('Error', error.response?.data?.message || 'Failed to create invoice');
        } finally {
            setLoading(false);
        }
    };

    const { subtotal, tax, total } = calculateTotals();

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Text style={styles.backBtn}>← Back</Text>
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Create Invoice</Text>
                <View style={{ width: 50 }} />
            </View>

            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                {/* Invoice Number */}
                <View style={styles.section}>
                    <Text style={styles.label}>Invoice Number</Text>
                    <Text style={styles.invoiceNumber}>{invoiceNumber}</Text>
                </View>

                {/* Customer Selection */}
                <View style={styles.section}>
                    <Text style={styles.label}>Customer *</Text>
                    <TouchableOpacity
                        style={styles.selectButton}
                        onPress={() => setCustomerSelectorVisible(true)}
                    >
                        <Text style={styles.selectButtonText}>
                            {selectedCustomer ? selectedCustomer.companyName : 'Select Customer'}
                        </Text>
                    </TouchableOpacity>
                </View>

                {/* Line Items */}
                <View style={styles.section}>
                    <Text style={styles.label}>Items</Text>

                    {/* Existing Items */}
                    {lineItems.map((item, index) => (
                        <InvoiceLineItem
                            key={item.id}
                            item={item}
                            index={index}
                            onRemove={removeLineItem}
                        />
                    ))}

                    {/* Add New Item Form */}
                    <View style={styles.addItemForm}>
                        <Text style={styles.addItemTitle}>Add Item</Text>

                        <TextInput
                            style={styles.input}
                            placeholder="Description"
                            placeholderTextColor="#666"
                            value={newLineItem.description}
                            onChangeText={(text) => setNewLineItem({ ...newLineItem, description: text })}
                        />

                        <View style={styles.twoColumnRow}>
                            <TextInput
                                style={[styles.input, { flex: 1 }]}
                                placeholder="Quantity"
                                placeholderTextColor="#666"
                                keyboardType="decimal-pad"
                                value={newLineItem.quantity}
                                onChangeText={(text) => setNewLineItem({ ...newLineItem, quantity: text })}
                            />
                            <TextInput
                                style={[styles.input, { flex: 1, marginLeft: 10 }]}
                                placeholder="Unit Price"
                                placeholderTextColor="#666"
                                keyboardType="decimal-pad"
                                value={newLineItem.unitPrice}
                                onChangeText={(text) => setNewLineItem({ ...newLineItem, unitPrice: text })}
                            />
                        </View>

                        <TouchableOpacity style={styles.addItemBtn} onPress={addLineItem}>
                            <Text style={styles.addItemBtnText}>+ Add Item</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Totals */}
                <View style={styles.section}>
                    <View style={styles.totalRow}>
                        <Text style={styles.totalLabel}>Subtotal:</Text>
                        <Text style={styles.totalValue}>${subtotal.toFixed(2)}</Text>
                    </View>
                    <View style={styles.totalRow}>
                        <Text style={styles.totalLabel}>Tax (10%):</Text>
                        <Text style={styles.totalValue}>${tax.toFixed(2)}</Text>
                    </View>
                    <View style={[styles.totalRow, styles.grandTotalRow]}>
                        <Text style={styles.grandTotalLabel}>Total:</Text>
                        <Text style={styles.grandTotalValue}>${total.toFixed(2)}</Text>
                    </View>
                </View>

                {/* Payment Method */}
                <View style={styles.section}>
                    <Text style={styles.label}>Payment Method *</Text>
                    <TouchableOpacity
                        style={styles.selectButton}
                        onPress={() => setPaymentMethodVisible(true)}
                    >
                        <Text style={styles.selectButtonText}>
                            {paymentMethod ? `${paymentMethod} 💳` : 'Select Payment Method'}
                        </Text>
                    </TouchableOpacity>
                </View>

                {/* Notes */}
                <View style={styles.section}>
                    <Text style={styles.label}>Notes</Text>
                    <TextInput
                        style={[styles.input, styles.notesInput]}
                        placeholder="Add any notes..."
                        placeholderTextColor="#666"
                        multiline
                        numberOfLines={4}
                        value={notes}
                        onChangeText={setNotes}
                    />
                </View>

                {/* Submit Button */}
                <TouchableOpacity
                    style={styles.submitBtn}
                    onPress={handleCreateInvoice}
                    disabled={loading}
                >
                    {loading ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <Text style={styles.submitBtnText}>Create Invoice</Text>
                    )}
                </TouchableOpacity>

                <View style={{ height: 20 }} />
            </ScrollView>

            {/* Modals */}
            <CustomerSelectorModal
                visible={customerSelectorVisible}
                customers={customers}
                loading={customersLoading}
                onSelect={setSelectedCustomer}
                onClose={() => setCustomerSelectorVisible(false)}
            />

            <PaymentMethodModal
                visible={paymentMethodVisible}
                onSelect={setPaymentMethod}
                onClose={() => setPaymentMethodVisible(false)}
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
    content: {
        flex: 1,
        padding: 15
    },
    section: {
        marginBottom: 20
    },
    label: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 8
    },
    invoiceNumber: {
        color: '#7C4DFF',
        fontSize: 16,
        fontWeight: 'bold',
        padding: 12,
        backgroundColor: '#1E1E24',
        borderRadius: 8
    },
    selectButton: {
        backgroundColor: '#1E1E24',
        borderWidth: 1,
        borderColor: '#2A2A35',
        borderRadius: 8,
        padding: 12,
        justifyContent: 'center'
    },
    selectButtonText: {
        color: '#fff',
        fontSize: 14
    },
    input: {
        backgroundColor: '#1E1E24',
        borderWidth: 1,
        borderColor: '#2A2A35',
        borderRadius: 8,
        padding: 12,
        color: '#fff',
        fontSize: 14,
        marginBottom: 10
    },
    twoColumnRow: {
        flexDirection: 'row',
        marginBottom: 10
    },
    addItemForm: {
        backgroundColor: '#1E1E24',
        borderRadius: 8,
        padding: 12,
        marginTop: 10
    },
    addItemTitle: {
        color: '#aaa',
        fontSize: 12,
        fontWeight: '600',
        marginBottom: 10,
        textTransform: 'uppercase'
    },
    addItemBtn: {
        backgroundColor: '#7C4DFF',
        borderRadius: 6,
        padding: 10,
        alignItems: 'center'
    },
    addItemBtnText: {
        color: '#fff',
        fontSize: 13,
        fontWeight: 'bold'
    },
    lineItem: {
        backgroundColor: '#1E1E24',
        borderRadius: 8,
        padding: 12,
        marginBottom: 8,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center'
    },
    lineItemInfo: {
        flex: 1
    },
    lineItemName: {
        color: '#fff',
        fontSize: 14,
        fontWeight: 'bold'
    },
    lineItemDesc: {
        color: '#aaa',
        fontSize: 12,
        marginTop: 3
    },
    lineItemPrice: {
        color: '#7C4DFF',
        fontSize: 12,
        marginTop: 3,
        fontWeight: '600'
    },
    lineItemActions: {
        alignItems: 'flex-end',
        marginLeft: 10
    },
    lineItemAmount: {
        color: '#fff',
        fontSize: 14,
        fontWeight: 'bold',
        marginBottom: 5
    },
    removeBtn: {
        width: 25,
        height: 25,
        borderRadius: 5,
        backgroundColor: '#ef4444',
        justifyContent: 'center',
        alignItems: 'center'
    },
    removeBtnText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: 'bold'
    },
    totalRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 8,
        borderBottomWidth: 1,
        borderBottomColor: '#2A2A35'
    },
    totalLabel: {
        color: '#aaa',
        fontSize: 13
    },
    totalValue: {
        color: '#fff',
        fontSize: 13,
        fontWeight: '600'
    },
    grandTotalRow: {
        borderBottomWidth: 0,
        backgroundColor: '#1E1E24',
        marginTop: 8,
        paddingHorizontal: 10,
        borderRadius: 6,
        paddingVertical: 12
    },
    grandTotalLabel: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold'
    },
    grandTotalValue: {
        color: '#7C4DFF',
        fontSize: 18,
        fontWeight: 'bold'
    },
    notesInput: {
        textAlignVertical: 'top'
    },
    submitBtn: {
        backgroundColor: '#10b981',
        borderRadius: 8,
        padding: 14,
        alignItems: 'center',
        marginTop: 20
    },
    submitBtnText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold'
    },
    // Modals
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        justifyContent: 'flex-end'
    },
    paymentModalContent: {
        backgroundColor: '#1E1E24',
        borderTopLeftRadius: 15,
        borderTopRightRadius: 15,
        padding: 20,
        paddingBottom: 30
    },
    paymentModalTitle: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 15,
        textAlign: 'center'
    },
    paymentMethodOption: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 15,
        paddingHorizontal: 10,
        backgroundColor: '#0B0B0F',
        borderRadius: 8,
        marginBottom: 8
    },
    paymentMethodIcon: {
        fontSize: 24,
        marginRight: 12
    },
    paymentMethodName: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600'
    },
    paymentModalCloseBtn: {
        marginTop: 10,
        paddingVertical: 12,
        alignItems: 'center'
    },
    paymentModalCloseBtnText: {
        color: '#ef4444',
        fontSize: 14,
        fontWeight: 'bold'
    },
    customerSelectorContent: {
        flex: 1,
        backgroundColor: '#1E1E24',
        paddingTop: 20,
        marginTop: 40
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 15,
        paddingBottom: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#2A2A35'
    },
    modalHeaderTitle: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold'
    },
    modalHeaderClose: {
        color: '#aaa',
        fontSize: 20,
        fontWeight: 'bold'
    },
    customerOption: {
        paddingHorizontal: 15,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#2A2A35'
    },
    customerName: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '600'
    },
    customerId: {
        color: '#aaa',
        fontSize: 12,
        marginTop: 3
    },
    emptyText: {
        color: '#aaa',
        textAlign: 'center',
        paddingVertical: 20
    }
});
