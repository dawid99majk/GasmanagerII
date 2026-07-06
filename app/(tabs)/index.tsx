import { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { Package, MoreVertical, Plus } from 'lucide-react-native';
import { router } from 'expo-router';
import useAppStore, { Cylinder } from '../../store/useAppStore';

export default function InventoryScreen() {
  const inventory = useAppStore(state => state.inventory);
  const [modalVisible, setModalVisible] = useState(false);

  const renderItem = ({ item }: { item: Cylinder }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={[styles.iconContainer, { backgroundColor: `${item.color}20` }]}>
          <Package color={item.color} size={24} />
        </View>
        <View style={styles.cardInfo}>
          <Text style={styles.cardTitle}>{item.name}</Text>
          <Text style={styles.cardSubtitle}>Aktualizacja: {item.lastUpdated}</Text>
        </View>
        <TouchableOpacity>
          <MoreVertical color="#94a3b8" size={20} />
        </TouchableOpacity>
      </View>
      <View style={styles.cardFooter}>
        <Text style={styles.quantityLabel}>Ilość na stanie:</Text>
        <Text style={[styles.quantityValue, item.quantity === 0 && styles.quantityEmpty]}>
          {item.quantity} szt.
        </Text>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Twój Magazyn</Text>
        <TouchableOpacity style={styles.addButton} onPress={() => router.push('/add_cylinder')}>
          <Plus color="#ffffff" size={20} />
          <Text style={styles.addButtonText}>Dodaj</Text>
        </TouchableOpacity>
      </View>
      
      <FlatList
        data={inventory}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  title: { fontSize: 28, fontWeight: '800', color: '#0f172a' },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#3b82f6',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
  },
  addButtonText: { color: '#ffffff', fontWeight: 'bold', marginLeft: 6 },
  listContainer: { padding: 20 },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 3,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  cardInfo: { flex: 1 },
  cardTitle: { fontSize: 18, fontWeight: '700', color: '#1e293b', marginBottom: 4 },
  cardSubtitle: { fontSize: 13, color: '#64748b' },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
  },
  quantityLabel: { fontSize: 15, color: '#475569', fontWeight: '500' },
  quantityValue: { fontSize: 20, fontWeight: '800', color: '#0f172a' },
  quantityEmpty: { color: '#ef4444' },
});
