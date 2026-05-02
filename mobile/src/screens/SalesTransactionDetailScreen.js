import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';

export default function SalesTransactionDetailScreen({ navigation, route }) {
    const { transaction } = route.params;

    const getStatusColor = (status) => {
        switch (status) {
            case 'Completed': return '#10b981';
            case 'Pending': return '#f59e0b';
            case 'Failed': return '#ef4444';
            default: return '#666';
        }
    };

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Text style={styles.backBtn}>← Back</Text>
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Transaction Details</Text>
                <View style={{ width: 50 }} />
            </View>

            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                {/* Invoice Header */}
                <View style={styles.invoiceHeader}>
                    <View>
                        <Text style={styles.invoiceId}>{transaction.invoiceId}</Text>
                        <Text style={styles.invoiceDate}>
                            {new Date(transaction.date).toLocaleDateString('en-US', {
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric'
                            })}
                        </Text>
                    </View>
                    <View style={[styles.statusBadge, { backgroundColor: getStatusColor(transaction.status) }]}>
                        <Text style={styles.statusBadgeText}>{transaction.status}</Text>
                    </View>
                </View>

                {/* Customer Info */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Customer Information</Text>
                    <View style={styles.infoBox}>
                        <View style={styles.infoRow}>
                            <Text style={styles.infoLabel}>Name</Text>
                            <Text style={styles.infoValue}>{transaction.customerName}</Text>
                        </View>
                        <View style={styles.infoRow}>
                            <Text style={styles.infoLabel}>ID</Text>
                            <Text style={styles.infoValue}>{transaction.customerId}</Text>
                        </View>
                    </View>
                </View>

                {/* Payment Information */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Payment Information</Text>
                    <View style={styles.infoBox}>
                        <View style={styles.infoRow}>
                            <Text style={styles.infoLabel}>Payment Method</Text>
                            <Text style={styles.infoValue}>{transaction.paymentMethod}</Text>
                        </View>
                        <View style={styles.infoRow}>
                            <Text style={styles.infoLabel}>Amount</Text>
                            <Text style={styles.infoPrimaryValue}>${transaction.amount?.toFixed(2)}</Text>
                        </View>
                    </View>
                </View>

                {/* Line Items */}
                {transaction.items && transaction.items.length > 0 && (
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Line Items</Text>
                        <View style={styles.itemsBox}>
                            {transaction.items.map((item, index) => (
                                <View key={index} style={styles.itemContainer}>
                                    <View style={styles.itemHeader}>
                                        <Text style={styles.itemDescription} numberOfLines={2}>
                                            {item.description}
                                        </Text>
                                        <Text style={styles.itemPrice}>
                                            ${(item.quantity * item.unitPrice).toFixed(2)}
                                        </Text>
                                    </View>
                                    <View style={styles.itemDetails}>
                                        <Text style={styles.itemDetail}>
                                            Quantity: <Text style={styles.itemDetailValue}>{item.quantity}</Text>
                                        </Text>
                                        <Text style={styles.itemDetail}>
                                            Unit Price: <Text style={styles.itemDetailValue}>${item.unitPrice?.toFixed(2)}</Text>
                                        </Text>
                                    </View>
                                </View>
                            ))}
                        </View>
                    </View>
                )}

                {/* Notes */}
                {transaction.notes && (
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Notes</Text>
                        <View style={styles.notesBox}>
                            <Text style={styles.notesContent}>{transaction.notes}</Text>
                        </View>
                    </View>
                )}

                {/* Summary */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Transaction Summary</Text>
                    <View style={styles.summaryBox}>
                        <View style={styles.summaryRow}>
                            <Text style={styles.summaryLabel}>Total Amount</Text>
                            <Text style={styles.summaryValue}>${transaction.amount?.toFixed(2)}</Text>
                        </View>
                        <View style={styles.summaryRow}>
                            <Text style={styles.summaryLabel}>Payment Status</Text>
                            <View style={[styles.statusIndicator, { backgroundColor: getStatusColor(transaction.status) }]} />
                        </View>
                        <View style={styles.summaryRow}>
                            <Text style={styles.summaryLabel}>Created</Text>
                            <Text style={styles.summaryValue}>
                                {new Date(transaction.date).toLocaleString()}
                            </Text>
                        </View>
                    </View>
                </View>

                {/* Action Buttons */}
                <View style={styles.actionButtons}>
                    <TouchableOpacity style={styles.downloadBtn}>
                        <Text style={styles.downloadBtnIcon}>📥</Text>
                        <Text style={styles.downloadBtnText}>Download Invoice</Text>
                    </TouchableOpacity>
                </View>

                <View style={{ height: 20 }} />
            </ScrollView>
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
    invoiceHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingBottom: 20,
        borderBottomWidth: 2,
        borderBottomColor: '#2A2A35',
        marginBottom: 20
    },
    invoiceId: {
        color: '#fff',
        fontSize: 20,
        fontWeight: 'bold'
    },
    invoiceDate: {
        color: '#aaa',
        fontSize: 12,
        marginTop: 4
    },
    statusBadge: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 8
    },
    statusBadgeText: {
        color: '#fff',
        fontSize: 12,
        fontWeight: 'bold'
    },
    section: {
        marginBottom: 20
    },
    sectionTitle: {
        color: '#fff',
        fontSize: 14,
        fontWeight: 'bold',
        marginBottom: 10,
        textTransform: 'uppercase',
        letterSpacing: 0.5
    },
    infoBox: {
        backgroundColor: '#1E1E24',
        borderRadius: 10,
        padding: 12,
        borderLeftWidth: 4,
        borderLeftColor: '#7C4DFF'
    },
    infoRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 8,
        borderBottomWidth: 1,
        borderBottomColor: '#2A2A35'
    },
    infoRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 8
    },
    infoLabel: {
        color: '#aaa',
        fontSize: 12
    },
    infoValue: {
        color: '#fff',
        fontSize: 12,
        fontWeight: '600'
    },
    infoPrimaryValue: {
        color: '#10b981',
        fontSize: 14,
        fontWeight: 'bold'
    },
    itemsBox: {
        backgroundColor: '#1E1E24',
        borderRadius: 10,
        padding: 12,
        borderLeftWidth: 4,
        borderLeftColor: '#10b981'
    },
    itemContainer: {
        marginBottom: 12,
        paddingBottom: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#2A2A35'
    },
    itemHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 8
    },
    itemDescription: {
        color: '#fff',
        fontSize: 13,
        fontWeight: '600',
        flex: 1
    },
    itemPrice: {
        color: '#10b981',
        fontSize: 13,
        fontWeight: 'bold',
        marginLeft: 10
    },
    itemDetails: {
        flexDirection: 'row',
        justifyContent: 'space-between'
    },
    itemDetail: {
        color: '#aaa',
        fontSize: 11
    },
    itemDetailValue: {
        color: '#fff',
        fontWeight: '600'
    },
    notesBox: {
        backgroundColor: '#1E1E24',
        borderRadius: 10,
        padding: 12,
        borderLeftWidth: 4,
        borderLeftColor: '#f59e0b'
    },
    notesContent: {
        color: '#fff',
        fontSize: 13,
        lineHeight: 18
    },
    summaryBox: {
        backgroundColor: '#1E1E24',
        borderRadius: 10,
        padding: 12,
        borderLeftWidth: 4,
        borderLeftColor: '#7C4DFF'
    },
    summaryRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#2A2A35'
    },
    summaryLabel: {
        color: '#aaa',
        fontSize: 12
    },
    summaryValue: {
        color: '#fff',
        fontSize: 13,
        fontWeight: '600'
    },
    statusIndicator: {
        width: 12,
        height: 12,
        borderRadius: 6
    },
    actionButtons: {
        flexDirection: 'row',
        gap: 10,
        marginTop: 20
    },
    downloadBtn: {
        flex: 1,
        backgroundColor: '#7C4DFF',
        borderRadius: 8,
        padding: 12,
        alignItems: 'center'
    },
    downloadBtnIcon: {
        fontSize: 18,
        marginBottom: 4
    },
    downloadBtnText: {
        color: '#fff',
        fontSize: 12,
        fontWeight: 'bold'
    }
});
