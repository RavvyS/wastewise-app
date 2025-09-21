import { useEffect, useState } from 'react';
import { Button, SafeAreaView, ScrollView, Text, TextInput, View } from 'react-native';
import { SAMPLE_WASTE, WASTE_KEY } from '../constants/constants';
import { styles } from '../styles/styles';
import { loadOrInit, uuid } from '../utils/storage';

function ChatbotScreen() {
  const [wastes, setWastes] = useState([]);
  const [query, setQuery] = useState('');
  const [messages, setMessages] = useState([]);

  useEffect(() => {
    (async () => {
      const data = await loadOrInit(WASTE_KEY, SAMPLE_WASTE);
      setWastes(data);
      addMessage('bot', "Hello! I can help you with waste disposal. Try asking me where to throw something like a 'banana peel' or a 'juice box'.");
    })();
  }, []);

  function addMessage(author, text) {
    setMessages(m => [...m, { id: uuid(), author, text }]);
  }

  function answerQuery(q) {
    const normalized = q.toLowerCase();
    
    // 1. Check for exact item match
    const byItem = wastes.find(w => w.item.toLowerCase() === normalized);
    if (byItem) return `${byItem.item} — ${byItem.category}. ${byItem.instructions}`;

    // 2. Fuzzy contains search
    const contains = wastes.find(w => normalized.includes(w.item.toLowerCase()) || normalized.includes(w.category.toLowerCase()));
    if (contains) return `I found a close match: ${contains.item} — ${contains.category}. ${contains.instructions}`;

    // 3. Fallback search for any matching word
    const queryWords = normalized.split(/\s+/);
    for (const w of wastes) {
        if (queryWords.some(word => w.item.toLowerCase().includes(word) || w.instructions.toLowerCase().includes(word))) {
            return `This might be helpful: ${w.item} — ${w.category}. ${w.instructions}`;
        }
    }

    return "I couldn't find a direct answer in the knowledge base. Try asking about a specific item, e.g., 'Where do I throw a wine bottle?'";
  }

  function handleSend() {
    if (!query.trim()) return;
    addMessage('user', query.trim());
    const reply = answerQuery(query.trim());
    setTimeout(() => addMessage('bot', reply), 500); // slight delay for realism
    setQuery('');
  }

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Waste Chatbot</Text>
      <View style={{ flex: 1, paddingHorizontal: 4 }}>
        <ScrollView contentContainerStyle={{ paddingBottom: 20 }}>
          {messages.map(m => (
            <View key={m.id} style={[styles.chatBubble, m.author === 'user' ? styles.userBubble : styles.botBubble]}>
              <Text style={{ fontWeight: '600' }}>{m.author === 'user' ? 'You' : 'WasteBot'}</Text>
              <Text>{m.text}</Text>
            </View>
          ))}
        </ScrollView>
      </View>

      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Ask about an item..."
          style={styles.chatInput}
          onSubmitEditing={handleSend}
          returnKeyType="send"
        />
        <Button title="Send" onPress={handleSend} />
      </View>

    </SafeAreaView>
  );
}

export default ChatbotScreen;
