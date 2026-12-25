import React, { useEffect, useState } from 'react';

import {
  Text,
  View,
  ActivityIndicator,
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  NavigationContainer,
} from '@react-navigation/native';

import {
  createBottomTabNavigator,
} from '@react-navigation/bottom-tabs';

import HomeScreen from './screens/HomeScreen';
import ProductScreen from './screens/ProductScreen';
import TransactionScreen from './screens/TransactionScreen';
import ProfileScreen from './screens/ProfileScreen';
import LoginScreen from './screens/LoginScreen';
import RegisterScreen from './screens/RegisterScreen';
import SupplierScreen from './screens/SupplierScreen';
import PurchaseOrderScreen from './screens/PurchaseOrderScreen';
import StockOpnameScreen from './screens/StockOpnameScreen';
import ReportScreen from './screens/ReportScreen';

const Tab = createBottomTabNavigator();

const USER_KEY = '@student_app_user';
const LOGIN_KEY = '@student_app_logged_in';

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [showRegister, setShowRegister] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkLogin();
  }, []);

  const checkLogin = async () => {
    try {
      const status = await AsyncStorage.getItem(LOGIN_KEY);
      const storedUser = await AsyncStorage.getItem(USER_KEY);

      if (status === 'true' && storedUser) {
        const user = JSON.parse(storedUser);

        setCurrentUser({
          ...user,
          prodi: 'Sistem Informasi',
        });

        setIsLoggedIn(true);
      }
    } catch (error) {
      console.log('Gagal memeriksa login:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = (user) => {
    setCurrentUser({
      ...user,
      prodi: 'Sistem Informasi',
    });

    setIsLoggedIn(true);
  };

  const handleLogout = async () => {
    try {
      await AsyncStorage.removeItem(LOGIN_KEY);
      setIsLoggedIn(false);
      setCurrentUser(null);
    } catch (error) {
      console.log('Gagal logout:', error);
    }
  };

  if (loading) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          backgroundColor: '#f5f3ff',
        }}
      >
        <ActivityIndicator size="large" color="#7c3aed" />

        <Text style={{ marginTop: 10, color: '#2e1065' }}>
          Memuat aplikasi...
        </Text>
      </View>
    );
  }

  if (showRegister) {
    return (
      <RegisterScreen
        onRegisterSuccess={() => setShowRegister(false)}
        onBackToLogin={() => setShowRegister(false)}
      />
    );
  }

  if (!isLoggedIn) {
    return (
      <LoginScreen
        onLogin={handleLogin}
        onRegister={() => setShowRegister(true)}
      />
    );
  }

  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={{
          headerShown: false,

          tabBarStyle: {
            height: 70,
            paddingTop: 2,
            paddingBottom: 10,
            backgroundColor: '#ffffff',
          },

          tabBarActiveTintColor: '#7c3aed',
          tabBarInactiveTintColor: '#8a949e',

          tabBarLabelStyle: {
            fontSize: 11,
            fontWeight: '700',
          },
        }}
      >

        {}
        <Tab.Screen
          name="Home"
          component={HomeScreen}
          options={{
            tabBarLabel: 'Home',
            tabBarIcon: ({ color }) => (
              <Text style={{ fontSize: 20, color }}>🏠</Text>
            ),
          }}
        />

        {}
        <Tab.Screen
          name="Barang"
          component={ProductScreen}
          options={{
            tabBarLabel: 'Barang',
            tabBarIcon: ({ color }) => (
              <Text style={{ fontSize: 20, color }}>📦</Text>
            ),
          }}
        />

        {}
        <Tab.Screen
          name="Supplier"
          component={SupplierScreen}
          options={{
            tabBarLabel: 'Supplier',
            tabBarIcon: ({ color }) => (
              <Text style={{ fontSize: 20, color }}>🏭</Text>
            ),
          }}
        />

        {}
        <Tab.Screen
          name="PO"
          component={PurchaseOrderScreen}
          options={{
            tabBarLabel: 'PO',
            tabBarIcon: ({ color }) => (
              <Text style={{ fontSize: 20, color }}>📋</Text>
            ),
          }}
        />

        {}
        <Tab.Screen
          name="Opname"
          component={StockOpnameScreen}
          options={{
            tabBarLabel: 'Opname',
            tabBarIcon: ({ color }) => (
              <Text style={{ fontSize: 20, color }}>📝</Text>
            ),
          }}
        />

        {}
        <Tab.Screen
          name="Laporan"
          component={ReportScreen}
          options={{
            tabBarLabel: 'Laporan',
            tabBarIcon: ({ color }) => (
              <Text style={{ fontSize: 20, color }}>📊</Text>
            ),
          }}
        />

        {}
        <Tab.Screen
          name="Transaksi"
          component={TransactionScreen}
          options={{
            tabBarLabel: 'Transaksi',
            tabBarIcon: ({ color }) => (
              <Text style={{ fontSize: 20, color }}>🔄</Text>
            ),
          }}
        />

        {}
        <Tab.Screen
          name="Profil"
          options={{
            tabBarLabel: 'Profil',
            tabBarIcon: ({ color }) => (
              <Text style={{ fontSize: 20, color }}>👤</Text>
            ),
          }}
        >
          {() => (
            <ProfileScreen
              user={currentUser}
              onLogout={handleLogout}
            />
          )}
        </Tab.Screen>

      </Tab.Navigator>
    </NavigationContainer>
  );
}