import { useEffect, useState } from 'react';
import { FlatList, Modal, SafeAreaView, Text, TextInput, View } from 'react-native';
import ActionButton from '../components/ActionButton';
import { SAMPLE_USERS, USERS_KEY } from '../constants/constants';
import { styles } from '../styles/styles';
import { loadOrInit, save, uuid } from '../utils/storage';

function UsersScreen() {
  const [users, setUsers] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [editing, setEditing] = useState(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [messageBox, setMessageBox] = useState(null);

  useEffect(() => {
    (async () => {
      const data = await loadOrInit(USERS_KEY, SAMPLE_USERS);
      setUsers(data);
    })();
  }, []);

  async function openCreate() {
    setEditing(null);
    setName('');
    setEmail('');
    setModalVisible(true);
  }

  function openEdit(user) {
    setEditing(user);
    setName(user.name);
    setEmail(user.email);
    setModalVisible(true);
  }

  async function handleSave() {
    if (!name.trim() || !email.trim()) {
      setMessageBox({ type: 'alert', title: 'Validation', message: 'Name and email are required.' });
      return;
    }
    let updated;
    if (editing) {
      updated = users.map(u => (u.id === editing.id ? { ...u, name, email } : u));
    } else {
      const newUser = { id: uuid(), name, email };
      updated = [newUser, ...users];
    }
    setUsers(updated);
    await save(USERS_KEY, updated);
    setModalVisible(false);
  }

  async function handleDelete(user) {
    setMessageBox({
      type: 'confirm',
      title: 'Confirm',
      message: `Are you sure you want to delete user ${user.name}?`,
      onConfirm: async () => {
        const updated = users.filter(u => u.id !== user.id);
        setUsers(updated);
        await save(USERS_KEY, updated);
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
        <Text style={styles.title}>Users</Text>
        <ActionButton title="Add User" onPress={openCreate} />
      </View>

      <FlatList
        data={users}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <View style={styles.itemRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.itemTitle}>{item.name}</Text>
              <Text style={styles.itemSubtitle}>{item.email}</Text>
            </View>
            <View style={styles.actionsColumn}>
              <ActionButton title="Edit" onPress={() => openEdit(item)} style={{ backgroundColor: '#2ecc71', minWidth: 40 }} textStyle={{ fontSize: 12 }} />
              <ActionButton title="Delete" onPress={() => handleDelete(item)} style={{ backgroundColor: '#e74c3c', minWidth: 40 }} textStyle={{ fontSize: 12 }} />
            </View>
          </View>
        )}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
      />

      <Modal visible={modalVisible} animationType="slide" onRequestClose={() => setModalVisible(false)}>
        <SafeAreaView style={styles.modalContainer}>
          <Text style={styles.modalTitle}>{editing ? 'Edit User' : 'Add User'}</Text>
          <TextInput placeholder="Name" value={name} onChangeText={setName} style={styles.input} />
          <TextInput placeholder="Email" value={email} onChangeText={setEmail} style={styles.input} keyboardType="email-address" />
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

export default UsersScreen;
