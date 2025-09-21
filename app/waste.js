import { useEffect, useState } from 'react';
import { FlatList, Modal, SafeAreaView, Text, TextInput, View } from 'react-native';
import ActionButton from '../components/ActionButton';
import { SAMPLE_WASTE, WASTE_KEY } from '../constants/constants';
import { styles } from '../styles/styles';
import { loadOrInit, save, uuid } from '../utils/storage';

function WasteScreen() {
  const [wastes, setWastes] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [editing, setEditing] = useState(null);
  const [category, setCategory] = useState('');
  const [item, setItem] = useState('');
  const [instructions, setInstructions] = useState('');
  const [messageBox, setMessageBox] = useState(null);

  useEffect(() => {
    (async () => {
      const data = await loadOrInit(WASTE_KEY, SAMPLE_WASTE);
      setWastes(data);
    })();
  }, []);

  function openCreate() {
    setEditing(null);
    setCategory('');
    setItem('');
    setInstructions('');
    setModalVisible(true);
  }

  function openEdit(w) {
    setEditing(w);
    setCategory(w.category);
    setItem(w.item);
    setInstructions(w.instructions);
    setModalVisible(true);
  }

  async function handleSave() {
    if (!category.trim() || !item.trim()) {
      setMessageBox({ type: 'alert', title: 'Validation', message: 'Category and item are required.' });
      return;
    }
    let updated;
    if (editing) {
      updated = wastes.map(w => (w.id === editing.id ? { ...w, category, item, instructions } : w));
    } else {
      const newW = { id: uuid(), category, item, instructions };
      updated = [newW, ...wastes];
    }
    setWastes(updated);
    await save(WASTE_KEY, updated);
    setModalVisible(false);
  }

  async function handleDelete(w) {
    setMessageBox({
      type: 'confirm',
      title: 'Confirm',
      message: `Are you sure you want to delete item ${w.item}?`,
      onConfirm: async () => {
        const updated = wastes.filter(x => x.id !== w.id);
        setWastes(updated);
        await save(WASTE_KEY, updated);
        setMessageBox(null);
      }
    });
  }
  
  const renderMessageBox = () => {
    if (!messageBox) return null;
    if (messageBox.type === 'alert') {
      return (
        <Modal transparent={true} animationType="fade" visible={true}>
          <View style={styles.modalContainer}>
            <View style={styles.messageBox}>
              <Text style={styles.messageText}>{messageBox.message}</Text>
              <ActionButton title="OK" onPress={() => setMessageBox(null)} />
            </View>
          </View>
        </Modal>
      );
    } else if (messageBox.type === 'confirm') {
      return (
        <Modal transparent={true} animationType="fade" visible={true}>
          <View style={styles.modalContainer}>
            <View style={styles.messageBox}>
              <Text style={styles.messageText}>{messageBox.message}</Text>
              <View style={{ flexDirection: 'row', justifyContent: 'space-around', marginTop: 10 }}>
                <ActionButton title="Cancel" onPress={() => setMessageBox(null)} style={{ backgroundColor: '#aaa' }} />
                <ActionButton title="Delete" onPress={messageBox.onConfirm} style={{ backgroundColor: '#e74c3c' }} />
              </View>
            </View>
          </View>
        </Modal>
      );
    }
  };


  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>Waste Knowledge</Text>
        <ActionButton title="Add Item" onPress={openCreate} />
      </View>

      <FlatList
        data={wastes}
        keyExtractor={item => item.id}
        renderItem={({ item: w }) => (
          <View style={styles.itemRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.itemTitle}>{w.item} — {w.category}</Text>
              <Text style={styles.itemSubtitle} numberOfLines={2}>{w.instructions}</Text>
            </View>
            <View style={styles.actionsColumn}>
              <ActionButton title="Edit" onPress={() => openEdit(w)} style={{ backgroundColor: '#2ecc71', minWidth: 40 }} textStyle={{ fontSize: 12 }} />
              <ActionButton title="Delete" onPress={() => handleDelete(w)} style={{ backgroundColor: '#e74c3c', minWidth: 40 }} textStyle={{ fontSize: 12 }} />
            </View>
          </View>
        )}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
      />

      <Modal visible={modalVisible} animationType="slide" onRequestClose={() => setModalVisible(false)}>
        <SafeAreaView style={styles.modalContainer}>
          <Text style={styles.modalTitle}>{editing ? 'Edit Waste Item' : 'Add Waste Item'}</Text>
          <TextInput placeholder="Category" value={category} onChangeText={setCategory} style={styles.input} />
          <TextInput placeholder="Item" value={item} onChangeText={setItem} style={styles.input} />
          <TextInput placeholder="Instructions" value={instructions} onChangeText={setInstructions} style={[styles.input, { height: 100 }]} multiline />
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <ActionButton title="Cancel" onPress={() => setModalVisible(false)} style={{ backgroundColor: '#bdc3c7' }} />
            <ActionButton title="Save" onPress={handleSave} style={{ minWidth: 100 }} />
          </View>
        </SafeAreaView>
      </Modal>

      {renderMessageBox()}
    </SafeAreaView>
  );
}

export default WasteScreen;
