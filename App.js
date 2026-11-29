import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  SafeAreaView,
  StatusBar,
} from 'react-native';

const STATS = [
  { value: '120', label: 'Barang Aktif' },
  { value: '8', label: 'Rak Gudang' },
  { value: '15', label: 'Stok Menipis' },
];

export default function App() {
  const handlePress = () => {
    Alert.alert(
      'Kaltim Logistik Mandiri',
      'Gudang siap digunakan.\n120 Barang Aktif berhasil dimuat.',
      [
        { text: 'Batal', style: 'cancel' },
        { text: 'Lanjut', onPress: () => Alert.alert('Berhasil', 'Selamat bekerja, Aull!') },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor="#14112b" />

      <View style={styles.topBar}>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>GUDANG SIMULASI</Text>
        </View>
        <Text style={styles.company}>Kaltim Logistik Mandiri</Text>
      </View>

      <View style={styles.body}>
        <Text style={styles.hello}>Halo, Aull 👋</Text>
        <Text style={styles.heading}>Mobile Warehouse{'\n'}Management</Text>
        <Text style={styles.desc}>
          Pantau stok, rak, dan aktivitas gudang dalam satu aplikasi.
        </Text>

        <View style={styles.statRow}>
          {STATS.map((s) => (
            <View key={s.label} style={styles.statBox}>
              <Text style={styles.statValue}>{s.value}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </View>
          ))}
        </View>

        <TouchableOpacity style={styles.button} activeOpacity={0.8} onPress={handlePress}>
          <Text style={styles.buttonText}>Buka Dashboard  →</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          202413004 · Sistem Informasi · STITEK Bontang
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#14112b',
  },
  topBar: {
    paddingHorizontal: 24,
    paddingTop: 32,
  },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: '#2a2358',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
  },
  badgeText: {
    color: '#c4b5fd',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
  },
  company: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: '700',
    marginTop: 12,
  },
  body: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: 'center',
  },
  hello: {
    color: '#a78bfa',
    fontSize: 16,
    fontWeight: '600',
  },
  heading: {
    color: '#ffffff',
    fontSize: 34,
    fontWeight: '800',
    lineHeight: 42,
    marginTop: 6,
  },
  desc: {
    color: '#9ca3c7',
    fontSize: 14,
    lineHeight: 22,
    marginTop: 12,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 28,
    marginBottom: 32,
  },
  statBox: {
    width: '31%',
    backgroundColor: '#1f1a45',
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#3b3270',
  },
  statValue: {
    color: '#a78bfa',
    fontSize: 26,
    fontWeight: '800',
  },
  statLabel: {
    color: '#9ca3c7',
    fontSize: 11,
    marginTop: 4,
    textAlign: 'center',
  },
  button: {
    backgroundColor: '#7c3aed',
    borderRadius: 30,
    height: 54,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
  },
  footer: {
    paddingVertical: 18,
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#2a2358',
  },
  footerText: {
    color: '#6b6f9a',
    fontSize: 12,
  },
});