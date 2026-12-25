
import React, { useEffect, useState } from 'react';

import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  Pressable,
  Alert,
  Modal,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@mobile_warehouse_products';

const initialProducts = [
  { id: '1', code: 'BRG001', name: 'Laptop Lenovo', category: 'Elektronik', stock: 15, location: 'Gudang Utama', minimumStock: 5 },
  { id: '2', code: 'BRG002', name: 'Keyboard Mechanical', category: 'Aksesoris', stock: 30, location: 'Gudang Utama', minimumStock: 5 },
  { id: '3', code: 'BRG003', name: 'Mouse Wireless', category: 'Aksesoris', stock: 45, location: 'Gudang Utama', minimumStock: 5 },
  { id: '4', code: 'BRG004', name: 'Monitor 24 Inch', category: 'Elektronik', stock: 12, location: 'Gudang Utama', minimumStock: 5 },
  { id: '5', code: 'BRG005', name: 'Printer Epson', category: 'Elektronik', stock: 10, location: 'Gudang Utama', minimumStock: 5 },
  { id: '6', code: 'BRG006', name: 'Kertas A4', category: 'ATK', stock: 100, location: 'Gudang Utama', minimumStock: 5 },
  { id: '7', code: 'BRG007', name: 'Pulpen', category: 'ATK', stock: 150, location: 'Gudang Utama', minimumStock: 5 },
  { id: '8', code: 'BRG008', name: 'Flashdisk 64GB', category: 'Aksesoris', stock: 25, location: 'Gudang Utama', minimumStock: 5 },
  { id: '9', code: 'BRG009', name: 'Smartphone Samsung', category: 'Elektronik', stock: 25, location: 'Gudang Utama', minimumStock: 5 },
  { id: '10', code: 'BRG010', name: 'Kamera Canon', category: 'Elektronik', stock: 10, location: 'Gudang Utama', minimumStock: 5 },
  { id: '11', code: 'BRG011', name: 'Headset Bluetooth', category: 'Aksesoris', stock: 25, location: 'Gudang Utama', minimumStock: 5 },
  { id: '12', code: 'BRG012', name: 'Buku Tulis', category: 'ATK', stock: 75, location: 'Gudang Utama', minimumStock: 5 },
  { id: '13', code: 'BRG013', name: 'Stapler', category: 'ATK', stock: 15, location: 'Gudang Utama', minimumStock: 5 },
];

const stockFilters = [
  'Semua',
  'Stok Aman',
  'Stok Menipis',
  'Stok Habis',
];

const getStockStatus = (stock, minimumStock = 5) => {
  if (Number(stock) === 0) {
    return {
      label: 'Stok Habis',
      bg: '#fee2e2',
      color: '#dc2626',
    };
  }

  if (Number(stock) <= Number(minimumStock)) {
    return {
      label: 'Stok Menipis',
      bg: '#fef3c7',
      color: '#92400e',
    };
  }

  return {
    label: 'Stok Aman',
    bg: '#dcfce7',
    color: '#166534',
  };
};

