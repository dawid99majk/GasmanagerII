import { View, Text, StyleSheet, TextInput, TouchableOpacity, FlatList, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import { useState, useRef, useEffect } from 'react';
import { Send, Bot, User as UserIcon } from 'lucide-react-native';
import useAppStore from '../../store/useAppStore';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'ai';
  timestamp: Date;
}

export default function AssistantScreen() {
  const inventory = useAppStore(state => state.inventory);
  const supplierName = useAppStore(state => state.supplierName);
  
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: 'Cześć! Jestem Twoim asystentem kosztów. Analizuję Twój magazyn gazów i rachunki. W czym mogę Ci dzisiaj pomóc?',
      sender: 'ai',
      timestamp: new Date()
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const flatListRef = useRef<FlatList>(null);

  const generateAIResponse = (userText: string) => {
    const text = userText.toLowerCase();
    let response = '';

    const totalBottles = inventory.reduce((acc, item) => acc + item.quantity, 0);
    const hasArgon = inventory.some(i => i.name.toLowerCase().includes('argon') && i.quantity > 5);

    if (text.includes('koszt') || text.includes('oszczędzić') || text.includes('optymaliz')) {
      if (hasArgon) {
        response = `Sprawdziłem Twój magazyn. Zauważyłem, że masz duży zapas Argonu w stosunku do historycznego zużycia. Zalecam zwrot części pustych butli do dostawcy ${supplierName ? `(${supplierName})` : ''}, aby uniknąć narastających opłat za tzw. dzierżawę długoterminową (butlodni). Możesz zaoszczędzić w ten sposób do 25% na fakturze za dzierżawę!`;
      } else {
        response = `Przy łącznej ilości ${totalBottles} butli na stanie, widzę sporo małych, rozdrobnionych dostaw. Często płacisz tzw. "opłatę logistyczną/środowiskową" przy każdym transporcie. Spróbuj kumulować zamówienia, aby zmniejszyć te koszty operacyjne.`;
      }
    } else if (text.includes('stan') || text.includes('magazyn') || text.includes('ile')) {
      response = `Zgodnie z danymi (również tymi odczytanymi z faktur przez OCR), posiadasz na stanie ${totalBottles} butli. Najwięcej masz w tym momencie: ${inventory[0]?.name || 'braków'}. Pamiętaj, aby wydawać butle w modelu FIFO (najstarsze butle wychodzą z magazynu jako pierwsze).`;
    } else {
      response = `Widzę w systemie, że nadchodzi okres zwiększonego zużycia mieszanek spawalniczych. Chcesz, abym wygenerował dokładną prognozę kosztów na najbliższy miesiąc i sprawdził rynkowe ceny u konkurencji?`;
    }

    return response;
  };

  const handleSend = () => {
    if (!inputText.trim()) return;

    const newUserMsg: Message = {
      id: Date.now().toString(),
      text: inputText.trim(),
      sender: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, newUserMsg]);
    setInputText('');
    setIsTyping(true);

    setTimeout(() => {
      const aiResponseText = generateAIResponse(newUserMsg.text);
      const newAiMsg: Message = {
        id: (Date.now() + 1).toString(),
        text: aiResponseText,
        sender: 'ai',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, newAiMsg]);
      setIsTyping(false);
    }, 1800);
  };

  useEffect(() => {
    if (messages.length > 0) {
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 200);
    }
  }, [messages, isTyping]);

  const renderMessage = ({ item }: { item: Message }) => {
    const isUser = item.sender === 'user';
    return (
      <View style={[styles.messageBubble, isUser ? styles.userBubble : styles.aiBubble]}>
        <View style={styles.messageIcon}>
          {isUser ? <UserIcon color="#ffffff" size={16} /> : <Bot color="#ffffff" size={16} />}
        </View>
        <Text style={[styles.messageText, isUser ? styles.userText : styles.aiText]}>
          {item.text}
        </Text>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      <View style={styles.header}>
        <View style={styles.headerTitleRow}>
          <Bot color="#3b82f6" size={28} />
          <Text style={styles.title}>AI Asystent</Text>
        </View>
        <Text style={styles.subtitle}>Twój doradca ds. cięcia kosztów gazów</Text>
      </View>

      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={item => item.id}
        renderItem={renderMessage}
        contentContainerStyle={styles.chatContainer}
        showsVerticalScrollIndicator={false}
      />

      {isTyping && (
        <View style={styles.typingIndicator}>
          <ActivityIndicator size="small" color="#3b82f6" />
          <Text style={styles.typingText}>Asystent szuka danych w magazynie...</Text>
        </View>
      )}

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Zapytaj, jak zoptymalizować koszty..."
          value={inputText}
          onChangeText={setInputText}
          multiline
          maxLength={500}
        />
        <TouchableOpacity 
          style={[styles.sendBtn, !inputText.trim() && styles.sendBtnDisabled]} 
          onPress={handleSend}
          disabled={!inputText.trim()}
        >
          <Send color="#ffffff" size={20} />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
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
  headerTitleRow: { flexDirection: 'row', alignItems: 'center' },
  title: { fontSize: 28, fontWeight: '800', color: '#0f172a', marginLeft: 12 },
  subtitle: { fontSize: 14, color: '#64748b', marginTop: 4, fontWeight: '500' },
  chatContainer: { padding: 20, paddingBottom: 10 },
  messageBubble: {
    flexDirection: 'row',
    marginBottom: 20,
    maxWidth: '85%',
  },
  userBubble: {
    alignSelf: 'flex-end',
    flexDirection: 'row-reverse',
  },
  aiBubble: {
    alignSelf: 'flex-start',
  },
  messageIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#3b82f6',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 4,
  },
  messageText: {
    fontSize: 15,
    lineHeight: 22,
    padding: 14,
    borderRadius: 18,
    marginHorizontal: 12,
  },
  userText: {
    backgroundColor: '#3b82f6',
    color: '#ffffff',
    borderTopRightRadius: 4,
  },
  aiText: {
    backgroundColor: '#ffffff',
    color: '#334155',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderTopLeftRadius: 4,
  },
  typingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingBottom: 10,
  },
  typingText: {
    color: '#64748b',
    marginLeft: 8,
    fontSize: 13,
    fontWeight: '500',
  },
  inputContainer: {
    flexDirection: 'row',
    padding: 16,
    paddingBottom: Platform.OS === 'ios' ? 32 : 16,
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
    alignItems: 'flex-end',
  },
  input: {
    flex: 1,
    backgroundColor: '#f1f5f9',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 12,
    fontSize: 16,
    maxHeight: 120,
    minHeight: 48,
    color: '#0f172a',
  },
  sendBtn: {
    backgroundColor: '#3b82f6',
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 12,
    shadowColor: '#3b82f6',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 2,
  },
  sendBtnDisabled: {
    backgroundColor: '#cbd5e1',
    shadowOpacity: 0,
    elevation: 0,
  }
});
