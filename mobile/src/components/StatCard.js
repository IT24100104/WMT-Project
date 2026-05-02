import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

export default function StatCard({ label, value, tone = 'blue' }) {
    return (
        <View style={[styles.card, styles[tone]]}>
            <Text style={styles.value}>{value}</Text>
            <Text style={styles.label}>{label}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        flex: 1,
        minHeight: 78,
        borderRadius: 8,
        padding: 12,
        justifyContent: 'center',
        borderWidth: 1
    },
    blue: {
        backgroundColor: '#172554',
        borderColor: '#2563eb'
    },
    green: {
        backgroundColor: '#052e16',
        borderColor: '#16a34a'
    },
    amber: {
        backgroundColor: '#2a1a12',
        borderColor: '#f59e0b'
    },
    red: {
        backgroundColor: '#3b1414',
        borderColor: '#ef4444'
    },
    value: {
        color: '#fff',
        fontSize: 22,
        fontWeight: '800'
    },
    label: {
        color: '#d1d5db',
        fontSize: 12,
        marginTop: 4
    }
});
