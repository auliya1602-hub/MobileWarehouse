import React, { useCallback, useState } from 'react';

import {
View,
Text,
StyleSheet,
ScrollView,
ActivityIndicator,
Pressable,
Alert,
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';

import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

const PRODUCT_KEY = '@mobile_warehouse_products';
const TRANSACTION_KEY = '@mobile_warehouse_transactions';
const OPNAME_KEY = '@mobile_warehouse_stock_opname';

export default function ReportScreen() {
const [products, setProducts] = useState([]);
const [transactions, setTransactions] = useState([]);
const [opnames, setOpnames] = useState([]);
const [loading, setLoading] = useState(true);
const [exporting, setExporting] = useState(false);

const loadData = async () => {
try {
const productData = await AsyncStorage.getItem(PRODUCT_KEY);
const transactionData = await AsyncStorage.getItem(TRANSACTION_KEY);
const opnameData = await AsyncStorage.getItem(OPNAME_KEY);

  setProducts(productData ? JSON.parse(productData) : []);
  setTransactions(transactionData ? JSON.parse(transactionData) : []);
  setOpnames(opnameData ? JSON.parse(opnameData) : []);
} catch (error) {
  console.log('Gagal memuat laporan:', error);
} finally {
  setLoading(false);
}

};

useFocusEffect(
useCallback(() => {
loadData();
}, [])
);

const csvCell = (value) => {
const text = String(value ?? '');
return `"${text.replace(/"/g, '""')}"`;
};

const exportData = async () => {
try {
setExporting(true);

  const productRows = [
    ['Kode Barang', 'Nama Barang', 'Kategori', 'Stok'],
    ...products.map((item) => [
      item.code,
      item.name,
      item.category,
      item.stock,
    ]),
  ];

  const transactionRows = [
    ['Jenis Transaksi', 'Kode Barang', 'Nama Barang', 'Jumlah', 'Tanggal'],
    ...transactions.map((item) => [
      item.type,
      item.code,
      item.name,
      item.quantity,
      item.date,
    ]),
  ];

  const opnameRows = [
    [
      'Kode Barang',
      'Nama Barang',
      'Stok Sistem',
      'Stok Fisik',
      'Selisih',
      'Tanggal',
    ],
    ...opnames.map((item) => [
      item.code,
      item.name,
      item.systemStock,
      item.physicalStock,
      item.difference,
      item.date,
    ]),
  ];

  const makeSection = (title, rows) => {
    return [
      csvCell(title),
      ...rows.map((row) => row.map(csvCell).join(',')),
    ].join('\n');
  };

  const csvContent =
    '\uFEFF' +
    'LAPORAN MOBILEWAREHOUSE\n' +
    'Tanggal Export: ' +
    new Date().toLocaleString('id-ID') +
    '\n\n' +
    makeSection('DATA BARANG', productRows) +
    '\n\n' +
    makeSection('DATA TRANSAKSI', transactionRows) +
    '\n\n' +
    makeSection('RIWAYAT STOCK OPNAME', opnameRows);

  const fileName = `Laporan_MobileWarehouse_${Date.now()}.csv`;
  const file = new File(Paths.cache, fileName);

  file.create();
  await file.write(csvContent);

  const available = await Sharing.isAvailableAsync();

  if (!available) {
    Alert.alert(
      'Tidak Tersedia',
      'Fitur berbagi file tidak tersedia pada perangkat ini.'
    );
    return;
  }

  await Sharing.shareAsync(file.uri, {
    mimeType: 'text/csv',
    dialogTitle: 'Bagikan Laporan MobileWarehouse',
    UTI: 'public.comma-separated-values-text',
  });
} catch (error) {
  console.log('Gagal export data:', error);

  Alert.alert(
    'Export Gagal',
    'Terjadi kesalahan saat membuat file laporan. Silakan coba lagi.'
  );
} finally {
  setExporting(false);
}

};

const totalProducts = products.length;

const totalStock = products.reduce(
(total, item) => total + (Number(item.stock) || 0),
0
);

const lowStock = products.filter((item) => {
const minimum = Number(item.minimumStock ?? 5);
return Number(item.stock) > 0 && Number(item.stock) <= minimum;
}).length;

const emptyStock = products.filter(
(item) => Number(item.stock) <= 0
).length;

const incomingTransactions = transactions.filter(
(item) => item.type === 'Masuk'
);

const outgoingTransactions = transactions.filter(
(item) => item.type === 'Keluar'
);

const totalIncoming = incomingTransactions.reduce(
(total, item) => total + (Number(item.quantity) || 0),
0
);

const totalOutgoing = outgoingTransactions.reduce(
(total, item) => total + (Number(item.quantity) || 0),
0
);

const SummaryCard = ({ title, value, icon }) => (
  <View style={styles.summaryCard}>
    <Text style={styles.summaryIcon}>{icon}</Text>
    <Text style={styles.summaryValue}>{value}</Text>
    <Text style={styles.summaryTitle}>{title}</Text>
  </View>
);

if (loading) {
return (
<View style={styles.loadingContainer}>
<ActivityIndicator size="large" color="#7c3aed" />
<Text style={styles.loadingText}>Memuat laporan</Text>
</View>
);
}

return (
<ScrollView    style={styles.container}    showsVerticalScrollIndicator={false}  >
{}
<View style={styles.header}>
<View>
<Text style={styles.title}>Laporan</Text>
<Text style={styles.subtitle}>
Ringkasan informasi persediaan gudang
</Text>
</View>

    <Text style={styles.headerIcon}>📊</Text>
  </View>

  {}
  <Pressable
    style={[
      styles.exportButton,
      exporting && styles.exportButtonDisabled,
    ]}
    onPress={exportData}
    disabled={exporting}
  >
    {exporting ? (
      <ActivityIndicator color="#ffffff" />
    ) : (
      <Text style={styles.exportIcon}>📥</Text>
    )}

    <Text style={styles.exportButtonText}>
      {exporting ? 'Membuat File...' : 'Export Data Laporan'}
    </Text>
  </Pressable>

  <Text style={styles.exportDescription}>
    Simpan data barang, transaksi, dan Stock Opname ke file CSV.
  </Text>

  {}
  <Text style={styles.sectionTitle}>Ringkasan Persediaan</Text>

  <View style={styles.summaryGrid}>
    <SummaryCard
      title="Total Barang"
      value={totalProducts}
      icon="📦"
    />

    <SummaryCard
      title="Total Stok"
      value={totalStock}
      icon="🏬"
    />

    <SummaryCard
      title="Stok Menipis"
      value={lowStock}
      icon="⚠️"
    />

    <SummaryCard
      title="Stok Habis"
      value={emptyStock}
      icon="❌"
    />
  </View>

  {}
  <Text style={styles.sectionTitle}>Ringkasan Transaksi</Text>

  <View style={styles.transactionCard}>
    <View style={styles.transactionRow}>
      <View>
        <Text style={styles.transactionTitle}>Barang Masuk</Text>
        <Text style={styles.transactionDescription}>
          Total unit barang masuk
        </Text>
      </View>

      <Text style={styles.incomingValue}>+{totalIncoming}</Text>
    </View>

    <View style={styles.divider} />

    <View style={styles.transactionRow}>
      <View>
        <Text style={styles.transactionTitle}>Barang Keluar</Text>
        <Text style={styles.transactionDescription}>
          Total unit barang keluar
        </Text>
      </View>

      <Text style={styles.outgoingValue}>-{totalOutgoing}</Text>
    </View>

    <View style={styles.divider} />

    <View style={styles.transactionRow}>
      <Text style={styles.transactionTitle}>
        Jumlah Aktivitas Transaksi
      </Text>

      <Text style={styles.totalValue}>{transactions.length}</Text>
    </View>
  </View>

  {/* DAFTAR STOK MENIPIS */}
  <Text style={styles.sectionTitle}>
    Barang dengan Stok Menipis
  </Text>

  <View style={styles.listCard}>
    {products.filter((item) => {
      const minimum = Number(item.minimumStock ?? 5);
      return Number(item.stock) > 0 && Number(item.stock) <= minimum;
    }).length === 0 ? (
      <Text style={styles.emptyText}>
        Tidak ada barang dengan stok menipis.
      </Text>
    ) : (
      products
        .filter((item) => {
          const minimum = Number(item.minimumStock ?? 5);
          return Number(item.stock) > 0 && Number(item.stock) <= minimum;
        })
        .map((item) => (
          <View key={item.id} style={styles.productRow}>
            <View style={styles.productInfo}>
              <Text style={styles.productName}>{item.name}</Text>
              <Text style={styles.productCode}>{item.code}</Text>
            </View>

            <Text style={styles.lowStockValue}>
              {item.stock} unit
            </Text>
          </View>
        ))
    )}
  </View>

  {}
  <Text style={styles.sectionTitle}>
    Barang dengan Stok Habis
  </Text>

  <View style={styles.listCard}>
    {products.filter((item) => Number(item.stock) <= 0).length ===
    0 ? (
      <Text style={styles.emptyText}>
        Tidak ada barang dengan stok habis.
      </Text>
    ) : (
      products
        .filter((item) => Number(item.stock) <= 0)
        .map((item) => (
          <View key={item.id} style={styles.productRow}>
            <View style={styles.productInfo}>
              <Text style={styles.productName}>{item.name}</Text>
              <Text style={styles.productCode}>{item.code}</Text>
            </View>

            <Text style={styles.emptyStockValue}>Habis</Text>
          </View>
        ))
    )}
  </View>

  {}
  <Text style={styles.sectionTitle}>Riwayat Stock Opname</Text>

  <View style={styles.listCard}>
    {opnames.length === 0 ? (
      <Text style={styles.emptyText}>
        Belum ada riwayat Stock Opname.
      </Text>
    ) : (
      opnames.map((item, index) => (
        <View
          key={item.id || index}
          style={styles.opnameItem}
        >
          <Text style={styles.productName}>{item.name}</Text>
          <Text style={styles.productCode}>{item.code}</Text>

          <Text style={styles.opnameDetail}>
            Stok sistem: {item.systemStock}
          </Text>

          <Text style={styles.opnameDetail}>
            Stok fisik: {item.physicalStock}
          </Text>

          <Text style={styles.opnameDifference}>
            Selisih: {Number(item.difference) > 0 ? '+' : ''}
            {item.difference}
          </Text>

          <Text style={styles.dateText}>{item.date}</Text>
        </View>
      ))
    )}
  </View>

  {}
  <View style={styles.footer}>
    <Text style={styles.footerText}>
      Laporan MobileWarehouse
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

loadingContainer: {
flex: 1,
justifyContent: 'center',
alignItems: 'center',
backgroundColor: '#f5f3ff',
},

loadingText: {
color: '#2e1065',
marginTop: 10,
},

header: {
flexDirection: 'row',
justifyContent: 'space-between',
alignItems: 'center',
marginBottom: 20,
},

title: {
fontSize: 28,
fontWeight: '800',
color: '#2e1065',
},

subtitle: {
fontSize: 12,
color: '#6b7280',
marginTop: 5,
},

headerIcon: {
fontSize: 32,
},

exportButton: {
backgroundColor: '#7c3aed',
borderRadius: 14,
padding: 16,
flexDirection: 'row',
justifyContent: 'center',
alignItems: 'center',
gap: 10,
marginBottom: 8,
},

exportButtonDisabled: {
opacity: 0.6,
},

exportIcon: {
fontSize: 20,
},

exportButtonText: {
color: '#ffffff',
fontSize: 14,
fontWeight: '800',
},

exportDescription: {
color: '#8b7ba8',
fontSize: 11,
marginBottom: 12,
},

sectionTitle: {
fontSize: 18,
fontWeight: '800',
color: '#2e1065',
marginTop: 15,
marginBottom: 14,
},

summaryGrid: {
flexDirection: 'row',
flexWrap: 'wrap',
justifyContent: 'space-between',
},

summaryCard: {
width: '48%',
backgroundColor: '#ffffff',
borderRadius: 16,
padding: 17,
marginBottom: 12,
},

summaryIcon: {
fontSize: 25,
marginBottom: 10,
},

summaryValue: {
fontSize: 25,
fontWeight: '800',
color: '#7c3aed',
},

summaryTitle: {
fontSize: 12,
color: '#6b7280',
marginTop: 5,
},

transactionCard: {
backgroundColor: '#ffffff',
borderRadius: 16,
padding: 18,
},

transactionRow: {
flexDirection: 'row',
justifyContent: 'space-between',
alignItems: 'center',
paddingVertical: 9,
},

transactionTitle: {
fontSize: 14,
fontWeight: '700',
color: '#2e1065',
},

transactionDescription: {
fontSize: 11,
color: '#6b7280',
marginTop: 4,
},

incomingValue: {
color: '#16a34a',
fontSize: 19,
fontWeight: '800',
},

outgoingValue: {
color: '#dc2626',
fontSize: 19,
fontWeight: '800',
},

totalValue: {
color: '#7c3aed',
fontSize: 18,
fontWeight: '800',
},

divider: {
height: 1,
backgroundColor: '#ede9fe',
marginVertical: 5,
},

listCard: {
backgroundColor: '#ffffff',
borderRadius: 16,
padding: 16,
},

productRow: {
flexDirection: 'row',
justifyContent: 'space-between',
alignItems: 'center',
paddingVertical: 12,
borderBottomWidth: 1,
borderBottomColor: '#f3f0ff',
},

productInfo: {
flex: 1,
},

productName: {
color: '#2e1065',
fontWeight: '700',
fontSize: 14,
},

productCode: {
color: '#8b7ba8',
fontSize: 11,
marginTop: 4,
},

lowStockValue: {
color: '#d97706',
fontWeight: '800',
fontSize: 13,
},

emptyStockValue: {
color: '#dc2626',
fontWeight: '800',
fontSize: 13,
},

emptyText: {
color: '#8b7ba8',
fontSize: 12,
textAlign: 'center',
paddingVertical: 15,
},

opnameItem: {
paddingVertical: 13,
borderBottomWidth: 1,
borderBottomColor: '#ede9fe',
},

opnameDetail: {
fontSize: 12,
color: '#6b7280',
marginTop: 5,
},

opnameDifference: {
color: '#7c3aed',
fontSize: 13,
fontWeight: '800',
marginTop: 7,
},

dateText: {
color: '#9ca3af',
fontSize: 10,
marginTop: 7,
},

footer: {
paddingVertical: 25,
alignItems: 'center',
},

footerText: {
color: '#8b7ba8',
fontSize: 11,
},
});
