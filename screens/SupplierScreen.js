import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  FlatList,
  Alert,
  Modal,
  ScrollView,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';

const SUPPLIER_KEY = '@mobile_warehouse_suppliers';

export default function SupplierScreen() {
  const [suppliers, setSuppliers] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState(null);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [search, setSearch] = useState('');

  const loadSuppliers = async () => {
    try {
      const data = await AsyncStorage.getItem(SUPPLIER_KEY);
      setSuppliers(data ? JSON.parse(data) : []);
    } catch (error) {
      Alert.alert('Error', 'Gagal mengambil data supplier.');
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadSuppliers();
    }, [])
  );

  const saveSuppliers = async (data) => {
    await AsyncStorage.setItem(SUPPLIER_KEY, JSON.stringify(data));
    setSuppliers(data);
  };

  const resetForm = () => {
    setName('');
    setPhone('');
    setAddress('');
    setEditingSupplier(null);
  };

  const openAdd = () => {
    resetForm();
    setModalVisible(true);
  };

  const openEdit = (item) => {
    setEditingSupplier(item);
    setName(item.name);
    setPhone(item.phone);
    setAddress(item.address);
    setModalVisible(true);
  };

  const handleSave = async () => {
    if (!name.trim() || !phone.trim() || !address.trim()) {
      Alert.alert('Validasi', 'Semua kolom harus diisi.');
      return;
    }

    try {
      let updated;

      if (editingSupplier) {
        updated = suppliers.map((item) =>
          item.id === editingSupplier.id
            ? {
                ...item,
                name: name.trim(),
                phone: phone.trim(),
                address: address.trim(),
              }
            : item
        );
      } else {
        const newSupplier = {
          id: Date.now().toString(),
          name: name.trim(),
          phone: phone.trim(),
          address: address.trim(),
        };
        updated = [...suppliers, newSupplier];
      }

      await saveSuppliers(updated);
      setModalVisible(false);
      resetForm();

      Alert.alert(
        'Berhasil',
        editingSupplier
          ? 'Data supplier berhasil diperbarui.'
          : 'Supplier berhasil ditambahkan.'
      );
    } catch (error) {
      Alert.alert('Error', 'Data supplier gagal disimpan.');
    }
  };

  const handleDelete = (item) => {
    Alert.alert(
      'Hapus Supplier',
      `Hapus supplier ${item.name}?`,
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: async () => {
            const updated = suppliers.filter(
              (supplier) => supplier.id !== item.id
            );
            await saveSuppliers(updated);
          },
        },
      ]
    );
  };

  const filteredSuppliers = suppliers.filter((item) =>
    item.name.toLowerCase().includes(search.toLowerCase()) ||
    item.phone.includes(search)
  );

  const renderSupplier = ({ item }) => (
    <View style={styles.card}>
      <Text style={styles.supplierName}>{item.name}</Text>
      <Text style={styles.detail}>Telepon: {item.phone}</Text>
      <Text style={styles.detail}>Alamat: {item.address}</Text>

      <View style={styles.actions}>
        <Pressable
          style={styles.editButton}
          onPress={() => openEdit(item)}
        >
          <Text style={styles.buttonText}>Edit</Text>
        </Pressable>

        <Pressable
          style={styles.deleteButton}
          onPress={() => handleDelete(item)}
        >
          <Text style={styles.deleteButtonText}>Hapus</Text>
        </Pressable>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Data Supplier</Text>
          <Text style={styles.subtitle}>Kelola pemasok barang gudang</Text>
        </View>

        <Pressable style={styles.addButton} onPress={openAdd}>
          <Text style={styles.addText}>+ Tambah</Text>
        </Pressable>
      </View>

      <TextInput
        style={styles.search}
        placeholder="Cari nama atau nomor telepon..."
        value={search}
        onChangeText={setSearch}
      />

      <FlatList
        data={filteredSuppliers}
        keyExtractor={(item) => item.id}
        renderItem={renderSupplier}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <Text style={styles.empty}>
            Belum ada data supplier.
          </Text>
        }
        contentContainerStyle={{ paddingBottom: 25 }}
      />

      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.overlay}>
          <View style={styles.modal}>
            <ScrollView>
              <Text style={styles.modalTitle}>
                {editingSupplier ? 'Edit Supplier' : 'Tambah Supplier'}
              </Text>

              <Text style={styles.label}>Nama Supplier</Text>
              <TextInput
                style={styles.input}
                placeholder="Masukkan nama supplier"
                value={name}
                onChangeText={setName}
              />

              <Text style={styles.label}>Nomor Telepon</Text>
              <TextInput
                style={styles.input}
                placeholder="Masukkan nomor telepon"
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
              />

              <Text style={styles.label}>Alamat</Text>
              <TextInput
                style={[styles.input, styles.addressInput]}
                placeholder="Masukkan alamat supplier"
                value={address}
                onChangeText={setAddress}
                multiline
              />

              <Pressable style={styles.saveButton} onPress={handleSave}>
                <Text style={styles.buttonText}>Simpan</Text>
              </Pressable>

              <Pressable
                style={styles.cancelButton}
                onPress={() => {
                  setModalVisible(false);
                  resetForm();
                }}
              >
                <Text style={styles.cancelText}>Batal</Text>
              </Pressable>
            </ScrollView>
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 18,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: '#2e1065',
  },
  subtitle: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 4,
  },
  addButton: {
    backgroundColor: '#7c3aed',
    padding: 12,
    borderRadius: 10,
  },
  addText: {
    color: '#ffffff',
    fontWeight: '800',
  },
  search: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#ddd6fe',
    borderRadius: 10,
    height: 46,
    paddingHorizontal: 13,
    marginBottom: 14,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#ede9fe',
  },
  supplierName: {
    fontSize: 16,
    fontWeight: '800',
    color: '#2e1065',
    marginBottom: 8,
  },
  detail: {
    fontSize: 13,
    color: '#6b7280',
    marginTop: 4,
  },
  actions: {
    flexDirection: 'row',
    marginTop: 14,
  },
  editButton: {
    flex: 1,
    backgroundColor: '#7c3aed',
    padding: 10,
    borderRadius: 8,
    alignItems: 'center',
    marginRight: 6,
  },
  deleteButton: {
    flex: 1,
    backgroundColor: '#fee2e2',
    padding: 10,
    borderRadius: 8,
    alignItems: 'center',
    marginLeft: 6,
  },
  buttonText: {
    color: '#ffffff',
    fontWeight: '700',
  },
  deleteButtonText: {
    color: '#dc2626',
    fontWeight: '700',
  },
  empty: {
    textAlign: 'center',
    color: '#6b7280',
    marginTop: 35,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(46,16,101,0.45)',
    justifyContent: 'flex-end',
  },
  modal: {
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
    marginBottom: 18,
  },
  label: {
    color: '#4c1d95',
    fontWeight: '700',
    marginBottom: 7,
    marginTop: 10,
  },
  input: {
    height: 46,
    borderWidth: 1,
    borderColor: '#ddd6fe',
    borderRadius: 10,
    paddingHorizontal: 12,
    backgroundColor: '#ffffff',
  },
  addressInput: {
    height: 80,
    paddingTop: 12,
    textAlignVertical: 'top',
  },
  saveButton: {
    backgroundColor: '#7c3aed',
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 20,
  },
  cancelButton: {
    backgroundColor: '#ede9fe',
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
  },
  cancelText: {
    color: '#4c1d95',
    fontWeight: '700',
  },
});