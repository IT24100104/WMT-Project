import React, { useEffect, useState } from 'react';
import { Modal, View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import inventoryApiClient from '../../api/inventoryApiClient';

const InventoryStockModal = ({ visible, product, onClose, onUpdated }) => {
    const [updateType, setUpdateType] = useState('add');
    const [quantity, setQuantity] = useState('0');
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (visible) {
            setUpdateType('add');
            setQuantity('0');
            setError(null);
        }
    }, [visible, product]);

    const handleSubmit = async () => {
        if (!product) return;
        if (!quantity) {
            setError('Enter a quantity');
            return;
        }

        setLoading(true);
        setError(null);

        let finalQuantity = Number(quantity);
        let isDelta = false;

        if (updateType === 'add') {
            isDelta = true;
        } else if (updateType === 'subtract') {
            finalQuantity = -finalQuantity;
            isDelta = true;
        }

        try {
            await inventoryApiClient.patch(`/products/${product._id}/stock`, {
                quantity: finalQuantity,
                isDelta
            });
            onUpdated();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to update stock');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
            <View style={styles.overlay}>
                <View style={styles.card}>
                    <View style={styles.header}>
                        <Text style={styles.title}>Update Stock</Text>
                        <TouchableOpacity onPress={onClose}>
                            <Text style={styles.close}>✕</Text>
                        </TouchableOpacity>
                    </View>

                    <Text style={styles.subtitle}>{product?.name}</Text>

                    {error && <Text style={styles.errorText}>{error}</Text>}

                    <View style={styles.toggleRow}>
                        {['add', 'subtract', 'absolute'].map((mode) => (
                            <TouchableOpacity
                                key={mode}
                                style={[styles.toggleBtn, updateType === mode && styles.toggleBtnActive]}
                                onPress={() => setUpdateType(mode)}
                            >
                                <Text style={[styles.toggleText, updateType === mode && styles.toggleTextActive]}>
                                    {mode === 'add' ? 'Add' : mode === 'subtract' ? 'Remove' : 'Set Exact'}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>

                    <Text style={styles.label}>
                        {updateType === 'absolute' ? 'New Total Quantity' : 'Quantity Change'}
                    </Text>
                    <TextInput
                        style={styles.input}
                        keyboardType="numeric"
                        value={quantity}
                        onChangeText={setQuantity}
                    />

                    <View style={styles.actions}>
                        <TouchableOpacity style={styles.secondaryBtn} onPress={onClose}>
                            <Text style={styles.secondaryText}>Cancel</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.primaryBtn} onPress={handleSubmit} disabled={loading}>
                            <Text style={styles.primaryText}>{loading ? 'Updating...' : 'Confirm'}</Text>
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
        padding: 16
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center'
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
    subtitle: {
        color: '#9ca3af',
        marginTop: 6
    },
    label: {
        color: '#a3a3b2',
        marginTop: 12,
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
    errorText: {
        color: '#f87171',
        marginTop: 8
    },
    toggleRow: {
        flexDirection: 'row',
        gap: 8,
        marginTop: 12
    },
    toggleBtn: {
        flex: 1,
        paddingVertical: 8,
        borderRadius: 10,
        backgroundColor: '#2a2a35',
        alignItems: 'center'
    },
    toggleBtnActive: {
        backgroundColor: '#2563eb'
    },
    toggleText: {
        color: '#a3a3b2',
        fontSize: 12
    },
    toggleTextActive: {
        color: '#fff',
        fontWeight: '700'
    },
    actions: {
        flexDirection: 'row',
        gap: 10,
        marginTop: 16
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

export default InventoryStockModal;
