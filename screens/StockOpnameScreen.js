
import React, { useEffect, useState } from 'react';

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  Pressable,
  Alert,
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';

const PRODUCT_KEY = '@mobile_warehouse_products';
const OPNAME_KEY = '@mobile_warehouse_stock_opname';

export default function StockOpnameScreen() {
  const [products, setProducts] = useState([]);
  const [history, setHistory] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [physicalStock, setPhysicalStock] = useState('');
  const [showProducts, setShowProducts] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const productData = await AsyncStorage.getItem(PRODUCT_KEY);
      const opnameData = await AsyncStorage.getItem(OPNAME_KEY);

      setProducts(productData ? JSON.parse(productData) : []);
      setHistory(opnameData ? JSON.parse(opnameData) : []);
    } catch (error) {
      console.log(error);
      Alert.alert('Error', 'Gagal mengambil data.');
    }
  };

  const difference =
    selectedProduct && physicalStock !== ''
      ? Number(physicalStock) - Number(selectedProduct.stock)
      : null;

  const chooseProduct = (product) => {
    setSelectedProduct(product);
    setPhysicalStock('');
    setShowProducts(false);
  };

  const handleSave = () => {
    if (!selectedProduct) {
      Alert.alert('Peringatan', 'Silakan pilih barang terlebih dahulu.');
      return;
    }

    if (physicalStock.trim() === '') {
      Alert.alert('Peringatan', 'Masukkan jumlah stok fisik.');
      return;
    }

    const physicalNumber = Number(physicalStock);

    if (!Number.isInteger(physicalNumber) || physicalNumber < 0) {
      Alert.alert(
        'Peringatan',
        'Stok fisik harus berupa bilangan bulat 0 atau lebih.'
      );
      return;
    }

    Alert.alert(
      'Konfirmasi Stock Opname',
      `Barang: ${selectedProduct.name}\n` +
      `Stok sistem: ${selectedProduct.stock}\n` +
      `Stok fisik: ${physicalNumber}\n` +
      `Selisih: ${difference > 0 ? '+' : ''}${difference}\n\n` +
      'Simpan hasil dan perbarui stok barang?',
      [
        {
          text: 'Batal',
          style: 'cancel',
        },
        {
          text: 'Simpan',
          onPress: saveOpname,
        },
      ]
    );
  };

  const saveOpname = async () => {
    try {
      const latestProductData = await AsyncStorage.getItem(PRODUCT_KEY);
      const latestProducts = latestProductData
        ? JSON.parse(latestProductData)
        : [];

      const currentProduct = latestProducts.find(
        (item) => item.id === selectedProduct.id
      );

      if (!currentProduct) {
        Alert.alert('Gagal', 'Barang tidak ditemukan.');
        return;
      }

      const oldStock = Number(currentProduct.stock);
      const newStock = Number(physicalStock);
      const differenceValue = newStock - oldStock;

      const updatedProducts = latestProducts.map((item) => {
        if (item.id === selectedProduct.id) {
          return {
            ...item,
            stock: newStock,
          };
        }

        return item;
      });

      const record = {
        id: Date.now().toString(),
        productId: selectedProduct.id,
        code: selectedProduct.code,
        name: selectedProduct.name,
        systemStock: oldStock,
        physicalStock: newStock,
        difference: differenceValue,
        date: new Date().toLocaleString('id-ID'),
      };

      const latestHistoryData = await AsyncStorage.getItem(OPNAME_KEY);
      const latestHistory = latestHistoryData
        ? JSON.parse(latestHistoryData)
        : [];

      const updatedHistory = [record, ...latestHistory];

      await AsyncStorage.setItem(
        PRODUCT_KEY,
        JSON.stringify(updatedProducts)
      );

      await AsyncStorage.setItem(
        OPNAME_KEY,
        JSON.stringify(updatedHistory)
      );

      setProducts(updatedProducts);
      setHistory(updatedHistory);
      setSelectedProduct(null);
      setPhysicalStock('');

      Alert.alert(
        'Berhasil',
        'Stock Opname berhasil disimpan dan stok barang telah diperbarui.'
      );
    } catch (error) {
      console.log(error);
      Alert.alert('Error', 'Gagal menyimpan Stock Opname.');
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>Stock Opname</Text>
          <Text style={styles.subtitle}>
            Pemeriksaan dan penyesuaian stok barang
          </Text>
        </View>

        {/* Form Stock Opname */}
        <View style={styles.formCard}>
          <Text style={styles.sectionTitle}>
            Pemeriksaan Stok Barang
          </Text>

          <Text style={styles.label}>Pilih Barang</Text>

          <Pressable
            style={styles.selectButton}
            onPress={() => setShowProducts(!showProducts)}
          >
            <Text style={styles.selectText}>
              {selectedProduct
                ? `${selectedProduct.code} - ${selectedProduct.name}`
                : 'Pilih barang'}
            </Text>
            <Text style={styles.arrow}>⌄</Text>
          </Pressable>

          {showProducts && (
            <View style={styles.productList}>
              {products.length === 0 ? (
                <Text style={styles.emptyText}>
                  Belum ada data barang.
                </Text>
              ) : (
                products.map((item) => (
                  <Pressable
                    key={item.id}
                    style={styles.productItem}
                    onPress={() => chooseProduct(item)}
                  >
                    <Text style={styles.productName}>
                      {item.name}
                    </Text>
                    <Text style={styles.productStock}>
                      {item.code} • Stok: {item.stock}
                    </Text>
                  </Pressable>
                ))
              )}
            </View>
          )}

          {selectedProduct && (
            <>
              <Text style={styles.label}>Stok Sistem</Text>

              <View style={styles.systemStockBox}>
                <Text style={styles.systemStockValue}>
                  {selectedProduct.stock} unit
                </Text>
              </View>

              <Text style={styles.label}>Stok Fisik</Text>

              <TextInput
                style={styles.input}
                placeholder="Masukkan jumlah barang sebenarnya"
                keyboardType="numeric"
                value={physicalStock}
                onChangeText={setPhysicalStock}
              />

              {difference !== null && (
                <View style={styles.differenceBox}>
                  <Text style={styles.differenceLabel}>
                    Selisih Stok
                  </Text>

                  <Text
                    style={[
                      styles.differenceValue,
                      {
                        color:
                          difference < 0
                            ? '#dc2626'
                            : difference > 0
                            ? '#16a34a'
                            : '#6b7280',
                      },
                    ]}
                  >
                    {difference > 0 ? '+' : ''}
                    {difference} unit
                  </Text>

                  <Text style={styles.differenceDescription}>
                    {difference < 0
                      ? 'Stok fisik lebih sedikit dari stok sistem.'
                      : difference > 0
                      ? 'Stok fisik lebih banyak dari stok sistem.'
                      : 'Stok fisik sesuai dengan stok sistem.'}
                  </Text>
                </View>
              )}

              <Pressable
                style={styles.saveButton}
                onPress={handleSave}
              >
                <Text style={styles.saveButtonText}>
                  Simpan Stock Opname
                </Text>
              </Pressable>
            </>
          )}
        </View>

        {}
        <View style={styles.historyHeader}>
          <Text style={styles.sectionTitle}>
            Riwayat Stock Opname
          </Text>
          <Text style={styles.totalText}>
            {history.length} pemeriksaan
          </Text>
        </View>

        {history.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyIcon}>📋</Text>
            <Text style={styles.emptyTitle}>
              Belum Ada Riwayat
            </Text>
            <Text style={styles.emptyText}>
              Hasil pemeriksaan stok akan muncul di sini.
            </Text>
          </View>
        ) : (
          history.map((item) => (
            <View style={styles.historyCard} key={item.id}>
              <Text style={styles.historyName}>
                {item.name}
              </Text>

              <Text style={styles.historyCode}>
                {item.code}
              </Text>

              <View style={styles.historyRow}>
                <Text style={styles.historyLabel}>
                  Stok sistem
                </Text>
                <Text style={styles.historyValue}>
                  {item.systemStock} unit
                </Text>
              </View>

              <View style={styles.historyRow}>
                <Text style={styles.historyLabel}>
                  Stok fisik
                </Text>
                <Text style={styles.historyValue}>
                  {item.physicalStock} unit
                </Text>
              </View>

              <View style={styles.historyRow}>
                <Text style={styles.historyLabel}>
                  Selisih
                </Text>
                <Text
                  style={[
                    styles.historyValue,
                    {
                      color:
                        item.difference < 0
                          ? '#dc2626'
                          : item.difference > 0
                          ? '#16a34a'
                          : '#6b7280',
                    },
                  ]}
                >
                  {item.difference > 0 ? '+' : ''}
                  {item.difference} unit
                </Text>
              </View>

              <Text style={styles.historyDate}>
                {item.date}
              </Text>
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f3ff',
    paddingHorizontal: 16,
    paddingTop: 55,
  },

  header: {
    marginBottom: 20,
  },

  title: {
    fontSize: 25,
    fontWeight: '800',
    color: '#2e1065',
  },

  subtitle: {
    fontSize: 13,
    color: '#6b7280',
    marginTop: 5,
  },

  formCard: {
    backgroundColor: '#ffffff',
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#ede9fe',
    padding: 17,
    marginBottom: 22,
  },

  sectionTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#2e1065',
  },

  label: {
    fontSize: 13,
    fontWeight: '700',
    color: '#4c1d95',
    marginTop: 16,
    marginBottom: 7,
  },

  selectButton: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: '#ddd6fe',
    borderRadius: 10,
    paddingHorizontal: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  selectText: {
    color: '#2e1065',
    fontSize: 13,
    flex: 1,
  },

  arrow: {
    fontSize: 20,
    color: '#7c3aed',
  },

  productList: {
    borderWidth: 1,
    borderColor: '#ede9fe',
    borderRadius: 10,
    marginTop: 8,
    overflow: 'hidden',
  },

  productItem: {
    padding: 13,
    borderBottomWidth: 1,
    borderBottomColor: '#ede9fe',
  },

  productName: {
    color: '#2e1065',
    fontSize: 13,
    fontWeight: '700',
  },

  productStock: {
    color: '#6b7280',
    fontSize: 11,
    marginTop: 4,
  },

  systemStockBox: {
    backgroundColor: '#f5f3ff',
    padding: 14,
    borderRadius: 10,
  },

  systemStockValue: {
    color: '#6d28d9',
    fontSize: 18,
    fontWeight: '800',
  },

  input: {
    height: 48,
    borderWidth: 1,
    borderColor: '#ddd6fe',
    borderRadius: 10,
    paddingHorizontal: 14,
    fontSize: 14,
    backgroundColor: '#ffffff',
  },

  differenceBox: {
    backgroundColor: '#f5f3ff',
    borderRadius: 10,
    padding: 14,
    marginTop: 15,
  },

  differenceLabel: {
    color: '#6b7280',
    fontSize: 12,
    fontWeight: '700',
  },

  differenceValue: {
    fontSize: 22,
    fontWeight: '800',
    marginTop: 5,
  },

  differenceDescription: {
    color: '#6b7280',
    fontSize: 11,
    marginTop: 4,
  },

  saveButton: {
    height: 49,
    backgroundColor: '#7c3aed',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
  },

  saveButtonText: {
    color: '#ffffff',
    fontWeight: '800',
    fontSize: 14,
  },

  historyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },

  totalText: {
    color: '#6b7280',
    fontSize: 12,
  },

  emptyCard: {
    backgroundColor: '#ffffff',
    borderRadius: 15,
    padding: 25,
    alignItems: 'center',
  },

  emptyIcon: {
    fontSize: 40,
    marginBottom: 10,
  },

  emptyTitle: {
    color: '#2e1065',
    fontWeight: '800',
    fontSize: 16,
  },

  emptyText: {
    color: '#6b7280',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 7,
  },

  historyCard: {
    backgroundColor: '#ffffff',
    borderRadius: 15,
    padding: 16,
    borderWidth: 1,
    borderColor: '#ede9fe',
    marginBottom: 12,
  },

  historyName: {
    fontSize: 16,
    fontWeight: '800',
    color: '#2e1065',
  },

  historyCode: {
    fontSize: 11,
    color: '#7c3aed',
    marginTop: 4,
    marginBottom: 12,
  },

  historyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 7,
  },

  historyLabel: {
    color: '#6b7280',
    fontSize: 12,
  },

  historyValue: {
    color: '#2e1065',
    fontSize: 12,
    fontWeight: '700',
  },

  historyDate: {
    color: '#9ca3af',
    fontSize: 10,
    marginTop: 7,
  },
});