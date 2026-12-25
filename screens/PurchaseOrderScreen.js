
import React, { useEffect, useState } from 'react';

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  Pressable,
  Alert,
  Modal,
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';

const SUPPLIER_KEY = '@mobile_warehouse_suppliers';
const PRODUCT_KEY = '@mobile_warehouse_products';
const PO_KEY = '@mobile_warehouse_purchase_orders';

export default function PurchaseOrderScreen() {
  const [suppliers, setSuppliers] = useState([]);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);

  const [selectedSupplier, setSelectedSupplier] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [quantity, setQuantity] = useState('');

  const [pickerVisible, setPickerVisible] = useState(false);
  const [pickerType, setPickerType] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const supplierData = await AsyncStorage.getItem(SUPPLIER_KEY);
      const productData = await AsyncStorage.getItem(PRODUCT_KEY);
      const orderData = await AsyncStorage.getItem(PO_KEY);

      setSuppliers(supplierData ? JSON.parse(supplierData) : []);
      setProducts(productData ? JSON.parse(productData) : []);
      setOrders(orderData ? JSON.parse(orderData) : []);
    } catch (error) {
      console.log('Gagal mengambil data PO:', error);
      Alert.alert('Error', 'Gagal mengambil data Purchase Order.');
    }
  };

  const saveOrders = async (data) => {
    try {
      await AsyncStorage.setItem(PO_KEY, JSON.stringify(data));
      setOrders(data);
    } catch (error) {
      console.log('Gagal menyimpan PO:', error);
      Alert.alert('Error', 'Data Purchase Order gagal disimpan.');
    }
  };

  const openPicker = (type) => {
    setPickerType(type);
    setPickerVisible(true);
  };

  const chooseItem = (item) => {
    if (pickerType === 'supplier') {
      setSelectedSupplier(item);
    } else {
      setSelectedProduct(item);
    }

    setPickerVisible(false);
  };

  const handleCreatePO = async () => {
    if (!selectedSupplier || !selectedProduct || quantity.trim() === '') {
      Alert.alert(
        'Validasi',
        'Silakan pilih supplier, barang, dan isi jumlah pesanan.'
      );
      return;
    }

    const quantityNumber = Number(quantity);

    if (!Number.isInteger(quantityNumber) || quantityNumber <= 0) {
      Alert.alert(
        'Validasi',
        'Jumlah pesanan harus berupa bilangan bulat lebih dari 0.'
      );
      return;
    }

    const latestOrdersData = await AsyncStorage.getItem(PO_KEY);
    const latestOrders = latestOrdersData
      ? JSON.parse(latestOrdersData)
      : [];

    const newOrder = {
      id: Date.now().toString(),
      number: `PO${String(Date.now()).slice(-6)}`,
      supplierId: selectedSupplier.id,
      supplierName: selectedSupplier.name,
      productId: selectedProduct.id,
      productCode: selectedProduct.code,
      productName: selectedProduct.name,
      quantity: quantityNumber,
      status: 'Menunggu',
      date: new Date().toLocaleDateString('id-ID'),
    };

    const updatedOrders = [newOrder, ...latestOrders];

    await saveOrders(updatedOrders);

    setSelectedSupplier(null);
    setSelectedProduct(null);
    setQuantity('');

    Alert.alert('Berhasil', 'Purchase Order berhasil dibuat.');
  };

  const handleChangeStatus = (order, newStatus) => {
    if (order.status !== 'Menunggu') {
      Alert.alert('Informasi', 'Status pesanan ini sudah diproses.');
      return;
    }

    const message =
      newStatus === 'Diterima'
        ? 'Pesanan diterima? Stok barang akan otomatis bertambah.'
        : 'Apakah kamu yakin ingin membatalkan pesanan ini?';

    Alert.alert('Konfirmasi', message, [
      {
        text: 'Batal',
        style: 'cancel',
      },
      {
        text: 'Ya, Lanjutkan',
        onPress: async () => {
          try {
          
            if (newStatus === 'Diterima') {
              const productData = await AsyncStorage.getItem(PRODUCT_KEY);
              const currentProducts = productData
                ? JSON.parse(productData)
                : [];

              const productExists = currentProducts.some(
                (item) => item.id === order.productId
              );

              if (!productExists) {
                Alert.alert(
                  'Gagal',
                  'Barang tidak ditemukan pada Data Barang.'
                );
                return;
              }

              const updatedProducts = currentProducts.map((item) => {
                if (item.id === order.productId) {
                  return {
                    ...item,
                    stock: Number(item.stock) + Number(order.quantity),
                  };
                }

                return item;
              });

              await AsyncStorage.setItem(
                PRODUCT_KEY,
                JSON.stringify(updatedProducts)
              );

              setProducts(updatedProducts);
            }

            const latestOrdersData = await AsyncStorage.getItem(PO_KEY);
            const latestOrders = latestOrdersData
              ? JSON.parse(latestOrdersData)
              : [];

            const updatedOrders = latestOrders.map((item) => {
              if (item.id === order.id) {
                return {
                  ...item,
                  status: newStatus,
                };
              }

              return item;
            });

            await saveOrders(updatedOrders);

            Alert.alert(
              'Berhasil',
              newStatus === 'Diterima'
                ? 'Pesanan diterima dan stok barang berhasil ditambahkan.'
                : 'Pesanan berhasil dibatalkan.'
            );
          } catch (error) {
            console.log('Gagal mengubah status PO:', error);
            Alert.alert('Error', 'Gagal memperbarui Purchase Order.');
          }
        },
      },
    ]);
  };

  const pickerData =
    pickerType === 'supplier' ? suppliers : products;

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>Purchase Order</Text>
          <Text style={styles.subtitle}>
            Kelola pemesanan barang kepada supplier
          </Text>
        </View>

        {}
        <View style={styles.formCard}>
          <Text style={styles.sectionTitle}>Buat Pesanan Baru</Text>

          <Text style={styles.label}>Pilih Supplier</Text>
          <Pressable
            style={styles.selectButton}
            onPress={() => openPicker('supplier')}
          >
            <Text
              style={[
                styles.selectText,
                !selectedSupplier && styles.placeholder,
              ]}
            >
              {selectedSupplier
                ? selectedSupplier.name
                : 'Pilih supplier'}
            </Text>
            <Text style={styles.arrow}>⌄</Text>
          </Pressable>

          <Text style={styles.label}>Pilih Barang</Text>
          <Pressable
            style={styles.selectButton}
            onPress={() => openPicker('product')}
          >
            <Text
              style={[
                styles.selectText,
                !selectedProduct && styles.placeholder,
              ]}
            >
              {selectedProduct
                ? `${selectedProduct.code} - ${selectedProduct.name}`
                : 'Pilih barang'}
            </Text>
            <Text style={styles.arrow}>⌄</Text>
          </Pressable>

          {selectedProduct && (
            <Text style={styles.stockInfo}>
              Stok saat ini: {selectedProduct.stock} unit
            </Text>
          )}

          <Text style={styles.label}>Jumlah Pesanan</Text>
          <TextInput
            style={styles.input}
            placeholder="Contoh: 10"
            value={quantity}
            onChangeText={setQuantity}
            keyboardType="numeric"
          />

          <Pressable
            style={styles.createButton}
            onPress={handleCreatePO}
          >
            <Text style={styles.createButtonText}>
              + Buat Purchase Order
            </Text>
          </Pressable>
        </View>

        {}
        <View style={styles.listHeader}>
          <Text style={styles.sectionTitle}>Daftar Pesanan</Text>
          <Text style={styles.totalText}>
            {orders.length} pesanan
          </Text>
        </View>

        {orders.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyIcon}>📋</Text>
            <Text style={styles.emptyTitle}>
              Belum Ada Purchase Order
            </Text>
            <Text style={styles.emptyText}>
              Buat pesanan baru menggunakan formulir di atas.
            </Text>
          </View>
        ) : (
          orders.map((item) => (
            <View style={styles.orderCard} key={item.id}>
              <View style={styles.orderHeader}>
                <View>
                  <Text style={styles.orderNumber}>
                    {item.number}
                  </Text>
                  <Text style={styles.dateText}>
                    Tanggal: {item.date}
                  </Text>
                </View>

                <View
                  style={[
                    styles.statusBadge,
                    item.status === 'Diterima'
                      ? styles.receivedBadge
                      : item.status === 'Dibatalkan'
                      ? styles.cancelledBadge
                      : styles.pendingBadge,
                  ]}
                >
                  <Text
                    style={[
                      styles.statusText,
                      item.status === 'Diterima'
                        ? styles.receivedText
                        : item.status === 'Dibatalkan'
                        ? styles.cancelledText
                        : styles.pendingText,
                    ]}
                  >
                    {item.status}
                  </Text>
                </View>
              </View>

              <Text style={styles.detailText}>
                Supplier: {item.supplierName}
              </Text>
              <Text style={styles.detailText}>
                Barang: {item.productName}
              </Text>
              <Text style={styles.detailText}>
                Kode: {item.productCode}
              </Text>
              <Text style={styles.detailText}>
                Jumlah: {item.quantity} unit
              </Text>

              {item.status === 'Menunggu' && (
                <View style={styles.actionRow}>
                  <Pressable
                    style={styles.receiveButton}
                    onPress={() =>
                      handleChangeStatus(item, 'Diterima')
                    }
                  >
                    <Text style={styles.actionButtonText}>
                      Terima
                    </Text>
                  </Pressable>

                  <Pressable
                    style={styles.cancelButton}
                    onPress={() =>
                      handleChangeStatus(item, 'Dibatalkan')
                    }
                  >
                    <Text style={styles.actionButtonText}>
                      Batalkan
                    </Text>
                  </Pressable>
                </View>
              )}
            </View>
          ))
        )}
      </ScrollView>

      {}
      <Modal
        visible={pickerVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setPickerVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {pickerType === 'supplier'
                  ? 'Pilih Supplier'
                  : 'Pilih Barang'}
              </Text>

              <Pressable onPress={() => setPickerVisible(false)}>
                <Text style={styles.closeButton}>✕</Text>
              </Pressable>
            </View>

            <ScrollView>
              {pickerData.length === 0 ? (
                <Text style={styles.emptyPicker}>
                  {pickerType === 'supplier'
                    ? 'Belum ada supplier. Tambahkan supplier terlebih dahulu.'
                    : 'Belum ada barang. Tambahkan barang terlebih dahulu.'}
                </Text>
              ) : (
                pickerData.map((item) => (
                  <Pressable
                    key={item.id}
                    style={styles.pickerItem}
                    onPress={() => chooseItem(item)}
                  >
                    <Text style={styles.pickerName}>
                      {pickerType === 'supplier'
                        ? item.name
                        : `${item.code} - ${item.name}`}
                    </Text>

                    {pickerType === 'product' && (
                      <Text style={styles.pickerStock}>
                        Stok: {item.stock} unit
                      </Text>
                    )}
                  </Pressable>
                ))
              )}
            </ScrollView>

            <Pressable
              style={styles.closeModalButton}
              onPress={() => setPickerVisible(false)}
            >
              <Text style={styles.closeModalText}>Tutup</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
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
    padding: 17,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#ede9fe',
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
    marginTop: 15,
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

  placeholder: {
    color: '#9ca3af',
  },

  arrow: {
    fontSize: 20,
    color: '#7c3aed',
  },

  stockInfo: {
    color: '#6b7280',
    fontSize: 12,
    marginTop: 7,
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

  createButton: {
    backgroundColor: '#7c3aed',
    height: 49,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
  },

  createButtonText: {
    color: '#ffffff',
    fontWeight: '800',
    fontSize: 14,
  },

  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },

  totalText: {
    color: '#6b7280',
    fontSize: 12,
  },

  orderCard: {
    backgroundColor: '#ffffff',
    borderRadius: 15,
    padding: 16,
    borderWidth: 1,
    borderColor: '#ede9fe',
    marginBottom: 12,
  },

  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },

  orderNumber: {
    fontSize: 16,
    fontWeight: '800',
    color: '#6d28d9',
  },

  dateText: {
    color: '#9ca3af',
    fontSize: 11,
    marginTop: 4,
  },

  statusBadge: {
    borderRadius: 15,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },

  pendingBadge: {
    backgroundColor: '#fef3c7',
  },

  receivedBadge: {
    backgroundColor: '#dcfce7',
  },

  cancelledBadge: {
    backgroundColor: '#fee2e2',
  },

  statusText: {
    fontSize: 11,
    fontWeight: '800',
  },

  pendingText: {
    color: '#92400e',
  },

  receivedText: {
    color: '#166534',
  },

  cancelledText: {
    color: '#dc2626',
  },

  detailText: {
    fontSize: 13,
    color: '#4b5563',
    marginBottom: 6,
  },

  actionRow: {
    flexDirection: 'row',
    marginTop: 12,
    gap: 8,
  },

  receiveButton: {
    flex: 1,
    backgroundColor: '#16a34a',
    paddingVertical: 11,
    borderRadius: 9,
    alignItems: 'center',
  },

  cancelButton: {
    flex: 1,
    backgroundColor: '#dc2626',
    paddingVertical: 11,
    borderRadius: 9,
    alignItems: 'center',
  },

  actionButtonText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '800',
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

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(46,16,101,0.45)',
    justifyContent: 'center',
    padding: 20,
  },

  modalCard: {
    backgroundColor: '#ffffff',
    borderRadius: 18,
    padding: 18,
    maxHeight: '75%',
  },

  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },

  modalTitle: {
    color: '#2e1065',
    fontSize: 19,
    fontWeight: '800',
  },

  closeButton: {
    color: '#6b7280',
    fontSize: 22,
  },

  pickerItem: {
    borderWidth: 1,
    borderColor: '#ede9fe',
    borderRadius: 10,
    padding: 13,
    marginBottom: 9,
  },

  pickerName: {
    color: '#2e1065',
    fontWeight: '700',
    fontSize: 14,
  },

  pickerStock: {
    color: '#6b7280',
    fontSize: 12,
    marginTop: 4,
  },

  emptyPicker: {
    color: '#6b7280',
    textAlign: 'center',
    padding: 20,
    lineHeight: 20,
  },

  closeModalButton: {
    backgroundColor: '#ede9fe',
    padding: 13,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
  },

  closeModalText: {
    color: '#4c1d95',
    fontWeight: '800',
  },
});