export default function ProductScreen() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('Semua');
  const [stockFilter, setStockFilter] = useState('Semua');

  const [modalVisible, setModalVisible] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [productCategory, setProductCategory] = useState('Elektronik');
  const [stock, setStock] = useState('');
  const [location, setLocation] = useState('Gudang Utama');
  const [minimumStock, setMinimumStock] = useState('5');

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      const storedData = await AsyncStorage.getItem(STORAGE_KEY);

      if (storedData !== null) {
        const parsedData = JSON.parse(storedData);

        const migratedData = parsedData.map((item) => ({
          ...item,
          location: item.location || 'Gudang Utama',
          minimumStock: item.minimumStock ?? 5,
        }));

        setProducts(migratedData);

        await AsyncStorage.setItem(
          STORAGE_KEY,
          JSON.stringify(migratedData)
        );
      } else {
        setProducts(initialProducts);

        await AsyncStorage.setItem(
          STORAGE_KEY,
          JSON.stringify(initialProducts)
        );
      }
    } catch (error) {
      console.log('Gagal mengambil data:', error);
      Alert.alert('Error', 'Gagal mengambil data barang.');
    }
  };

  const saveProducts = async (data) => {
    try {
      await AsyncStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(data)
      );
    } catch (error) {
      console.log('Gagal menyimpan data:', error);
      Alert.alert('Error', 'Gagal menyimpan data barang.');
    }
  };

  const resetForm = () => {
    setCode('');
    setName('');
    setProductCategory('Elektronik');
    setStock('');
    setLocation('Gudang Utama');
    setMinimumStock('5');
    setEditingProduct(null);
  };

  const handleAdd = () => {
    resetForm();
    setModalVisible(true);
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setCode(product.code);
    setName(product.name);
    setProductCategory(product.category);
    setStock(String(product.stock));
    setLocation(product.location || 'Gudang Utama');
    setMinimumStock(String(product.minimumStock ?? 5));
    setModalVisible(true);
  };

  const handleSave = async () => {
    if (
      code.trim() === '' ||
      name.trim() === '' ||
      stock.trim() === '' ||
      location.trim() === '' ||
      minimumStock.trim() === ''
    ) {
      Alert.alert('Validasi', 'Semua field harus diisi.');
      return;
    }

    const stockNumber = Number(stock);

    if (!Number.isInteger(stockNumber) || stockNumber < 0) {
      Alert.alert(
        'Validasi',
        'Stok harus berupa bilangan bulat 0 atau lebih.'
      );
      return;
    }

    const minimumStockNumber = Number(minimumStock);

    if (
      !Number.isInteger(minimumStockNumber) ||
      minimumStockNumber < 0
    ) {
      Alert.alert(
        'Validasi',
        'Stok minimum harus berupa bilangan bulat 0 atau lebih.'
      );
      return;
    }

    if (editingProduct) {
      const updatedProducts = products.map((item) => {
        if (item.id === editingProduct.id) {
          return {
            ...item,
            code: code.trim(),
            name: name.trim(),
            category: productCategory,
            stock: stockNumber,
            location: location.trim(),
            minimumStock: minimumStockNumber,
          };
        }

        return item;
      });

      setProducts(updatedProducts);
      await saveProducts(updatedProducts);
      setModalVisible(false);
      resetForm();

      Alert.alert('Berhasil', 'Data barang berhasil diperbarui.');
      return;
    }

    const codeExists = products.some(
      (item) =>
        item.code.toLowerCase() === code.trim().toLowerCase()
    );

    if (codeExists) {
      Alert.alert('Validasi', 'Kode barang sudah digunakan.');
      return;
    }

    const newProduct = {
      id: Date.now().toString(),
      code: code.trim(),
      name: name.trim(),
      category: productCategory,
      stock: stockNumber,
      location: location.trim(),
      minimumStock: minimumStockNumber,
    };

    const updatedProducts = [...products, newProduct];

    setProducts(updatedProducts);
    await saveProducts(updatedProducts);
    setModalVisible(false);
    resetForm();

    Alert.alert('Berhasil', 'Barang berhasil ditambahkan.');
  };

  const handleDelete = (product) => {
    Alert.alert(
      'Hapus Barang',
      `Apakah Anda yakin ingin menghapus ${product.name}?`,
      [
        {
          text: 'Batal',
          style: 'cancel',
        },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: async () => {
            const updatedProducts = products.filter(
              (item) => item.id !== product.id
            );

            setProducts(updatedProducts);
            await saveProducts(updatedProducts);

            Alert.alert('Berhasil', 'Barang berhasil dihapus.');
          },
        },
      ]
    );
  };

  const handleDetail = (product) => {
    Alert.alert(
      product.name,
      `Kode Barang : ${product.code}\n` +
      `Kategori    : ${product.category}\n` +
      `Stok        : ${product.stock}\n` +
      `Stok Minimum: ${product.minimumStock ?? 5}\n` +
      `Lokasi      : ${product.location || 'Gudang Utama'}`
    );
  };

  const filteredProducts = products.filter((product) => {
    const keyword = search.toLowerCase();

    const matchesSearch =
      product.name.toLowerCase().includes(keyword) ||
      product.code.toLowerCase().includes(keyword);

    const matchesCategory =
      category === 'Semua' || product.category === category;

    const matchesStock =
      stockFilter === 'Semua' ||
      getStockStatus(
        product.stock,
        product.minimumStock ?? 5
      ).label === stockFilter;

    return matchesSearch && matchesCategory && matchesStock;
  });

  const categories = [
    'Semua',
    'Elektronik',
    'Aksesoris',
    'ATK',
  ];

  const renderProduct = ({ item }) => {
    const status = getStockStatus(
      item.stock,
      item.minimumStock ?? 5
    );

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={{ flex: 1 }}>
            <Text style={styles.code}>{item.code}</Text>
            <Text style={styles.name}>{item.name}</Text>
          </View>

          <View style={styles.stockBox}>
            <Text style={styles.stockLabel}>Stok</Text>
            <Text style={styles.stockValue}>{item.stock}</Text>
          </View>
        </View>

        <Text style={styles.categoryText}>{item.category}</Text>

        <Text style={styles.infoText}>
          Lokasi: {item.location || 'Gudang Utama'}
        </Text>

        <Text style={styles.infoText}>
          Stok minimum: {item.minimumStock ?? 5} unit
        </Text>

        <View
          style={[
            styles.statusBadge,
            { backgroundColor: status.bg },
          ]}
        >
          <Text
            style={[
              styles.statusText,
              { color: status.color },
            ]}
          >
            {status.label}
          </Text>
        </View>

        <View style={styles.actionRow}>
          <Pressable
            style={styles.detailButton}
            onPress={() => handleDetail(item)}
          >
            <Text style={styles.detailText}>Detail</Text>
          </Pressable>

          <Pressable
            style={styles.editButton}
            onPress={() => handleEdit(item)}
          >
            <Text style={styles.editText}>Edit</Text>
          </Pressable>

          <Pressable
            style={styles.deleteButton}
            onPress={() => handleDelete(item)}
          >
            <Text style={styles.deleteText}>Hapus</Text>
          </Pressable>
        </View>
      </View>
    );
  };

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyIcon}>📦</Text>

      <Text style={styles.emptyTitle}>
        Data Tidak Ditemukan
      </Text>

      <Text style={styles.emptyText}>
        Belum ada barang yang sesuai dengan pencarian atau filter.
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>Data Barang</Text>
          <Text style={styles.subtitle}>
            Kelola inventori gudang
          </Text>
        </View>

        <Pressable
          style={styles.addButton}
          onPress={handleAdd}
        >
          <Text style={styles.addButtonText}>+ Tambah</Text>
        </Pressable>
      </View>

      <TextInput
        style={styles.searchInput}
        placeholder="🔍 Cari kode atau nama barang"
        value={search}
        onChangeText={setSearch}
      />

      {}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.categoryScroll}
        contentContainerStyle={styles.categoryContent}
      >
        {categories.map((item) => (
          <Pressable
            key={item}
            onPress={() => setCategory(item)}
            style={[
              styles.categoryButton,
              category === item && styles.categoryButtonActive,
            ]}
          >
            <Text
              style={[
                styles.categoryButtonText,
                category === item &&
                  styles.categoryButtonTextActive,
              ]}
            >
              {item}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      {}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.categoryScroll}
        contentContainerStyle={styles.categoryContent}
      >
        {stockFilters.map((item) => (
          <Pressable
            key={item}
            onPress={() => setStockFilter(item)}
            style={[
              styles.categoryButton,
              stockFilter === item && styles.categoryButtonActive,
            ]}
          >
            <Text
              style={[
                styles.categoryButtonText,
                stockFilter === item &&
                  styles.categoryButtonTextActive,
              ]}
            >
              {item}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      <Text style={styles.resultText}>
        {filteredProducts.length} barang ditemukan
      </Text>

      <FlatList
        data={filteredProducts}
        keyExtractor={(item) => item.id}
        renderItem={renderProduct}
        ListEmptyComponent={renderEmpty}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={
          filteredProducts.length === 0
            ? styles.emptyList
            : styles.listContent
        }
      />

      {}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => {
          setModalVisible(false);
          resetForm();
        }}
      >
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View style={styles.modalContainer}>
            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>
                  {editingProduct ? 'Edit Barang' : 'Tambah Barang'}
                </Text>

                <Pressable
                  onPress={() => {
                    setModalVisible(false);
                    resetForm();
                  }}
                >
                  <Text style={styles.closeButton}>✕</Text>
                </Pressable>
              </View>

              <Text style={styles.label}>Kode Barang</Text>
              <TextInput
                style={styles.input}
                placeholder="Contoh: BRG014"
                value={code}
                onChangeText={setCode}
                autoCapitalize="characters"
              />

              <Text style={styles.label}>Nama Barang</Text>
              <TextInput
                style={styles.input}
                placeholder="Contoh: Mouse Gaming"
                value={name}
                onChangeText={setName}
              />

              <Text style={styles.label}>Kategori</Text>

              <View style={styles.formCategoryRow}>
                {['Elektronik', 'Aksesoris', 'ATK'].map((item) => (
                  <Pressable
                    key={item}
                    onPress={() => setProductCategory(item)}
                    style={[
                      styles.formCategoryButton,
                      productCategory === item &&
                        styles.formCategoryButtonActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.formCategoryText,
                        productCategory === item &&
                          styles.formCategoryTextActive,
                      ]}
                    >
                      {item}
                    </Text>
                  </Pressable>
                ))}
              </View>

              <Text style={styles.label}>Stok</Text>
              <TextInput
                style={styles.input}
                placeholder="Contoh: 25"
                value={stock}
                onChangeText={setStock}
                keyboardType="numeric"
              />

              <Text style={styles.label}>Lokasi Gudang</Text>
              <TextInput
                style={styles.input}
                placeholder="Contoh: Rak A1 atau Gudang Utama"
                value={location}
                onChangeText={setLocation}
              />

              <Text style={styles.label}>Stok Minimum</Text>
              <TextInput
                style={styles.input}
                placeholder="Contoh: 5"
                value={minimumStock}
                onChangeText={setMinimumStock}
                keyboardType="numeric"
              />

              <Pressable
                style={styles.saveButton}
                onPress={handleSave}
              >
                <Text style={styles.saveButtonText}>
                  {editingProduct
                    ? 'Simpan Perubahan'
                    : 'Tambah Barang'}
                </Text>
              </Pressable>

              <Pressable
                style={styles.cancelButton}
                onPress={() => {
                  setModalVisible(false);
                  resetForm();
                }}
              >
                <Text style={styles.cancelButtonText}>Batal</Text>
              </Pressable>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
  },

  title: {
    fontSize: 25,
    fontWeight: '800',
    color: '#2e1065',
  },

  subtitle: {
    marginTop: 4,
    fontSize: 13,
    color: '#6b7280',
  },

  addButton: {
    backgroundColor: '#7c3aed',
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 10,
  },

  addButtonText: {
    color: '#ffffff',
    fontWeight: '800',
    fontSize: 13,
  },

  searchInput: {
    height: 48,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#ddd6fe',
    borderRadius: 12,
    paddingHorizontal: 15,
    fontSize: 14,
    marginBottom: 12,
  },

  categoryScroll: {
    marginBottom: 12,
    flexGrow: 0,
  },

  categoryContent: {
    alignItems: 'center',
    paddingVertical: 4,
    paddingRight: 5,
  },

  categoryButton: {
    minHeight: 42,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 22,
    backgroundColor: '#ede9fe',
    marginRight: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },

  categoryButtonActive: {
    backgroundColor: '#7c3aed',
  },

  categoryButtonText: {
    color: '#4c1d95',
    fontSize: 13,
    fontWeight: '700',
    includeFontPadding: false,
  },

  categoryButtonTextActive: {
    color: '#ffffff',
  },

  resultText: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 10,
  },

  listContent: {
    paddingBottom: 30,
  },

  card: {
    backgroundColor: '#ffffff',
    borderRadius: 15,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#ede9fe',
  },

  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },

  code: {
    fontSize: 12,
    color: '#6d28d9',
    fontWeight: '800',
  },

  name: {
    fontSize: 17,
    color: '#2e1065',
    fontWeight: '800',
    marginTop: 4,
  },

  categoryText: {
    color: '#6b7280',
    fontSize: 12,
    marginTop: 8,
  },

  infoText: {
    color: '#6b7280',
    fontSize: 12,
    marginTop: 5,
  },

  statusBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginTop: 8,
  },

  statusText: {
    fontSize: 11,
    fontWeight: '700',
  },

  stockBox: {
    minWidth: 55,
    backgroundColor: '#f5f3ff',
    borderRadius: 10,
    paddingVertical: 7,
    paddingHorizontal: 10,
    alignItems: 'center',
  },

  stockLabel: {
    fontSize: 10,
    color: '#6b7280',
  },

  stockValue: {
    fontSize: 18,
    color: '#7c3aed',
    fontWeight: '800',
    marginTop: 2,
  },

  actionRow: {
    flexDirection: 'row',
    marginTop: 15,
  },

  detailButton: {
    flex: 1,
    backgroundColor: '#ede9fe',
    paddingVertical: 10,
    borderRadius: 9,
    alignItems: 'center',
    marginRight: 6,
  },

  detailText: {
    color: '#6d28d9',
    fontWeight: '700',
    fontSize: 12,
  },

  editButton: {
    flex: 1,
    backgroundColor: '#fef3c7',
    paddingVertical: 10,
    borderRadius: 9,
    alignItems: 'center',
    marginRight: 6,
  },

  editText: {
    color: '#92400e',
    fontWeight: '700',
    fontSize: 12,
  },

  deleteButton: {
    flex: 1,
    backgroundColor: '#fee2e2',
    paddingVertical: 10,
    borderRadius: 9,
    alignItems: 'center',
  },

  deleteText: {
    color: '#dc2626',
    fontWeight: '700',
    fontSize: 12,
  },

  emptyList: {
    flexGrow: 1,
  },

  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 30,
  },

  emptyIcon: {
    fontSize: 50,
    marginBottom: 12,
  },

  emptyTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#2e1065',
  },

  emptyText: {
    textAlign: 'center',
    color: '#6b7280',
    fontSize: 13,
    lineHeight: 20,
    marginTop: 6,
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(46,16,101,0.45)',
    justifyContent: 'flex-end',
  },

  modalContainer: {
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 30,
    maxHeight: '90%',
  },

  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },

  modalTitle: {
    fontSize: 21,
    fontWeight: '800',
    color: '#2e1065',
  },

  closeButton: {
    fontSize: 22,
    color: '#6b7280',
    fontWeight: '600',
  },

  label: {
    fontSize: 13,
    fontWeight: '700',
    color: '#4c1d95',
    marginBottom: 7,
    marginTop: 8,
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

  formCategoryRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },

  formCategoryButton: {
    flex: 1,
    paddingVertical: 11,
    borderWidth: 1,
    borderColor: '#ddd6fe',
    borderRadius: 9,
    alignItems: 'center',
    marginRight: 6,
  },

  formCategoryButtonActive: {
    backgroundColor: '#7c3aed',
    borderColor: '#7c3aed',
  },

  formCategoryText: {
    fontSize: 11,
    color: '#4c1d95',
    fontWeight: '700',
  },

  formCategoryTextActive: {
    color: '#ffffff',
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
