// screens/locations/AddInquiryScreen.js
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  Alert,
  Modal,
  FlatList,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';

// Import database functions and styles
import { addInquiry, updateInquiry, sendInquiry } from '../../database';
import { colors, globalStyles, spacing } from '../../styles/globalStyles';

export default function AddInquiryScreen({ navigation, route }) {
  const editInquiry = route?.params?.editInquiry || null;
  const isEditing = !!editInquiry;

  const [title, setTitle] = useState(editInquiry ? editInquiry.title : '');
  const [question, setQuestion] = useState(editInquiry ? editInquiry.question : '');
  const [category, setCategory] = useState(editInquiry ? editInquiry.category || '' : '');
  const [showCategoryModal, setShowCategoryModal] = useState(false);

  const categoryOptions = [
    { value: '', label: 'General Question' },
    { value: 'knowledge-hub', label: '📚 Knowledge Hub' },
    { value: 'scan', label: '📸 Scan Feature' },
    { value: 'logs', label: '📊 Waste Logs' },
    { value: 'locations', label: '📍 Recycling Centers' },
    { value: 'profile', label: '👤 Profile & Settings' },
    { value: 'app-issue', label: '🐛 App Issue/Bug' },
    { value: 'feature-request', label: '💡 Feature Request' },
    { value: 'account', label: '🔐 Account Related' },
    { value: 'other', label: '❓ Other' },
  ];

  useEffect(() => {
    navigation.setOptions({
      headerTitle: isEditing ? '✏️ Edit Inquiry' : '❓ New Inquiry',
    });
  }, [navigation, isEditing]);

  const handleSave = async () => {
    // Validation
    if (!title.trim()) {
      Alert.alert('Validation Error', 'Please enter a title for your inquiry');
      return;
    }
    
    if (!question.trim()) {
      Alert.alert('Validation Error', 'Please enter your question');
      return;
    }

    try {
      if (isEditing) {
        await updateInquiry(
          editInquiry.id,
          title.trim(),
          question.trim(),
          category
        );
        Alert.alert('Success', 'Inquiry updated successfully');
      } else {
        await addInquiry(
          title.trim(),
          question.trim(),
          category
        );
        Alert.alert('Success', 'Inquiry saved as draft');
      }
      navigation.goBack();
    } catch (error) {
      console.error('Error saving inquiry:', error);
      Alert.alert('Error', 'Failed to save inquiry');
    }
  };

  const handleSaveAndSend = async () => {
    // Validation
    if (!title.trim()) {
      Alert.alert('Validation Error', 'Please enter a title for your inquiry');
      return;
    }
    
    if (!question.trim()) {
      Alert.alert('Validation Error', 'Please enter your question');
      return;
    }

    Alert.alert(
      'Send Inquiry',
      'Are you sure you want to send this inquiry? You won\'t be able to edit it after sending.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Send', 
          onPress: async () => {
            try {
              let inquiryId;
              if (isEditing) {
                await updateInquiry(
                  editInquiry.id,
                  title.trim(),
                  question.trim(),
                  category
                );
                inquiryId = editInquiry.id;
              } else {
                inquiryId = await addInquiry(
                  title.trim(),
                  question.trim(),
                  category
                );
              }
              
              // Send the inquiry
              await sendInquiry(inquiryId);
              Alert.alert('Success', 'Inquiry sent successfully');
              navigation.goBack();
            } catch (error) {
              console.error('Error sending inquiry:', error);
              Alert.alert('Error', 'Failed to send inquiry');
            }
          }
        }
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        
        {/* Title Input */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Title *</Text>
          <TextInput
            style={styles.textInput}
            value={title}
            onChangeText={setTitle}
            placeholder="Brief title for your inquiry"
            placeholderTextColor={colors.gray}
            maxLength={100}
          />
          <Text style={styles.charCount}>{title.length}/100</Text>
        </View>

        {/* Category Selection */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Category</Text>
          <TouchableOpacity
            style={styles.dropdownButton}
            onPress={() => setShowCategoryModal(true)}
          >
            <Text style={[styles.dropdownText, !category && styles.placeholderText]}>
              {category 
                ? categoryOptions.find(opt => opt.value === category)?.label || 'Select Category'
                : 'Select what your question is about'
              }
            </Text>
            <MaterialIcons name="arrow-drop-down" size={24} color={colors.gray} />
          </TouchableOpacity>
        </View>

        {/* Question Input */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Your Question *</Text>
          <TextInput
            style={[styles.textInput, styles.multilineInput]}
            value={question}
            onChangeText={setQuestion}
            placeholder="Describe your question in detail..."
            placeholderTextColor={colors.gray}
            multiline={true}
            numberOfLines={6}
            textAlignVertical="top"
            maxLength={500}
          />
          <Text style={styles.charCount}>{question.length}/500</Text>
        </View>

        {/* Info Box */}
        <View style={styles.infoBox}>
          <MaterialIcons name="info" size={20} color={colors.primary} />
          <Text style={styles.infoText}>
            {isEditing ? 'You can edit this inquiry until you send it.' : 'Save as draft to edit later, or send directly to our support team.'}
          </Text>
        </View>

      </ScrollView>

      {/* Category Selection Modal */}
      <Modal
        visible={showCategoryModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowCategoryModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Category</Text>
              <TouchableOpacity 
                onPress={() => setShowCategoryModal(false)}
                style={styles.modalCloseButton}
              >
                <MaterialIcons name="close" size={24} color={colors.gray} />
              </TouchableOpacity>
            </View>
            
            <FlatList
              data={categoryOptions}
              keyExtractor={(item) => item.value}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.categoryItem,
                    category === item.value && styles.selectedCategoryItem
                  ]}
                  onPress={() => {
                    setCategory(item.value);
                    setShowCategoryModal(false);
                  }}
                >
                  <Text style={[
                    styles.categoryText,
                    category === item.value && styles.selectedCategoryText
                  ]}>
                    {item.label}
                  </Text>
                  {category === item.value && (
                    <MaterialIcons name="check" size={20} color={colors.primary} />
                  )}
                </TouchableOpacity>
              )}
              showsVerticalScrollIndicator={false}
            />
          </View>
        </View>
      </Modal>

      {/* Action Buttons */}
      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={styles.saveButton}
          onPress={handleSave}
        >
          <MaterialIcons name="save" size={20} color={colors.primary} />
          <Text style={styles.saveButtonText}>Save Draft</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.sendButton}
          onPress={handleSaveAndSend}
        >
          <MaterialIcons name="send" size={20} color="white" />
          <Text style={styles.sendButtonText}>Send Inquiry</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },

  content: {
    flex: 1,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
  },

  inputGroup: {
    marginBottom: spacing.lg,
  },

  label: {
    ...globalStyles.textBody,
    fontWeight: '600',
    marginBottom: spacing.sm,
    color: colors.text,
  },

  textInput: {
    ...globalStyles.textBody,
    borderWidth: 1,
    borderColor: colors.lightGray,
    borderRadius: 12,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.surface,
    fontSize: 16,
  },

  multilineInput: {
    minHeight: 120,
    paddingTop: spacing.sm,
  },

  charCount: {
    ...globalStyles.textSmall,
    color: colors.gray,
    textAlign: 'right',
    marginTop: spacing.xs,
  },

  infoBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: colors.primaryOpacity || 'rgba(76, 175, 80, 0.1)',
    padding: spacing.md,
    borderRadius: 12,
    marginBottom: spacing.lg,
    gap: spacing.sm,
  },

  infoText: {
    ...globalStyles.textCaption,
    color: colors.primary,
    flex: 1,
    lineHeight: 18,
  },

  buttonContainer: {
    flexDirection: 'row',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.lightGray,
    backgroundColor: colors.surface,
    gap: spacing.md,
  },

  saveButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.md,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.primary,
    backgroundColor: colors.surface,
    gap: spacing.sm,
  },

  saveButtonText: {
    ...globalStyles.textBody,
    fontWeight: '600',
    color: colors.primary,
  },

  sendButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.md,
    borderRadius: 12,
    backgroundColor: colors.primary,
    gap: spacing.sm,
  },

  sendButtonText: {
    ...globalStyles.textBody,
    fontWeight: '600',
    color: colors.white,
  },

  // Dropdown styles
  dropdownButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: colors.lightGray,
    borderRadius: 12,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.surface,
    minHeight: 48,
  },

  dropdownText: {
    ...globalStyles.textBody,
    fontSize: 16,
    flex: 1,
  },

  placeholderText: {
    color: colors.gray,
  },

  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },

  modalContainer: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    width: '85%',
    maxHeight: '70%',
    overflow: 'hidden',
  },

  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.lightGray,
  },

  modalTitle: {
    ...globalStyles.textSubheading,
    fontWeight: '600',
  },

  modalCloseButton: {
    padding: spacing.xs,
  },

  // Category item styles
  categoryItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.lightGray + '50',
  },

  selectedCategoryItem: {
    backgroundColor: colors.primaryOpacity || 'rgba(76, 175, 80, 0.1)',
  },

  categoryText: {
    ...globalStyles.textBody,
    flex: 1,
  },

  selectedCategoryText: {
    color: colors.primary,
    fontWeight: '600',
  },
});
