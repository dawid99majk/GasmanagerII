import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { useState } from 'react';

export default function AddCylinderScreen() {
  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState('');

  const handleSave = () => {
    // Logika zapisu do bazy danych
    router.back();
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Rodzaj gazu</Text>
      <TextInput 
        style={styles.input} 
        placeholder="np. Argon, Tlen, Hel..." 
        value={name} 
        onChangeText={setName} 
      />
      
      <Text style={styles.label}>Ilość sztuk</Text>
      <TextInput 
        style={styles.input} 
        placeholder="Wpisz ilość" 
        value={quantity} 
        onChangeText={setQuantity} 
        keyboardType="numeric" 
      />
      
      <TouchableOpacity style={styles.button} onPress={handleSave}>
        <Text style={styles.buttonText}>Zapisz na stanie</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, backgroundColor: '#ffffff' },
  label: { fontSize: 16, fontWeight: '600', color: '#1e293b', marginBottom: 8 },
  input: { backgroundColor: '#f8fafc', borderRadius: 8, padding: 16, marginBottom: 20, fontSize: 16, borderWidth: 1, borderColor: '#e2e8f0' },
  button: { backgroundColor: '#3b82f6', borderRadius: 8, padding: 16, alignItems: 'center', marginTop: 10 },
  buttonText: { color: '#ffffff', fontSize: 16, fontWeight: 'bold' },
});
