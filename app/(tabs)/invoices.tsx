import { View, Text, StyleSheet, TouchableOpacity, Image, Alert, ActivityIndicator } from 'react-native';
import { useState } from 'react';
import * as ImagePicker from 'expo-image-picker';
import { Camera, FileText, CheckCircle } from 'lucide-react-native';
import useAppStore from '../../store/useAppStore';

export default function InvoicesScreen() {
  const [image, setImage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processed, setProcessed] = useState(false);
  const addInventory = useAppStore(state => state.addInventory);

  const takePicture = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Brak uprawnień', 'Potrzebujemy dostępu do aparatu aby skanować faktury.');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      quality: 0.5,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
      processInvoice();
    }
  };

  const processInvoice = () => {
    setIsProcessing(true);
    setProcessed(false);
    
    // Symulacja działania modelu OCR / Gemini Vision
    setTimeout(() => {
      // Mockowane dane wyciągnięte z faktury
      const scannedItems = [
        { name: 'Argon (Duża)', quantity: 10, color: '#10b981' },
        { name: 'Mieszanka (Co2+Ar)', quantity: 5, color: '#f59e0b' }
      ];
      
      addInventory(scannedItems);
      setIsProcessing(false);
      setProcessed(true);
      
      Alert.alert(
        "Faktura przetworzona!", 
        "Znaleziono na dokumencie:\n\n10x Argon (Duża)\n5x Mieszanka\n\nPozycje zostały automatycznie dodane do Twojego magazynu."
      );
      
      // Reset po 3 sekundach
      setTimeout(() => {
        setImage(null);
        setProcessed(false);
      }, 3000);
      
    }, 2500); // 2.5s symulacji ładowania
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Skaner Faktur (AI)</Text>
        <Text style={styles.subtitle}>Sfotografuj dokument dostawy (WZ / Faktura), aby automatycznie przyjąć butle na stan.</Text>
      </View>

      <View style={styles.content}>
        {image ? (
          <View style={styles.imageContainer}>
            <Image source={{ uri: image }} style={styles.previewImage} />
            {isProcessing && (
              <View style={styles.overlay}>
                <ActivityIndicator size="large" color="#3b82f6" />
                <Text style={styles.overlayText}>Sztuczna inteligencja analizuje dokument...</Text>
              </View>
            )}
            {processed && (
              <View style={styles.overlaySuccess}>
                <CheckCircle color="#ffffff" size={64} />
                <Text style={styles.overlayTextSuccess}>Zakończono!</Text>
              </View>
            )}
          </View>
        ) : (
          <View style={styles.emptyState}>
            <FileText color="#cbd5e1" size={80} />
            <Text style={styles.emptyStateText}>Brak wczytanego dokumentu</Text>
          </View>
        )}
      </View>

      <View style={styles.footer}>
        <TouchableOpacity style={styles.scanBtn} onPress={takePicture} disabled={isProcessing}>
          <Camera color="#ffffff" size={24} />
          <Text style={styles.scanBtnText}>Zrób zdjęcie faktury</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  header: {
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  title: { fontSize: 28, fontWeight: '800', color: '#0f172a' },
  subtitle: { fontSize: 14, color: '#64748b', marginTop: 8, lineHeight: 20 },
  content: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    aspectRatio: 3/4,
    backgroundColor: '#ffffff',
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#e2e8f0',
    borderStyle: 'dashed',
  },
  emptyStateText: {
    marginTop: 16,
    fontSize: 16,
    color: '#94a3b8',
    fontWeight: '500',
  },
  imageContainer: {
    width: '100%',
    aspectRatio: 3/4,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: '#000',
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(15, 23, 42, 0.75)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  overlayText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
    marginTop: 16,
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  overlaySuccess: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(16, 185, 129, 0.85)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  overlayTextSuccess: {
    color: '#ffffff',
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 16,
  },
  footer: {
    padding: 20,
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
  },
  scanBtn: {
    flexDirection: 'row',
    backgroundColor: '#3b82f6',
    borderRadius: 14,
    padding: 18,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#3b82f6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  scanBtnText: { color: '#ffffff', fontSize: 18, fontWeight: 'bold', marginLeft: 12 },
});
