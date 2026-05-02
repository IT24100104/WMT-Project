import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';

import LoginScreen from './src/screens/LoginScreen';
import DashboardScreen from './src/screens/DashboardScreen';
import SegmentRulesScreen from './src/screens/SegmentRulesScreen';
import UserManagementScreen from './src/screens/UserManagementScreen';
import InventoryLoginScreen from './src/screens/InventoryLoginScreen';
import InventoryDashboardScreen from './src/screens/InventoryDashboardScreen';
import InventorySuppliersScreen from './src/screens/InventorySuppliersScreen';
import InventoryUsersScreen from './src/screens/InventoryUsersScreen';
import InventoryNotificationsScreen from './src/screens/InventoryNotificationsScreen';
import NotificationsScreen from './src/screens/NotificationsScreen';
import ReviewsScreen from './src/screens/ReviewsScreen';
import SalesDashboardScreen from './src/screens/SalesDashboardScreen';
import SalesInvoiceScreen from './src/screens/SalesInvoiceScreen';
import SalesInvoiceManagementScreen from './src/screens/SalesInvoiceManagementScreen';
import SalesTransactionsScreen from './src/screens/SalesTransactionsScreen';
import SalesTransactionDetailScreen from './src/screens/SalesTransactionDetailScreen';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <StatusBar style="light" />
      <Stack.Navigator
        initialRouteName="Login"
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: '#0B0B0F' }
        }}
      >
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Dashboard" component={DashboardScreen} />
        <Stack.Screen name="SalesDashboard" component={SalesDashboardScreen} />
        <Stack.Screen name="SalesInvoice" component={SalesInvoiceScreen} />
        <Stack.Screen name="SalesInvoiceManagement" component={SalesInvoiceManagementScreen} />
        <Stack.Screen name="SalesTransactions" component={SalesTransactionsScreen} />
        <Stack.Screen name="SalesTransactionDetail" component={SalesTransactionDetailScreen} />
        <Stack.Screen name="SegmentRules" component={SegmentRulesScreen} />
        <Stack.Screen name="UserManagement" component={UserManagementScreen} />
        <Stack.Screen name="InventoryLogin" component={InventoryLoginScreen} />
        <Stack.Screen name="InventoryDashboard" component={InventoryDashboardScreen} />
        <Stack.Screen name="InventorySuppliers" component={InventorySuppliersScreen} />
        <Stack.Screen name="InventoryUsers" component={InventoryUsersScreen} />
        <Stack.Screen name="InventoryNotifications" component={InventoryNotificationsScreen} />
        <Stack.Screen name="Reviews" component={ReviewsScreen} />
        <Stack.Screen name="Notifications" component={NotificationsScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
