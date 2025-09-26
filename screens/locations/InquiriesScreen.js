import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  FlatList,
  Alert,
  RefreshControl,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';

// Import database functions and styles
import { getAllInquiries, deleteInquiry, sendInquiry } from '../../database';
import { colors, globalStyles, spacing } from '../../styles/globalStyles';

export default function InquiriesScreen({ navigation }) {
  const [inquiries, setInquiries] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState('All');
  const [expandedCards, setExpandedCards] = useState(new Set());
  const [truncatedCards, setTruncatedCards] = useState(new Set());

  const filterOptions = ['All', 'Draft', 'Sent', 'Answered'];

  useEffect(() => {
    loadInquiries();
    const unsubscribe = navigation.addListener('focus', loadInquiries);
    return unsubscribe;
  }, [navigation]);

  const loadInquiries = async () => {
    try {
      const inquiriesData = await getAllInquiries();
      setInquiries(inquiriesData);
    } catch (error) {
      console.error('Error loading inquiries:', error);
      Alert.alert('Error', 'Failed to load inquiries');
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadInquiries();
    setRefreshing(false);
  };

  const handleDeleteInquiry = (inquiry) => {
    if (inquiry.status !== 'draft') {
      Alert.alert('Cannot Delete', 'You can only delete draft inquiries');
      return;
    }

    Alert.alert(
      'Delete Inquiry',
      `Are you sure you want to delete "${inquiry.title}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteInquiry(inquiry.id);
              loadInquiries();
              Alert.alert('Success', 'Inquiry deleted successfully');
            } catch (error) {
              console.error('Error deleting inquiry:', error);
              Alert.alert('Error', 'Failed to delete inquiry');
            }
          }
        }
      ]
    );
  };

  const handleEditInquiry = (inquiry) => {
    if (inquiry.status !== 'draft') {
      Alert.alert('Cannot Edit', 'You can only edit draft inquiries');
      return;
    }
    navigation.navigate('AddInquiry', { editInquiry: inquiry });
  };

  const handleSendInquiry = (inquiry) => {
    Alert.alert(
      'Send Inquiry',
      `Are you sure you want to send "${inquiry.title}"? You won't be able to edit it after sending.`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Send', 
          onPress: async () => {
            try {
              await sendInquiry(inquiry.id);
              loadInquiries();
              Alert.alert('Success', 'Inquiry sent successfully');
            } catch (error) {
              console.error('Error sending inquiry:', error);
              Alert.alert('Error', 'Failed to send inquiry');
            }
          }
        }
      ]
    );
  };

  const filteredInquiries = inquiries.filter(inquiry => {
    if (selectedFilter === 'All') return true;
    return inquiry.status.toLowerCase() === selectedFilter.toLowerCase();
  });

  const toggleExpanded = (inquiryId) => {
    setExpandedCards(prev => {
      const newSet = new Set(prev);
      if (newSet.has(inquiryId)) {
        newSet.delete(inquiryId);
      } else {
        newSet.add(inquiryId);
      }
      return newSet;
    });
  };

  const isExpanded = (inquiryId) => expandedCards.has(inquiryId);
  
  const handleTextLayout = (inquiryId, event) => {
    const { lines } = event.nativeEvent;
    setTruncatedCards(prev => {
      const newSet = new Set(prev);
      if (lines.length > 3) {
        newSet.add(inquiryId);
      } else {
        newSet.delete(inquiryId);
      }
      return newSet;
    });
  };

  const isTruncated = (inquiryId) => truncatedCards.has(inquiryId);

  const getStatusColor = (status) => {
    const colors = {
      'draft': '#9E9E9E',
      'sent': '#FF9800', 
      'answered': '#4CAF50'
    };
    return colors[status] || '#9E9E9E';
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

  const renderInquiryCard = ({ item }) => (
    <View style={styles.inquiryCard}>
      <View style={styles.inquiryHeader}>
        <View style={styles.titleContainer}>
          <Text style={styles.inquiryTitle}>{item.title}</Text>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
            <Text style={styles.statusText}>{item.status.toUpperCase()}</Text>
          </View>
        </View>
        
      </View>
      
      {item.category && (
        <Text style={styles.categoryName}>
          {getCategoryLabel(item.category)}
        </Text>
      )}
      
      <View style={styles.questionContainer}>
        <Text 
          style={styles.inquiryQuestion} 
          numberOfLines={isExpanded(item.id) ? undefined : 3} 
          ellipsizeMode="tail"
          onTextLayout={(event) => handleTextLayout(item.id, event)}
        >
          {item.question}
        </Text>
        
        {/* Show Read More/Less button only if text is actually being truncated */}
        {isTruncated(item.id) && (
          <TouchableOpacity 
            style={styles.readMoreButton}
            onPress={() => toggleExpanded(item.id)}
          >
            <Text style={styles.readMoreText}>
              {isExpanded(item.id) ? 'Read Less' : 'Read More'}
            </Text>
          </TouchableOpacity>
        )}
      </View>
      
      {/* Action Buttons for Draft Inquiries */}
      {item.status === 'draft' && (
        <View style={styles.actionButtonsRow}>
          {/* Edit and Delete buttons on the left */}
          <View style={styles.editDeleteButtons}>
            <TouchableOpacity
              style={styles.editButtonLarge}
              onPress={() => handleEditInquiry(item)}
            >
              <MaterialIcons name="edit" size={20} color={colors.primary} />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.deleteButtonLarge}
              onPress={() => handleDeleteInquiry(item)}
            >
              <MaterialIcons name="delete" size={20} color={colors.error} />
            </TouchableOpacity>
          </View>
          
          {/* Send button on the right */}
          <TouchableOpacity
            style={styles.sendButtonLarge}
            onPress={() => handleSendInquiry(item)}
          >
            <MaterialIcons name="send" size={20} color="white" />
            <Text style={styles.sendButtonText}>Send Inquiry</Text>
          </TouchableOpacity>
        </View>
      )}
      
      {item.response && (
        <View style={styles.responseContainer}>
          <Text style={styles.responseLabel}>Response:</Text>
          <Text style={styles.responseText}>{item.response}</Text>
        </View>
      )}
      
      <View style={styles.inquiryFooter}>
        <Text style={styles.dateText}>
          Created: {new Date(item.created_at).toLocaleDateString()}
        </Text>
        {item.sent_at && (
          <Text style={styles.dateText}>
            Sent: {new Date(item.sent_at).toLocaleDateString()}
          </Text>
        )}
        {item.responded_at && (
          <Text style={styles.dateText}>
            Answered: {new Date(item.responded_at).toLocaleDateString()}
          </Text>
        )}
      </View>
    </View>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <MaterialIcons name="question-answer" size={64} color={colors.lightGray} />
      <Text style={styles.emptyTitle}>No inquiries yet</Text>
      <Text style={styles.emptySubtitle}>
        Start asking questions about recycling centers
      </Text>
      <TouchableOpacity
        style={styles.emptyButton}
        onPress={() => navigation.navigate('AddInquiry')}
      >
        <MaterialIcons name="add" size={20} color="white" />
        <Text style={styles.emptyButtonText}>Create First Inquiry</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>💬 My Inquiries</Text>
          <Text style={styles.headerSubtitle}>
            {inquiries.length} inquiries total
          </Text>
        </View>
        <TouchableOpacity 
          style={styles.addButton}
          onPress={() => navigation.navigate('AddInquiry')}
        >
          <MaterialIcons name="add" size={24} color="white" />
        </TouchableOpacity>
      </View>

      {/* Filter Options */}
      <View style={styles.filterContainer}>
        {filterOptions.map((filter) => (
          <TouchableOpacity
            key={filter}
            style={[
              styles.filterChip,
              selectedFilter === filter && styles.filterChipActive
            ]}
            onPress={() => setSelectedFilter(filter)}
          >
            <Text style={[
              styles.filterChipText,
              selectedFilter === filter && styles.filterChipTextActive
            ]}>
              {filter}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Inquiries List */}
      <FlatList
        data={filteredInquiries}
        renderItem={renderInquiryCard}
        keyExtractor={(item) => item.id.toString()}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.inquiriesList}
        ListEmptyComponent={renderEmptyState}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[colors.primary]}
          />
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.lightGray,
  },
  
  headerContent: {
    flex: 1,
  },
  
  headerTitle: {
    ...globalStyles.textSubheading,
    marginBottom: spacing.xs,
  },
  
  headerSubtitle: {
    ...globalStyles.textCaption,
  },

  addButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Filter Options
  filterContainer: {
    flexDirection: 'row',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.lightGray,
    gap: spacing.sm,
  },
  
  filterChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: 20,
    backgroundColor: colors.lightGray,
  },
  
  filterChipActive: {
    backgroundColor: colors.primary,
  },
  
  filterChipText: {
    ...globalStyles.textCaption,
    fontWeight: '500',
  },
  
  filterChipTextActive: {
    color: colors.white,
  },

  // Inquiry Card
  inquiryCard: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.sm,
    ...globalStyles.card,
  },

  inquiryHeader: {
    marginBottom: spacing.md,
  },

  titleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.xs, // Reduced spacing between title and center name
  },

  inquiryTitle: {
    ...globalStyles.textBody,
    fontWeight: '600',
    flex: 1,
    marginRight: spacing.sm,
  },

  statusBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 12,
  },

  statusText: {
    ...globalStyles.textSmall,
    color: 'white',
    fontWeight: '600',
  },

  // Action buttons row (edit/delete + send)
  actionButtonsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },

  editDeleteButtons: {
    flexDirection: 'row',
    gap: spacing.md, // More space between edit and delete buttons
  },

  editButtonLarge: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm, // Reduced vertical padding
    borderRadius: 10,
    backgroundColor: colors.primaryOpacity,
    minWidth: 50,
    alignItems: 'center',
    justifyContent: 'center',
  },

  deleteButtonLarge: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm, // Reduced vertical padding
    borderRadius: 10,
    backgroundColor: colors.errorOpacity || 'rgba(244, 67, 54, 0.1)',
    minWidth: 50,
    alignItems: 'center',
    justifyContent: 'center',
  },

  categoryName: {
    ...globalStyles.textCaption,
    fontWeight: '500',
    color: colors.primary,
    marginBottom: spacing.xs,
  },

  questionContainer: {
    marginBottom: spacing.md, // Increased space after question
  },

  inquiryQuestion: {
    ...globalStyles.textBody,
    lineHeight: 20,
  },

  readMoreButton: {
    alignSelf: 'flex-start',
    marginTop: spacing.xs,
  },

  readMoreText: {
    ...globalStyles.textCaption,
    color: colors.primary,
    fontWeight: '600',
  },

  // Send button styling (now part of the row)

  sendButtonLarge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.success || '#4CAF50',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm, // Keep same as edit/delete buttons
    borderRadius: 10, // Match border radius with edit/delete buttons
    gap: spacing.xs,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },

  sendButtonText: {
    ...globalStyles.textCaption,
    color: 'white',
    fontWeight: '600',
  },

  responseContainer: {
    backgroundColor: colors.successOpacity || 'rgba(76, 175, 80, 0.1)',
    padding: spacing.sm,
    borderRadius: 8,
    marginBottom: spacing.md,
  },

  responseLabel: {
    ...globalStyles.textCaption,
    fontWeight: '600',
    color: colors.success || '#4CAF50',
    marginBottom: spacing.xs,
  },

  responseText: {
    ...globalStyles.textCaption,
    color: colors.success || '#4CAF50',
    lineHeight: 18,
  },

  inquiryFooter: {
    borderTopWidth: 1,
    borderTopColor: colors.lightGray,
    paddingTop: spacing.sm,
  },

  dateText: {
    ...globalStyles.textSmall,
    color: colors.gray,
    marginBottom: spacing.xs,
  },

  // List
  inquiriesList: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },

  // Empty state
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xxxl,
  },
  
  emptyTitle: {
    ...globalStyles.textSubheading,
    marginTop: spacing.md,
    marginBottom: spacing.sm,
  },
  
  emptySubtitle: {
    ...globalStyles.textBodySecondary,
    textAlign: 'center',
    marginBottom: spacing.lg,
  },

  emptyButton: {
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: 24,
    gap: spacing.xs,
  },

  emptyButtonText: {
    ...globalStyles.textBody,
    color: colors.white,
    fontWeight: '600',
  },
});