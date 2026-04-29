import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList, Image } from 'react-native';

const statusStyles = {
    InStock: { backgroundColor: '#123d2b', color: '#34d399' },
    LowStock: { backgroundColor: '#3b2a10', color: '#fbbf24' },
    OutOfStock: { backgroundColor: '#3b1414', color: '#f87171' }
};

const InventoryProductList = ({ products, onEdit, onUpdateStock, onDelete, canDelete, header }) => (
    <FlatList
        data={products}
        keyExtractor={(item) => item._id}
        contentContainerStyle={[styles.listContent, !products.length && styles.listContentEmpty]}
        ListHeaderComponent={header || null}
        ListEmptyComponent={
            <View style={styles.emptyCard}>
                <Text style={styles.emptyText}>No products found. Add your first product to begin tracking inventory.</Text>
            </View>
        }
        renderItem={({ item }) => (
            <View style={styles.card}>
                <View style={styles.rowTop}>
                    <View style={styles.productInfo}>
                        {item.imageUrl ? (
                            <Image source={{ uri: item.imageUrl }} style={styles.productImage} />
                        ) : (
                            <View style={styles.imagePlaceholder}>
                                <Text style={styles.imagePlaceholderText}>IMG</Text>
                            </View>
                        )}
                        <View style={{ flex: 1 }}>
                            <Text style={styles.productName}>{item.name}</Text>
                            <Text style={styles.productMeta}>{item.category || 'Uncategorized'} • {item.sku}</Text>
                            <Text style={styles.productMeta}>Supplier: {item.supplier?.name || 'No supplier'}</Text>
                        </View>
                    </View>
                </View>

                <View style={styles.rowBottom}>
                    <View style={styles.quantityBlock}>
                        <Text style={styles.quantityLabel}>Quantity</Text>
                        <Text style={styles.quantityValue}>{item.quantity}</Text>
                        <Text style={styles.quantityMeta}>Reorder at {item.reorderLevel}</Text>
                    </View>
                    <View style={styles.statusBlock}>
                        <View style={[styles.statusBadge, { backgroundColor: statusStyles[item.status]?.backgroundColor || '#1f2937' }]}>
                            <Text style={[styles.statusText, { color: statusStyles[item.status]?.color || '#e5e7eb' }]}>
                                {item.status}
                            </Text>
                        </View>
                    </View>
                </View>

                <View style={styles.actionsRow}>
                    <TouchableOpacity style={styles.actionBtn} onPress={() => onUpdateStock(item)}>
                        <Text style={styles.actionBtnText}>Update Stock</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.actionBtn} onPress={() => onEdit(item)}>
                        <Text style={styles.actionBtnText}>Edit</Text>
                    </TouchableOpacity>
                    {canDelete && (
                        <TouchableOpacity style={[styles.actionBtn, styles.deleteBtn]} onPress={() => onDelete(item)}>
                            <Text style={[styles.actionBtnText, styles.deleteBtnText]}>Delete</Text>
                        </TouchableOpacity>
                    )}
                </View>
            </View>
        )}
    />
);

const styles = StyleSheet.create({
    card: {
        backgroundColor: '#1E1E24',
        padding: 14,
        borderRadius: 14,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: '#2a2a35'
    },
    rowTop: {
        flexDirection: 'row',
        alignItems: 'center'
    },
    productInfo: {
        flexDirection: 'row',
        gap: 12,
        flex: 1
    },
    productImage: {
        width: 54,
        height: 54,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#2f2f3d'
    },
    imagePlaceholder: {
        width: 54,
        height: 54,
        borderRadius: 10,
        backgroundColor: '#2a2a35',
        alignItems: 'center',
        justifyContent: 'center'
    },
    imagePlaceholderText: {
        color: '#9ca3af',
        fontWeight: '700',
        fontSize: 12
    },
    productName: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '700'
    },
    productMeta: {
        color: '#9ca3af',
        fontSize: 12,
        marginTop: 2
    },
    rowBottom: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 12
    },
    quantityBlock: {
        flex: 1
    },
    quantityLabel: {
        color: '#a3a3b2',
        fontSize: 12
    },
    quantityValue: {
        color: '#fff',
        fontSize: 18,
        fontWeight: '700'
    },
    quantityMeta: {
        color: '#6b7280',
        fontSize: 11
    },
    statusBlock: {
        justifyContent: 'center'
    },
    statusBadge: {
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 12
    },
    statusText: {
        fontSize: 12,
        fontWeight: '700'
    },
    actionsRow: {
        flexDirection: 'row',
        gap: 8,
        marginTop: 12
    },
    actionBtn: {
        flex: 1,
        backgroundColor: '#2a2a35',
        paddingVertical: 8,
        borderRadius: 8,
        alignItems: 'center'
    },
    actionBtnText: {
        color: '#e5e7eb',
        fontSize: 12,
        fontWeight: '600'
    },
    deleteBtn: {
        backgroundColor: '#3b1414'
    },
    deleteBtnText: {
        color: '#f87171'
    },
    emptyCard: {
        backgroundColor: '#1E1E24',
        padding: 20,
        borderRadius: 12,
        marginBottom: 12
    },
    emptyText: {
        color: '#9ca3af',
        textAlign: 'center'
    },
    listContent: {
        paddingBottom: 20
    },
    listContentEmpty: {
        flexGrow: 1
    }
});

export default InventoryProductList;
