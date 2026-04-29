import React, { useEffect, useState } from 'react';
import { Modal, View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import inventoryApiClient from '../../api/inventoryApiClient';

const InventorySupplierModal = ({ visible, supplier, onClose, onSaved }) => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        contactNumber: '',
        address: '',
        notes: '',
        productName: '',
        productQuantity: '0',
        productPrice: '0'
    });
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (supplier) {
            setFormData({
                name: supplier.name || '',
                email: supplier.email || '',
                contactNumber: supplier.contactNumber || '',
                address: supplier.address || '',
                notes: supplier.notes || '',
                productName: supplier.productName || '',
                productQuantity: String(supplier.productQuantity ?? 0),
                productPrice: String(supplier.productPrice ?? 0)
            });
        } else {
            setFormData({
                name: '',
                email: '',
                contactNumber: '',
                address: '',
                notes: '',
                productName: '',
                productQuantity: '0',
                productPrice: '0'
            });
        }
        setError(null);
    }, [supplier, visible]);

    const handleSave = async () => {
        if (!formData.name.trim()) {
            setError('Supplier name is required.');
            return;
        }

        setLoading(true);
        setError(null);

        const payload = {
            name: formData.name.trim(),
            email: formData.email.trim(),
            contactNumber: formData.contactNumber.trim(),
            address: formData.address.trim(),
            notes: formData.notes.trim(),
            productName: formData.productName.trim(),
            productQuantity: Number(formData.productQuantity),
            productPrice: Number(formData.productPrice)
        };

        try {
            if (supplier) {
                await inventoryApiClient.put(`/suppliers/${supplier._id}`, payload);
            } else {
                await inventoryApiClient.post('/suppliers', payload);
            }
            onSaved();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to save supplier');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
            <View style={styles.overlay}>
                <View style={styles.card}>
                    <View style={styles.header}>
                        <Text style={styles.title}>{supplier ? 'Edit Supplier' : 'Add Supplier'}</Text>
                        <TouchableOpacity onPress={onClose}>
                            <Text style={styles.close}>✕</Text>
                        </TouchableOpacity>
                    </View>

                    {error && <Text style={styles.errorText}>{error}</Text>}

                    <ScrollView contentContainerStyle={{ paddingBottom: 12 }}>
                        <Text style={styles.label}>Company Name</Text>
                        <TextInput
                            style={styles.input}
                            value={formData.name}
                            onChangeText={(value) => setFormData((prev) => ({ ...prev, name: value }))}
                        />

                        <Text style={styles.label}>Email</Text>
                        <TextInput
                            style={styles.input}
                            value={formData.email}
                            onChangeText={(value) => setFormData((prev) => ({ ...prev, email: value }))}
                        />

                        <Text style={styles.label}>Contact Number</Text>
                        <TextInput
                            style={styles.input}
                            value={formData.contactNumber}
                            onChangeText={(value) => setFormData((prev) => ({ ...prev, contactNumber: value }))}
                        />

                        <Text style={styles.label}>Address</Text>
                        <TextInput
                            style={styles.input}
                            value={formData.address}
                            onChangeText={(value) => setFormData((prev) => ({ ...prev, address: value }))}
                        />

                        <Text style={styles.label}>Notes</Text>
                        <TextInput
                            style={[styles.input, styles.textArea]}
                            multiline
                            numberOfLines={3}
                            value={formData.notes}
                            onChangeText={(value) => setFormData((prev) => ({ ...prev, notes: value }))}
                        />

                        <View style={styles.sectionCard}>
                            <Text style={styles.sectionTitle}>Primary Product Details</Text>

                            <Text style={styles.label}>Product Name</Text>
                            <TextInput
                                style={styles.input}
                                value={formData.productName}
                                onChangeText={(value) => setFormData((prev) => ({ ...prev, productName: value }))}
                            />

                            <Text style={styles.label}>Quantity</Text>
                            <TextInput
                                style={styles.input}
                                keyboardType="numeric"
                                value={formData.productQuantity}
                                onChangeText={(value) => setFormData((prev) => ({ ...prev, productQuantity: value }))}
                            />

                            <Text style={styles.label}>Price</Text>
                            <TextInput
                                style={styles.input}
                                keyboardType="numeric"
                                value={formData.productPrice}
                                onChangeText={(value) => setFormData((prev) => ({ ...prev, productPrice: value }))}
                            />
                        </View>
                    </ScrollView>

                    <View style={styles.actions}>
                        <TouchableOpacity style={styles.secondaryBtn} onPress={onClose}>
                            <Text style={styles.secondaryText}>Cancel</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.primaryBtn} onPress={handleSave} disabled={loading}>
                            <Text style={styles.primaryText}>{loading ? 'Saving...' : 'Save Supplier'}</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.65)',
        justifyContent: 'center',
        padding: 16
    },
    card: {
        backgroundColor: '#1E1E24',
        borderRadius: 16,
        padding: 16,
        maxHeight: '90%'
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8
    },
    title: {
        color: '#fff',
        fontSize: 18,
        fontWeight: '700'
    },
    close: {
        color: '#9ca3af',
        fontSize: 20
    },
    label: {
        color: '#a3a3b2',
        marginTop: 10,
        marginBottom: 6,
        fontSize: 12
    },
    input: {
        backgroundColor: '#2A2A35',
        color: '#fff',
        borderRadius: 8,
        padding: 12,
        borderWidth: 1,
        borderColor: '#3a3a4a'
    },
    textArea: {
        height: 80
    },
    sectionCard: {
        marginTop: 12,
        backgroundColor: '#22222b',
        borderRadius: 12,
        padding: 12,
        borderWidth: 1,
        borderColor: '#2f2f3d'
    },
    sectionTitle: {
        color: '#e5e7eb',
        fontWeight: '600'
    },
    actions: {
        flexDirection: 'row',
        gap: 10,
        marginTop: 14
    },
    secondaryBtn: {
        flex: 1,
        backgroundColor: '#2a2a35',
        paddingVertical: 12,
        borderRadius: 10,
        alignItems: 'center'
    },
    secondaryText: {
        color: '#e5e7eb',
        fontWeight: '600'
    },
    primaryBtn: {
        flex: 1,
        backgroundColor: '#2563eb',
        paddingVertical: 12,
        borderRadius: 10,
        alignItems: 'center'
    },
    primaryText: {
        color: '#fff',
        fontWeight: '700'
    },
    errorText: {
        color: '#f87171',
        marginBottom: 6
    }
});

export default InventorySupplierModal;
