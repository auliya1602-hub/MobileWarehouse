
import React, { useState } from 'react';

import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';

const USER_KEY = '@student_app_user';
const LOGIN_KEY = '@student_app_logged_in';

export default function LoginScreen({
  onLogin,
  onRegister,
}) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (email.trim() === '' || password.trim() === '') {
      Alert.alert('Validasi', 'Email dan password wajib diisi.');
      return;
    }

    try {
      setLoading(true);

      const storedUser = await AsyncStorage.getItem(USER_KEY);

      if (!storedUser) {
        Alert.alert(
          'Login Gagal',
          'Akun belum tersedia. Silakan register terlebih dahulu.'
        );
        return;
      }

      const user = JSON.parse(storedUser);

      if (
        user.email.toLowerCase() !== email.trim().toLowerCase()
      ) {
        Alert.alert('Login Gagal', 'Email tidak ditemukan.');
        return;
      }

      if (user.password !== password) {
        Alert.alert('Login Gagal', 'Password salah.');
        return;
      }

      await AsyncStorage.setItem(LOGIN_KEY, 'true');

      onLogin(user);

    } catch (error) {
      console.log(error);
      Alert.alert('Error', 'Terjadi kesalahan saat login.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.logoContainer}>
          <Text style={styles.logo}>📦</Text>

          <Text style={styles.title}>
            Mobile Warehouse
          </Text>

          <Text style={styles.subtitle}>
            Management System
          </Text>
        </View>

        <View style={styles.form}>
          <Text style={styles.formTitle}>Login</Text>

          <Text style={styles.label}>Email</Text>

          <TextInput
            style={styles.input}
            placeholder="Masukkan email"
            keyboardType="email-address"
            autoCapitalize="none"
            value={email}
            onChangeText={setEmail}
          />

          <Text style={styles.label}>Password</Text>

          <View style={styles.passwordContainer}>
            <TextInput
              style={styles.passwordInput}
              placeholder="Masukkan password"
              secureTextEntry={!showPassword}
              value={password}
              onChangeText={setPassword}
            />

            <Pressable
              onPress={() => setShowPassword(!showPassword)}
            >
              <Text style={styles.showText}>
                {showPassword ? 'Sembunyikan' : 'Lihat'}
              </Text>
            </Pressable>
          </View>

          <Pressable
            style={styles.loginButton}
            onPress={handleLogin}
            disabled={loading}
          >
            <Text style={styles.loginText}>
              {loading ? 'Memproses...' : 'Login'}
            </Text>
          </Pressable>

          <View style={styles.registerContainer}>
            <Text style={styles.registerText}>
              Belum punya akun?
            </Text>

            <Pressable onPress={onRegister}>
              <Text style={styles.registerLink}>
                Register
              </Text>
            </Pressable>
          </View>
        </View>

        <Text style={styles.footer}>
          Mobile Warehouse v1.0
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f3ff',
  },

  content: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
  },

  logoContainer: {
    alignItems: 'center',
    marginBottom: 30,
  },

  logo: {
    fontSize: 60,
    marginBottom: 10,
  },

  title: {
    fontSize: 25,
    fontWeight: '800',
    color: '#2e1065',
  },

  subtitle: {
    fontSize: 13,
    color: '#6b7280',
    marginTop: 4,
  },

  form: {
    backgroundColor: '#ffffff',
    borderRadius: 18,
    padding: 20,
    borderWidth: 1,
    borderColor: '#ede9fe',
  },

  formTitle: {
    fontSize: 21,
    fontWeight: '800',
    color: '#2e1065',
    marginBottom: 20,
  },

  label: {
    fontSize: 13,
    fontWeight: '700',
    color: '#4c1d95',
    marginBottom: 7,
    marginTop: 10,
  },

  input: {
    height: 48,
    borderWidth: 1,
    borderColor: '#ddd6fe',
    borderRadius: 10,
    paddingHorizontal: 14,
    fontSize: 14,
  },

  passwordContainer: {
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd6fe',
    borderRadius: 10,
    paddingHorizontal: 14,
  },

  passwordInput: {
    flex: 1,
    fontSize: 14,
  },

  showText: {
    color: '#7c3aed',
    fontSize: 12,
    fontWeight: '700',
  },

  loginButton: {
    height: 50,
    backgroundColor: '#7c3aed',
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 22,
  },

  loginText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '800',
  },

  registerContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 20,
  },

  registerText: {
    color: '#6b7280',
    fontSize: 13,
  },

  registerLink: {
    color: '#7c3aed',
    fontSize: 13,
    fontWeight: '800',
    marginLeft: 5,
  },

  footer: {
    textAlign: 'center',
    color: '#9ca3af',
    fontSize: 11,
    marginTop: 25,
  },
});