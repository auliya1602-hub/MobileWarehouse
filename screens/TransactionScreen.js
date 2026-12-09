import React from 'react';
import {
 View,
 Text,
 StyleSheet,
 ScrollView,
} from 'react-native';
export default function TransactionScreen() {
 return (
 <ScrollView style={styles.container}>
 <Text style={styles.title}>
 Transaksi
 </Text>
 <Text style={styles.subtitle}>
 Aktivitas barang masuk dan barang keluar
 </Text>
 <View style={styles.card}>
 <Text style={styles.icon}> </Text>
 <View style={styles.info}>
 <Text style={styles.transactionType}>
 Barang Masuk
 </Text>
 <Text style={styles.transactionDescription}>
 Penerimaan barang dari supplier
 </Text>
 <Text style={styles.total}>
 35 transaksi
 </Text>
 </View>
 </View>
 <View style={styles.card}>
 <Text style={styles.icon}> </Text>
 <View style={styles.info}>
 <Text style={styles.transactionType}>
 Barang Keluar
 </Text>
 <Text style={styles.transactionDescription}>
 Pengeluaran barang dari gudang
 </Text>
 <Text style={styles.total}>
 18 transaksi
 </Text>
 </View>
 </View>
 <View style={styles.infoCard}>
 <Text style={styles.infoTitle}>
 Informasi
 </Text>
 <Text style={styles.infoText}>
 Fitur transaksi akan dikembangkan
 lebih lanjut pada Modul 5.
 </Text>
 </View>
 </ScrollView>
 );
}
const styles = StyleSheet.create({
 container: {
 flex: 1,
 backgroundColor: '#f5f3ff', // DIUBAH (sebelumnya #f4f7fb)
 paddingHorizontal: 20,
 paddingTop: 55,
 },
 title: {
 fontSize: 28,
 fontWeight: '800',
 color: '#2e1065', // DIUBAH (sebelumnya #17324d)
 },
 subtitle: {
 fontSize: 13,
 color: '#6b7280',
 marginTop: 5,
 marginBottom: 25,
 },
 card: {
 backgroundColor: '#ffffff',
 borderRadius: 16,
 padding: 18,
 flexDirection: 'row',
 alignItems: 'center',
 marginBottom: 14,
 },
 icon: {
 fontSize: 34,
 marginRight: 16,
 },
 info: {
 flex: 1,
 },
 transactionType: {
 fontSize: 16,
 fontWeight: '800',
 color: '#2e1065', // DIUBAH (sebelumnya #17324d)
 },
 transactionDescription: {
 fontSize: 12,
 color: '#6b7280',
 marginTop: 4,
 },
 total: {
 fontSize: 13,
 fontWeight: '700',
 color: '#7c3aed', // DIUBAH (sebelumnya #1769aa)
 marginTop: 8,
 },
 infoCard: {
 backgroundColor: '#ffffff',
 borderRadius: 16,
 padding: 18,
 marginTop: 5,
 },
 infoTitle: {
 fontSize: 15,
 fontWeight: '800',
 color: '#2e1065', // DIUBAH (sebelumnya #17324d)
 },
 infoText: {
 fontSize: 13,
 color: '#6b7280',
 marginTop: 7,
 lineHeight: 20,
 },
});