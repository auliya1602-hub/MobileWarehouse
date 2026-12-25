
import React, { useCallback, useState } from 'react';

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Alert,
  Modal,
  TextInput,
  FlatList,
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';

const PRODUCT_KEY = '@mobile_warehouse_products';
const TRANSACTION_KEY = '@mobile_warehouse_transactions';

export default function TransactionScreen() {
  const [products, setProducts] = useState([]);
  const [transactions, setTransactions] = useState([]);

  const [modalVisible, setModalVisible] = useState(false);
  const [transactionType, setTransactionType] = useState('Masuk');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [quantity, setQuantity] = useState('');

  const loadData = async () => {
    try {
      const productData = await AsyncStorage.getItem(PRODUCT_KEY);
      const transactionData = await AsyncStorage.getItem(TRANSACTION_KEY);

      setProducts(productData ? JSON.parse(productData) : []);
      setTransactions(transactionData ? JSON.parse(transactionData) : []);
    } catch (error) {
      console.log(error);
      Alert.alert('Error', 'Gagal mengambil data transaksi.');
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const openTransaction = (type) => {
    setTransactionType(type);
    setSelectedProduct(null);
    setQuantity('');
    setModalVisible(true);
  };

  const handleSaveTransaction = async () => {
    if (!selectedProduct) {
      Alert.alert('Validasi', 'Silakan pilih barang terlebih dahulu.');
      return;
    }

    const qty = Number(quantity);

    if (
      quantity.trim() === '' ||
      !Number.isInteger(qty) ||
      qty <= 0
    ) {
      Alert.alert('Validasi', 'Jumlah harus berupa angka bulat lebih dari 0.');
      return;
    }

    try {
      const productData = await AsyncStorage.getItem(PRODUCT_KEY);
      const currentProducts = productData ? JSON.parse(productData) : [];

      const productExists = currentProducts.find(
        (item) => item.id === selectedProduct.id
      );

      if (!productExists) {
        Alert.alert('Gagal', 'Barang tidak ditemukan.');
        return;
      }

      if (
        transactionType === 'Keluar' &&
        qty > productExists.stock
      ) {
        Alert.alert(
          'Stok Tidak Cukup',
          `Stok ${productExists.name} hanya ${productExists.stock}.`
        );
        return;
      }

      const updatedProducts = currentProducts.map((item) => {
        if (item.id === selectedProduct.id) {
          return {
            ...item,
            stock:
              transactionType === 'Masuk'
                ? item.stock + qty
                : item.stock - qty,
          };
        }

        return item;
      });

      const newTransaction = {
        id: Date.now().toString(),
        type: transactionType,
        productId: productExists.id,
        code: productExists.code,
        name: productExists.name,
        quantity: qty,
        date: new Date().toLocaleString('id-ID'),
      };

      const transactionData = await AsyncStorage.getItem(TRANSACTION_KEY);
      const currentTransactions = transactionData
        ? JSON.parse(transactionData)
        : [];

      const updatedTransactions = [
        newTransaction,
        ...currentTransactions,
      ];

      await AsyncStorage.setItem(
        PRODUCT_KEY,
        JSON.stringify(updatedProducts)
      );

      await AsyncStorage.setItem(
        TRANSACTION_KEY,
        JSON.stringify(updatedTransactions)
      );

      setProducts(updatedProducts);
      setTransactions(updatedTransactions);

      setModalVisible(false);
      setSelectedProduct(null);
      setQuantity('');

      Alert.alert(
        'Berhasil',
        `Transaksi barang ${transactionType.toLowerCase()} berhasil disimpan.`
      );
    } catch (error) {
      console.log(error);
      Alert.alert('Error', 'Transaksi gagal disimpan.');
    }
  };

  const renderTransaction = ({ item }) => (
    <View style={styles.historyCard}>
      <View style={styles.historyHeader}>
        <Text
          style={[
            styles.historyType,
            item.type === 'Masuk'
              ? styles.incomingText
              : styles.outgoingText,
          ]}
        >
          Barang {item.type}
        </Text>

        <Text style={styles.historyDate}>
          {item.date}
        </Text>
      </View>

      <Text style={styles.productName}>
        {item.name}
      </Text>

      <Text style={styles.productCode}>
        {item.code}
      </Text>

      <Text style={styles.quantity}>
        Jumlah: {item.quantity} unit
      </Text>
    </View>
  );

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Transaksi</Text>
          <Text style={styles.subtitle}>
            Aktivitas barang masuk dan barang keluar
          </Text>
        </View>

        <Text style={styles.headerIcon}>🔄</Text>
      </View>

      <Text style={styles.sectionTitle}>Kelola Transaksi</Text>

      <Pressable
        style={styles.card}
        onPress={() => openTransaction('Masuk')}
      >
        <View style={styles.iconContainer}>
          <Text style={styles.icon}>📥</Text>
        </View>

        <View style={styles.cardContent}>
          <Text style={styles.cardTitle}>Barang Masuk</Text>
          <Text style={styles.cardDescription}>
            Menambahkan stok barang ke gudang
          </Text>
        </View>
      </Pressable>

      <Pressable
        style={styles.card}
        onPress={() => openTransaction('Keluar')}
      >
        <View style={styles.iconContainer}>
          <Text style={styles.icon}>📤</Text>
        </View>

        <View style={styles.cardContent}>
          <Text style={styles.cardTitle}>Barang Keluar</Text>
          <Text style={styles.cardDescription}>
            Mengurangi stok barang dari gudang
          </Text>
        </View>
      </Pressable>

      <View style={styles.infoCard}>
        <Text style={styles.infoTitle}>📊 Ringkasan Transaksi</Text>

        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Total barang masuk</Text>
          <Text style={styles.summaryValue}>
            {transactions.filter((item) => item.type === 'Masuk').length}
          </Text>
        </View>

        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Total barang keluar</Text>
          <Text style={styles.summaryValue}>
            {transactions.filter((item) => item.type === 'Keluar').length}
          </Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Riwayat Transaksi</Text>

      {transactions.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyText}>
            Belum ada riwayat transaksi.
          </Text>
        </View>
      ) : (
        <FlatList
          data={transactions}
          keyExtractor={(item) => item.id}
          renderItem={renderTransaction}
          scrollEnabled={false}
        />
      )}

      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.modalTitle}>
                Barang {transactionType}
              </Text>

              <Text style={styles.label}>Pilih Barang</Text>

              {products.map((item) => (
                <Pressable
                  key={item.id}
                  style={[
                    styles.productOption,
                    selectedProduct?.id === item.id &&
                      styles.productOptionActive,
                  ]}
                  onPress={() => setSelectedProduct(item)}
                >
                  <View>
                    <Text style={styles.optionName}>
                      {item.name}
                    </Text>
                    <Text style={styles.optionCode}>
                      {item.code} • Stok: {item.stock}
                    </Text>
                  </View>

                  {selectedProduct?.id === item.id && (
                    <Text style={styles.checkMark}>✓</Text>
                  )}
                </Pressable>
              ))}

              <Text style={styles.label}>Jumlah Barang</Text>

              <TextInput
                style={styles.input}
                placeholder="Masukkan jumlah barang"
                value={quantity}
                onChangeText={setQuantity}
                keyboardType="numeric"
              />

              <Pressable
                style={styles.saveButton}
                onPress={handleSaveTransaction}
              >
                <Text style={styles.saveButtonText}>
                  Simpan Transaksi
                </Text>
              </Pressable>

              <Pressable
                style={styles.cancelButton}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.cancelButtonText}>Batal</Text>
              </Pressable>
            </ScrollView>
          </View>
        </View>
      </Modal>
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

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 30,
  },

  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#2e1065',
  },

  subtitle: {
    fontSize: 13,
    color: '#6b7280',
    marginTop: 5,
  },

  headerIcon: {
    fontSize: 30,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#2e1065',
    marginBottom: 15,
    marginTop: 10,
  },

  card: {
    backgroundColor: '#ffffff',
    borderRadius: 18,
    padding: 20,
    marginBottom: 15,
    flexDirection: 'row',
    alignItems: 'center',
  },

  iconContainer: {
    width: 58,
    height: 58,
    borderRadius: 15,
    backgroundColor: '#ede9fe',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },

  icon: {
    fontSize: 29,
  },

  cardContent: {
    flex: 1,
  },

  cardTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#2e1065',
  },

  cardDescription: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 6,
  },

  infoCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 20,
    marginTop: 10,
    marginBottom: 20,
  },

  infoTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#4c1d95',
    marginBottom: 15,
  },

  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },

  summaryLabel: {
    color: '#6b7280',
    fontSize: 13,
  },

  summaryValue: {
    color: '#7c3aed',
    fontWeight: '800',
    fontSize: 14,
  },

  historyCard: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
  },

  historyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },

  historyType: {
    fontWeight: '800',
    fontSize: 13,
  },

  incomingText: {
    color: '#16a34a',
  },

  outgoingText: {
    color: '#dc2626',
  },

  historyDate: {
    color: '#6b7280',
    fontSize: 10,
  },

  productName: {
    fontWeight: '800',
    color: '#2e1065',
    fontSize: 15,
  },

  productCode: {
    color: '#6b7280',
    fontSize: 12,
    marginTop: 4,
  },

  quantity: {
    color: '#4c1d95',
    fontWeight: '700',
    fontSize: 13,
    marginTop: 8,
  },

  emptyCard: {
    backgroundColor: '#ffffff',
    padding: 20,
    borderRadius: 14,
    marginBottom: 30,
  },

  emptyText: {
    color: '#6b7280',
    textAlign: 'center',
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },

  modalContainer: {
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    maxHeight: '85%',
  },

  modalTitle: {
    fontSize: 21,
    fontWeight: '800',
    color: '#2e1065',
    marginBottom: 20,
  },

  label: {
    fontSize: 13,
    fontWeight: '700',
    color: '#4c1d95',
    marginBottom: 10,
    marginTop: 10,
  },

  productOption: {
    backgroundColor: '#f5f3ff',
    borderWidth: 1,
    borderColor: '#ddd6fe',
    borderRadius: 11,
    padding: 13,
    marginBottom: 9,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  productOptionActive: {
    borderColor: '#7c3aed',
    backgroundColor: '#ede9fe',
  },

  optionName: {
    color: '#2e1065',
    fontWeight: '700',
    fontSize: 13,
  },

  optionCode: {
    color: '#6b7280',
    fontSize: 11,
    marginTop: 4,
  },

  checkMark: {
    color: '#7c3aed',
    fontWeight: '800',
    fontSize: 18,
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

  saveButton: {
    height: 50,
    backgroundColor: '#7c3aed',
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
  },

  saveButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '800',
  },

  cancelButton: {
    height: 48,
    backgroundColor: '#ede9fe',
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
  },

  cancelButtonText: {
    color: '#4c1d95',
    fontSize: 14,
    fontWeight: '700',
  },
});