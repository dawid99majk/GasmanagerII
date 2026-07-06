import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput, Alert, Linking, KeyboardAvoidingView, Platform } from 'react-native';
import { useState } from 'react';
import useAppStore from '../../store/useAppStore';
import { Send, Minus, Plus, Settings } from 'lucide-react-native';

const getGasesForSupplier = (supplierName: string) => {
  const name = (supplierName || '').toLowerCase().replace(/\s+/g, '');
  
  if (name.includes('airliquide')) {
    return [
      { id: '1', name: 'Arcal Prime (Argon)' },
      { id: '2', name: 'Alox (Tlen)' },
      { id: '3', name: 'Arcal Force (Mieszanka Co2+Ar)' },
      { id: '4', name: 'Lasal 1 (Azot)' },
    ];
  }
  
  if (name.includes('linde')) {
    return [
      { id: '1', name: 'Argon 5.0' },
      { id: '2', name: 'CONOXIA (Tlen Medyczny)' },
      { id: '3', name: 'CORGON 18 (Mieszanka Co2+Ar)' },
      { id: '4', name: 'Azot 5.0' },
    ];
  }
  
  if (name.includes('messer')) {
    return [
      { id: '1', name: 'Ferroline (Argon)' },
      { id: '2', name: 'Gourmet O (Tlen)' },
      { id: '3', name: 'Ferroline C18 (Mieszanka)' },
      { id: '4', name: 'Nitrocut (Azot)' },
    ];
  }

  // Domyślne wartości dla innych dostawców lub braku nazwy
  return [
    { id: '1', name: 'Argon' },
    { id: '2', name: 'Tlen Medyczny' },
    { id: '3', name: 'Mieszanka (Co2+Ar)' },
    { id: '4', name: 'Azot' },
  ];
};

