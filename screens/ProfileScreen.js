import React from 'react';
import {
 View,
 Text,
 StyleSheet,
 ScrollView,
} from 'react-native';
export default function ProfileScreen() {
 return (
 <ScrollView style={styles.container}>
 <View style={styles.profileHeader}>
 <View style={styles.avatar}>
 <Text style={styles.avatarText}>
 A
 </Text>
 </View>
 <Text style={styles.name}>
Aulia
 </Text>
 <Text style={styles.nim}>
 202413004
 </Text>
 <Text style={styles.prodi}>
 Sistem Informasi
 </Text>
 </View>
 <View style={styles.card}>
 <Text style={styles.sectionTitle}>
 Informasi Akun
 </Text>
 <View style={styles.row}>
 <Text style={styles.label}>Nama</Text>
 <Text style={styles.value}>Aulia</Text>
 </View>
 <View style={styles.row}>
 <Text style={styles.label}>NIM</Text>
 <Text style={styles.value}>202413004</Text>
 </View>
 <View style={styles.row}>
 <Text style={styles.label}>Program Studi</Text>
 <Text style={styles.value}>Sistem Informasi</Text>
 </View>
 </View>
 <View style={styles.card}>
 <Text style={styles.sectionTitle}>
 Tentang Aplikasi
 </Text>
 <Text style={styles.description}>
 Mobile Warehouse Management System
 merupakan aplikasi pembelajaran
 React Native yang dikembangkan
 secara bertahap.
 </Text>
 </View>
 </ScrollView>
 );
}
const styles = StyleSheet.create({
 container: {
 flex: 1,
 backgroundColor: '#f5f3ff',
 paddingHorizontal: 20,
 paddingTop: 55,
 },
 profileHeader: {
 alignItems: 'center',
 marginBottom: 25,
 },
 avatar: {
 width: 90,
 height: 90,
 borderRadius: 45,
 backgroundColor: '#7c3aed', 
 alignItems: 'center',
 justifyContent: 'center',
 marginBottom: 12,
 },
 avatarText: {
 color: '#ffffff',
 fontSize: 34,
 fontWeight: '800',
 },
 name: {
 fontSize: 22,
 fontWeight: '800',
 color: '#2e1065',
 },
 nim: {
 fontSize: 13,
 color: '#6d28d9',
 marginTop: 4,
 },
 prodi: {
 fontSize: 13,
 color: '#6b7280',
 marginTop: 3,
 },
 card: {
 backgroundColor: '#ffffff',
 borderRadius: 16,
 padding: 18,
 marginBottom: 15,
 },
 sectionTitle: {
 fontSize: 16,
 fontWeight: '800',
 color: '#2e1065', // DIUBAH (sebelumnya #17324d)
 marginBottom: 15,
 },
 row: {
 flexDirection: 'row',
 justifyContent: 'space-between',
 paddingVertical: 10,
 borderBottomWidth: 1,
 borderBottomColor: '#edf0f3',
 },
 label: {
 fontSize: 12,
 color: '#6b7280',
 },
 value: {
 fontSize: 12,
 fontWeight: '700',
 color: '#2e1065', // DIUBAH (sebelumnya #17324d)
 },
 description: {
 fontSize: 13,
 lineHeight: 21,
 color: '#6b7280',
 },
});