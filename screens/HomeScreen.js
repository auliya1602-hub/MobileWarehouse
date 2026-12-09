import React from 'react';
import {
 View,
 Text,
 StyleSheet,
 ScrollView,
 Pressable,
 Alert,
} from 'react-native';
export default function HomeScreen() {
 const handleNotification = () => {
 Alert.alert(
 'Notifikasi',
 'Belum ada notifikasi baru.'
 );
 };
 const handleReport = () => {
 Alert.alert(
 'Laporan Gudang',
 'Total barang: 250\nBarang masuk: 64\nBarang keluar: 31'
 );
 };
 return (
 <ScrollView
 style={styles.container}
 showsVerticalScrollIndicator={false}
 >
 <View style={styles.header}>
 <View>
 <Text style={styles.smallText}>
 PT 202413004
 </Text>
 <Text style={styles.title}>
 Dashboard
 </Text>
 </View>
 <Pressable
 style={styles.notification}
 onPress={handleNotification}
 >
 <Text style={styles.notificationIcon}>
 
 </Text>
 </Pressable>
 </View>
 <View style={styles.welcomeCard}>
 <Text style={styles.welcome}>
Hallo,Aulia
 </Text>
 <Text style={styles.welcomeDescription}>
NIM 202413004 . Sistem informasi 
Selamat datang di Mobile Warehouse Managemen System.
 </Text>
 </View>
 <Text style={styles.sectionTitle}>
 Ringkasan Gudang
 </Text>
 <View style={styles.statsContainer}>
 <View style={styles.statCard}>
 <Text style={styles.statIcon}> </Text>
 <Text style={styles.statNumber}>250</Text>
 <Text style={styles.statLabel}>Barang</Text>
 </View>
 <View style={styles.statCard}>
 <Text style={styles.statIcon}> </Text>
 <Text style={styles.statNumber}>64</Text>
 <Text style={styles.statLabel}>Barang Masuk</Text>
 </View>
 <View style={styles.statCard}>
 <Text style={styles.statIcon}> </Text>
 <Text style={styles.statNumber}>31</Text>
 <Text style={styles.statLabel}>Barang Keluar</Text>
 </View>
 </View>
 <Text style={styles.sectionTitle}>
 Menu Utama
 </Text>
 <View style={styles.menuContainer}>
 <Pressable style={styles.menuCard}>
 <Text style={styles.menuIcon}> </Text>
 <View>
 <Text style={styles.menuTitle}>Data Barang</Text>
 <Text style={styles.menuDescription}>
 Kelola data barang gudang
 </Text>
 </View>
 </Pressable>
 <Pressable style={styles.menuCard}>
 <Text style={styles.menuIcon}> </Text>
 <View>
 <Text style={styles.menuTitle}>Transaksi</Text>
 <Text style={styles.menuDescription}>
 Kelola barang masuk dan keluar
 </Text>
 </View>
 </Pressable>
 <Pressable style={styles.menuCard}>
 <Text style={styles.menuIcon}> </Text>
 <View>
 <Text style={styles.menuTitle}>Riwayat</Text>
 <Text style={styles.menuDescription}>
 Lihat riwayat transaksi
 </Text>
 </View>
 </Pressable>
 <Pressable style={styles.menuCard} onPress={handleReport}>
 <Text style={styles.menuIcon}> </Text>
 <View>
 <Text style={styles.menuTitle}>Laporan</Text>
 <Text style={styles.menuDescription}>
 Ringkasan laporan gudang
 </Text>
 </View>
 </Pressable>
 </View>
 <View style={styles.infoCard}>
 <Text style={styles.infoTitle}>
 Informasi
 </Text>
 <Text style={styles.infoText}>
 Gunakan aplikasi ini untuk mengelola
 data barang dan aktivitas gudang
 secara lebih terstruktur.
 </Text>
 </View>
 <Text style={styles.footer}>
 Mobile Warehouse Management System
 </Text>
 <Text style={styles.version}>
 Modul 2 • React Native + Expo
 </Text>
 </ScrollView>
 );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f3ff',
    paddingHorizontal: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 55,
    marginBottom: 20,
  },
  smallText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#6d28d9',
    letterSpacing: 1,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#2e1065',
    marginTop: 3,
  },
  notification: {
    width: 45,
    height: 45,
    borderRadius: 23,
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  notificationIcon: {
    fontSize: 20,
  },
  welcomeCard: {
    backgroundColor: '#7c3aed',
    borderRadius: 18,
    padding: 22,
    marginBottom: 25,
  },
  welcome: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 8,
  },
  welcomeDescription: {
    color: '#f3e8ff',
    fontSize: 13,
    lineHeight: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#2e1065',
    marginBottom: 14,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 28,
  },
  statCard: {
    width: '31%',
    backgroundColor: '#ffffff',
    borderRadius: 15,
    paddingVertical: 17,
    alignItems: 'center',
  },
  statIcon: {
    fontSize: 24,
    marginBottom: 6,
  },
  statNumber: {
    fontSize: 20,
    fontWeight: '800',
    color: '#7c3aed',
  },
  statLabel: {
    fontSize: 11,
    color: '#6b7280',
    marginTop: 4,
    textAlign: 'center',
  },
  menuContainer: {
    marginBottom: 20,
  },
  menuCard: {
    backgroundColor: '#ffffff',
    borderRadius: 15,
    padding: 17,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuIcon: {
    fontSize: 27,
    marginRight: 15,
  },
  menuTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#2e1065',
  },
  menuDescription: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 3,
  },
  infoCard: {
    backgroundColor: '#ffffff',
    borderRadius: 15,
    padding: 18,
    marginBottom: 25,
  },
  infoTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#2e1065',
    marginBottom: 8,
  },
  infoText: {
    fontSize: 13,
    color: '#6b7280',
    lineHeight: 20,
  },
  footer: {
    textAlign: 'center',
    color: '#7b8794',
    fontSize: 12,
  },
  version: {
    textAlign: 'center',
    color: '#a0a9b2',
    fontSize: 11,
    marginTop: 5,
    marginBottom: 30,
  },
});