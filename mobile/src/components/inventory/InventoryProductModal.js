import React, { useEffect, useMemo, useState } from 'react';
import { Modal, View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import inventoryApiClient from '../../api/inventoryApiClient';

const InventoryProductModal = ({ visible, product, suppliers, onClose, onSaved }) => {
    const [formData, setFormData] = useState({
        name: '',
        sku: '',
        description: '',
        category: '',
        imageUrl: '',
        price: '0',
        quantity: '0',
        reorderLevel: '10',
        supplier: ''
    });
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(false);
    const [showSupplierPicker, setShowSupplierPicker] = useState(false);

    useEffect(() => {
        if (product) {
            setFormData({
                name: product.name || '',
                sku: product.sku || '',
                description: product.description || '',
                category: product.category || '',
                imageUrl: product.imageUrl || '',
                price: String(product.price ?? 0),
                quantity: String(product.quantity ?? 0),
                reorderLevel: String(product.reorderLevel ?? 10),
                supplier: product.supplier?._id || product.supplier || ''
            });
        } else {
            setFormData({
                name: '',
                sku: '',
                description: '',
                category: '',
                imageUrl: '',
                price: '0',
                quantity: '0',
                reorderLevel: '10',
                supplier: ''
            });
        }
        setError(null);
        setShowSupplierPicker(false);
    }, [product, visible]);

    const selectedSupplier = useMemo(() => {
        return suppliers.find((supplier) => supplier._id === formData.supplier);
    }, [suppliers, formData.supplier]);

    const handleSave = async () => {
        if (!formData.name.trim() || !formData.sku.trim()) {
            setError('Name and SKU are required.');
            return;
        }

        if (!formData.supplier) {
            setError('Please select a supplier.');
            return;
        }

        setLoading(true);
        setError(null);

        const payload = {
            name: formData.name.trim(),
            sku: formData.sku.trim(),
            description: formData.description.trim(),
            category: formData.category.trim(),
            imageUrl: formData.imageUrl.trim(),
            price: Number(formData.price),
            quantity: Number(formData.quantity),
            reorderLevel: Number(formData.reorderLevel),
            supplier: formData.supplier
        };

        try {
            if (product) {
                await inventoryApiClient.put(`/products/${product._id}`, payload);
            } else {
                await inventoryApiClient.post('/products', payload);
            }
            onSaved();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to save product');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
            <View style={styles.overlay}>
                <View style={styles.card}>
                    <View style={styles.header}>
                        <Text style={styles.title}>{product ? 'Edit Product' : 'Add Product'}</Text>
                        <TouchableOpacity onPress={onClose}>
                            <Text style={styles.close}>✕</Text>
                        </TouchableOpacity>
                    </View>

                    {error && <Text style={styles.errorText}>{error}</Text>}

                    <ScrollView contentContainerStyle={{ paddingBottom: 12 }}>
                        <Text style={styles.label}>Name</Text>
                        <TextInput
                            style={styles.input}
                            value={formData.name}
                            onChangeText={(value) => setFormData((prev) => ({ ...prev, name: value }))}
                        />

                        <Text style={styles.label}>SKU</Text>
                        <TextInput
                            style={styles.input}
                            value={formData.sku}
                            onChangeText={(value) => setFormData((prev) => ({ ...prev, sku: value }))}
                        />

                        <Text style={styles.label}>Category</Text>
                        <TextInput
                            style={styles.input}
                            value={formData.category}
                            onChangeText={(value) => setFormData((prev) => ({ ...prev, category: value }))}
                        />

                        <Text style={styles.label}>Price</Text>
                        <TextInput
                            style={styles.input}
                            keyboardType="numeric"
                            value={formData.price}
                            onChangeText={(value) => setFormData((prev) => ({ ...prev, price: value }))}
                        />

                        <Text style={styles.label}>Quantity</Text>
                        <TextInput
                            style={styles.input}
                            keyboardType="numeric"
                            value={formData.quantity}
                            onChangeText={(value) => setFormData((prev) => ({ ...prev, quantity: value }))}
                        />

                        <Text style={styles.label}>Reorder Level</Text>
                        <TextInput
                            style={styles.input}
                            keyboardType="numeric"
                            value={formData.reorderLevel}
                            onChangeText={(value) => setFormData((prev) => ({ ...prev, reorderLevel: value }))}
                        />

                        <Text style={styles.label}>Supplier</Text>
                        <TouchableOpacity
                            style={styles.selectInput}
                            onPress={() => setShowSupplierPicker((prev) => !prev)}
                        >
                            <Text style={styles.selectText}>
                                {selectedSupplier?.name || 'Select a supplier'}
                            </Text>
                        </TouchableOpacity>

                        {showSupplierPicker && (
                            <View style={styles.pickerList}>
                                {suppliers.map((supplier) => (
                                    <TouchableOpacity
                                        key={supplier._id}
                                        style={[styles.pickerItem, supplier._id === formData.supplier && styles.pickerItemActive]}
                                        onPress={() => {
                                            setFormData((prev) => ({ ...prev, supplier: supplier._id }));
                                            setShowSupplierPicker(false);
                                        }}
                                    >
                                        <Text style={styles.pickerItemText}>{supplier.name}</Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        )}

                        <Text style={styles.label}>Image URL (optional)</Text>
                        <TextInput
                            style={styles.input}
                            value={formData.imageUrl}
                            onChangeText={(value) => setFormData((prev) => ({ ...prev, imageUrl: value }))}
                        />

                        <Text style={styles.label}>Description</Text>
                        <TextInput
                            style={[styles.input, styles.textArea]}
                            multiline
                            numberOfLines={3}
                            value={formData.description}
                            onChangeText={(value) => setFormData((prev) => ({ ...prev, description: value }))}
                        />
                    </ScrollView>

                    <View style={styles.actions}>
                        <TouchableOpacity style={styles.secondaryBtn} onPress={onClose}>
                            <Text style={styles.secondaryText}>Cancel</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.primaryBtn} onPress={handleSave} disabled={loading}>
                            <Text style={styles.primaryText}>{loading ? 'Saving...' : 'Save Product'}</Text>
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
    errorText: {
        color: '#f87171',
        marginBottom: 8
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
    selectInput: {
        backgroundColor: '#2A2A35',
        borderRadius: 8,
        padding: 12,
        borderWidth: 1,
        borderColor: '#3a3a4a'
    },
    selectText: {
        color: '#e5e7eb'
    },
    pickerList: {
        marginTop: 8,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#3a3a4a',
        overflow: 'hidden'
    },
    pickerItem: {
        padding: 12,
        backgroundColor: '#1E1E24'
    },
    pickerItemActive: {
        backgroundColor: '#2b2b36'
    },
    pickerItemText: {
        color: '#e5e7eb'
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
    }
});

export default InventoryProductModal;