export default function OrdersScreen() {
  const supplierName = useAppStore(state => state.supplierName);
  const setSupplierName = useAppStore(state => state.setSupplierName);
  const supplierEmail = useAppStore(state => state.supplierEmail);
  const setSupplierEmail = useAppStore(state => state.setSupplierEmail);
  
  const [orderItems, setOrderItems] = useState<Record<string, number>>({});
  const [isEditingEmail, setIsEditingEmail] = useState(false);
  
  const [tempName, setTempName] = useState(supplierName || '');
  const [tempEmail, setTempEmail] = useState(supplierEmail || '');

  const availableGases = getGasesForSupplier(supplierName);

  const updateQuantity = (id: string, delta: number) => {
    setOrderItems(prev => {
      const current = prev[id] || 0;
      const next = Math.max(0, current + delta);
      if (next === 0) {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      }
      return { ...prev, [id]: next };
    });
  };

  const saveConfig = () => {
    setSupplierName(tempName);
    setSupplierEmail(tempEmail);
    setIsEditingEmail(false);
  };

  const handleOrder = async () => {
    if (!supplierEmail) {
      Alert.alert("Brak adresu", "Proszę najpierw podać e-mail dostawcy klikając ikonę zębatki na górze.");
      setIsEditingEmail(true);
      return;
    }
    
    const itemsList = Object.keys(orderItems).map(id => {
      const gas = availableGases.find(g => g.id === id);
      return `- ${gas?.name}: ${orderItems[id]} szt.`;
    });

    if (itemsList.length === 0) {
      Alert.alert("Puste zamówienie", "Wybierz przynajmniej jeden gaz do zamówienia używając plusa.");
      return;
    }

    const subject = "Zamówienie gazów technicznych - GasManager";
    const body = `Dzień dobry,\n\nProszę o realizację zamówienia na następujące gazy:\n\n${itemsList.join('\n')}\n\nPozdrawiam.`;
    
    const mailtoUrl = `mailto:${supplierEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    
    try {
      await Linking.openURL(mailtoUrl);
      setOrderItems({}); // Reset koszyka
    } catch (e) {
      Alert.alert("Błąd", "Nie udało się otworzyć aplikacji e-mail. Upewnij się, że masz ją zainstalowaną.");
    }
  };

  const renderItem = ({ item }: { item: typeof availableGases[0] }) => {
    const qty = orderItems[item.id] || 0;
    return (
      <View style={styles.card}>
        <Text style={styles.cardTitle}>{item.name}</Text>
        <View style={styles.counterRow}>
          <TouchableOpacity onPress={() => updateQuantity(item.id, -1)} style={styles.counterBtn}>
            <Minus color="#64748b" size={20} />
          </TouchableOpacity>
          <Text style={styles.quantity}>{qty}</Text>
          <TouchableOpacity onPress={() => updateQuantity(item.id, 1)} style={styles.counterBtn}>
            <Plus color="#3b82f6" size={20} />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Zamówienie</Text>
          {supplierName ? <Text style={styles.subtitle}>Dostawca: {supplierName}</Text> : null}
        </View>
        <TouchableOpacity onPress={() => setIsEditingEmail(!isEditingEmail)}>
          <Settings color={isEditingEmail ? "#3b82f6" : "#64748b"} size={26} />
        </TouchableOpacity>
      </View>

      {isEditingEmail && (
        <View style={styles.configPanel}>
          <Text style={styles.label}>Nazwa dostawcy (np. Air Liquide):</Text>
          <TextInput 
            style={styles.input} 
            value={tempName} 
            onChangeText={setTempName} 
            placeholder="Wpisz nazwę dostawcy" 
          />
          
          <Text style={[styles.label, { marginTop: 12 }]}>E-mail dostawcy:</Text>
          <TextInput 
            style={styles.input} 
            value={tempEmail} 
            onChangeText={setTempEmail} 
            placeholder="zamowienia@dostawca.pl" 
            keyboardType="email-address"
            autoCapitalize="none"
          />
          <TouchableOpacity style={styles.saveBtn} onPress={saveConfig}>
            <Text style={styles.saveBtnText}>Zapisz ustawienia</Text>
          </TouchableOpacity>
        </View>
      )}
      
      <FlatList
        data={availableGases}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
      />

      <View style={styles.footer}>
        <TouchableOpacity style={styles.orderBtn} onPress={handleOrder}>
          <Send color="#ffffff" size={20} />
          <Text style={styles.orderBtnText}>Wygeneruj zamówienie</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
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
    borderBottomColor: '#e2e8f0',
  },
  title: { fontSize: 28, fontWeight: '800', color: '#0f172a' },
  subtitle: { fontSize: 14, color: '#64748b', marginTop: 4, fontWeight: '600' },
  configPanel: {
    backgroundColor: '#ffffff',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  label: { fontSize: 13, color: '#475569', marginBottom: 6, fontWeight: '700', textTransform: 'uppercase' },
  input: { backgroundColor: '#f1f5f9', borderRadius: 8, padding: 14, fontSize: 16, color: '#0f172a' },
  saveBtn: { backgroundColor: '#3b82f6', borderRadius: 8, padding: 16, marginTop: 16, alignItems: 'center' },
  saveBtnText: { color: '#ffffff', fontWeight: 'bold', fontSize: 16 },
  listContainer: { padding: 20 },
  card: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  cardTitle: { fontSize: 16, fontWeight: '600', color: '#1e293b', flex: 1 },
  counterRow: { flexDirection: 'row', alignItems: 'center' },
  counterBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#f1f5f9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  quantity: { fontSize: 18, fontWeight: '700', width: 44, textAlign: 'center', color: '#0f172a' },
  footer: {
    padding: 20,
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
  },
  orderBtn: {
    flexDirection: 'row',
    backgroundColor: '#10b981',
    borderRadius: 14,
    padding: 18,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#10b981',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  orderBtnText: { color: '#ffffff', fontSize: 16, fontWeight: 'bold', marginLeft: 10 },
});
