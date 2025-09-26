// screens/locations/ComposeAnswerScreen.js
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
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';

// Import database functions and styles
import { respondToInquiry } from '../../database';
import { colors, globalStyles, spacing } from '../../styles/globalStyles';

export default function ComposeAnswerScreen({ navigation, route }) {
  const inquiry = route?.params?.inquiry || null;
  const [response, setResponse] = useState('');

  useEffect(() => {
    navigation.setOptions({
      headerTitle: '✍️ Compose Answer',
    });
  }, [navigation]);

  const handleSendResponse = async () => {
    // Validation
    if (!response.trim()) {
      Alert.alert('Validation Error', 'Please enter a response');
      return;
    }

    if (!inquiry) {
      Alert.alert('Error', 'No inquiry found');
      return;
    }

    Alert.alert(
      'Send Response',
      'Are you sure you want to send this response? The inquiry will be marked as answered.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Send', 
          onPress: async () => {
            try {
              await respondToInquiry(inquiry.id, response.trim());
              Alert.alert('Success', 'Response sent successfully', [
                { text: 'OK', onPress: () => navigation.goBack() }
              ]);
            } catch (error) {
              console.error('Error sending response:', error);
              Alert.alert('Error', 'Failed to send response');
            }
          }
        }
      ]
    );
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getCategoryLabel = (category) => {
    const categoryOptions = {
      '': 'General Question',
      'knowledge-hub': '📚 Knowledge Hub',
      'scan': '📸 Scan Feature',
      'logs': '📊 Waste Logs',
      'locations': '📍 Recycling Centers',
      'profile': '👤 Profile & Settings',
      'app-issue': '🐛 App Issue/Bug',
      'feature-request': '💡 Feature Request',
      'account': '🔐 Account Related',
      'other': '❓ Other',
    };
    return categoryOptions[category] || category || 'General Question';
  };

  if (!inquiry) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <MaterialIcons name="error" size={64} color={colors.error} />
          <Text style={styles.errorText}>No inquiry found</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView 
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          
          {/* Original Inquiry */}
          <View style={styles.originalInquiry}>
            <Text style={styles.sectionTitle}>Original Inquiry</Text>
            
            <View style={styles.inquiryCard}>
              <View style={styles.inquiryHeader}>
                <Text style={styles.inquiryTitle}>{inquiry.title}</Text>
                <Text style={styles.inquiryDate}>
                  Sent: {formatDate(inquiry.sent_at)}
                </Text>
              </View>
              
              {inquiry.category && (
                <Text style={styles.categoryName}>Category: {getCategoryLabel(inquiry.category)}</Text>
              )}
              
              <View style={styles.questionSection}>
                <Text style={styles.questionLabel}>Question:</Text>
                <Text style={styles.questionText}>{inquiry.question}</Text>
              </View>
            </View>
          </View>

          {/* Response Section */}
          <View style={styles.responseSection}>
            <Text style={styles.sectionTitle}>Your Response</Text>
            
            <View style={styles.responseInputContainer}>
              <TextInput
                style={styles.responseInput}
                value={response}
                onChangeText={setResponse}
                placeholder="Type your detailed response here..."
                placeholderTextColor={colors.gray}
                multiline={true}
                numberOfLines={8}
                textAlignVertical="top"
                maxLength={1000}
              />
              <View style={styles.charCountContainer}>
                <Text style={styles.charCount}>{response.length}/1000</Text>
              </View>
            </View>

            {/* Helper Tips */}
            <View style={styles.tipsContainer}>
              <MaterialIcons name="lightbulb" size={16} color={colors.warning} />
              <Text style={styles.tipsText}>
                Provide helpful, accurate information. Be professional and courteous.
              </Text>
            </View>
          </View>

        </ScrollView>

        {/* Action Buttons */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={styles.cancelButton}
            onPress={() => navigation.goBack()}
          >
            <MaterialIcons name="close" size={20} color={colors.error} />
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.sendButton}
            onPress={handleSendResponse}
          >
            <MaterialIcons name="send" size={20} color="white" />
            <Text style={styles.sendButtonText}>Send Response</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },

  keyboardView: {
    flex: 1,
  },

  content: {
    flex: 1,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
  },

  sectionTitle: {
    ...globalStyles.textSubheading,
    marginBottom: spacing.md,
    color: colors.text,
  },

  // Original Inquiry Section
  originalInquiry: {
    marginBottom: spacing.lg,
  },

  inquiryCard: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.lightGray,
  },

  inquiryHeader: {
    marginBottom: spacing.sm,
  },

  inquiryTitle: {
    ...globalStyles.textBody,
    fontWeight: '600',
    marginBottom: spacing.xs,
  },

  inquiryDate: {
    ...globalStyles.textSmall,
    color: colors.gray,
  },

  categoryName: {
    ...globalStyles.textCaption,
    fontWeight: '500',
    color: colors.primary,
    marginBottom: spacing.sm,
  },

  questionSection: {
    backgroundColor: colors.lightGray + '30',
    padding: spacing.sm,
    borderRadius: 8,
  },

  questionLabel: {
    ...globalStyles.textCaption,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.xs,
  },

  questionText: {
    ...globalStyles.textBody,
    lineHeight: 20,
    color: colors.text,
  },

  // Response Section
  responseSection: {
    marginBottom: spacing.lg,
  },

  responseInputContainer: {
    marginBottom: spacing.md,
  },

  responseInput: {
    ...globalStyles.textBody,
    borderWidth: 1,
    borderColor: colors.lightGray,
    borderRadius: 12,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.surface,
    minHeight: 120,
    fontSize: 16,
  },

  charCountContainer: {
    alignItems: 'flex-end',
    marginTop: spacing.xs,
  },

  charCount: {
    ...globalStyles.textSmall,
    color: colors.gray,
  },

  tipsContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: colors.warning + '20',
    padding: spacing.sm,
    borderRadius: 8,
    gap: spacing.xs,
  },

  tipsText: {
    ...globalStyles.textCaption,
    color: colors.warning,
    flex: 1,
    lineHeight: 18,
  },

  // Button Container
  buttonContainer: {
    flexDirection: 'row',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.lightGray,
    backgroundColor: colors.surface,
    gap: spacing.md,
  },

  cancelButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.md,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.error,
    backgroundColor: colors.surface,
    gap: spacing.sm,
  },

  cancelButtonText: {
    ...globalStyles.textBody,
    fontWeight: '600',
    color: colors.error,
  },

  sendButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.md,
    borderRadius: 12,
    backgroundColor: colors.success || '#4CAF50',
    gap: spacing.sm,
  },

  sendButtonText: {
    ...globalStyles.textBody,
    fontWeight: '600',
    color: colors.white,
  },

  // Error State
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },

  errorText: {
    ...globalStyles.textBody,
    color: colors.error,
    marginTop: spacing.md,
  },
});
