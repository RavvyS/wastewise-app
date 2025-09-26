// screens/locations/AnswerInquiriesScreen.js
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
import { getSentInquiries, respondToInquiry } from '../../database';
import { colors, globalStyles, spacing } from '../../styles/globalStyles';

export default function AnswerInquiriesScreen({ navigation }) {
  const [inquiries, setInquiries] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState('All');
  const [expandedCards, setExpandedCards] = useState(new Set());
  const [truncatedCards, setTruncatedCards] = useState(new Set());

  const filterOptions = ['All', 'Pending', 'Answered'];

  useEffect(() => {
    loadSentInquiries();
    const unsubscribe = navigation.addListener('focus', loadSentInquiries);
    return unsubscribe;
  }, [navigation]);

  const loadSentInquiries = async () => {
    try {
      const inquiriesData = await getSentInquiries();
      setInquiries(inquiriesData);
    } catch (error) {
      console.error('Error loading sent inquiries:', error);
      Alert.alert('Error', 'Failed to load inquiries');
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadSentInquiries();
    setRefreshing(false);
  };

  const handleAnswerInquiry = (inquiry) => {
    navigation.navigate('ComposeAnswer', { inquiry: inquiry });
  };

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

  const filteredInquiries = inquiries.filter(inquiry => {
    if (selectedFilter === 'All') return true;
    if (selectedFilter === 'Pending') return inquiry.status === 'sent';
    if (selectedFilter === 'Answered') return inquiry.status === 'answered';
    return true;
  });

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusInfo = (status) => {
    const statusConfig = {
      'sent': { color: colors.warning || '#FF9800', text: 'PENDING' },
      'answered': { color: colors.success || '#4CAF50', text: 'ANSWERED' }
    };
    return statusConfig[status] || { color: '#9E9E9E', text: status.toUpperCase() };
  };

  const renderInquiryCard = ({ item }) => {
    const statusInfo = getStatusInfo(item.status);
    
    return (
      <View style={[styles.inquiryCard, item.status === 'sent' && { borderLeftColor: colors.warning || '#FF9800' }]}>
        <View style={styles.inquiryHeader}>
          <View style={styles.titleContainer}>
            <Text style={styles.inquiryTitle}>{item.title}</Text>
            <View style={[styles.statusBadge, { backgroundColor: statusInfo.color }]}>
              <Text style={styles.statusText}>{statusInfo.text}</Text>
            </View>
          </View>
        
        <View style={styles.metaInfo}>
          <Text style={styles.sentDate}>
            Sent: {formatDate(item.sent_at)}
          </Text>
          {item.category && (
            <Text style={styles.categoryName}>Category: {getCategoryLabel(item.category)}</Text>
          )}
        </View>
      </View>
      
      <View style={styles.questionContainer}>
        <Text style={styles.sectionLabel}>Question:</Text>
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
      
      {/* Response Section for Answered Inquiries */}
      {item.response && (
        <View style={styles.responseSection}>
          <Text style={styles.responseSectionLabel}>Your Response:</Text>
          <View style={styles.responseContainer}>
            <Text style={styles.responseText}>{item.response}</Text>
          </View>
          <Text style={styles.responseDate}>
            Answered: {formatDate(item.responded_at)}
          </Text>
        </View>
      )}

      {/* Answer Button - Only for pending inquiries */}
      {item.status === 'sent' && (
        <View style={styles.answerButtonContainer}>
          <TouchableOpacity
            style={styles.answerButton}
            onPress={() => handleAnswerInquiry(item)}
          >
            <MaterialIcons name="reply" size={20} color="white" />
            <Text style={styles.answerButtonText}>Answer Inquiry</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <MaterialIcons name="mark-email-read" size={64} color={colors.lightGray} />
      <Text style={styles.emptyTitle}>No inquiries found</Text>
      <Text style={styles.emptySubtitle}>
        No inquiries have been sent yet
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>🎯 Answer Inquiries</Text>
          <Text style={styles.headerSubtitle}>
            {inquiries.filter(i => i.status === 'sent').length} pending, {inquiries.filter(i => i.status === 'answered').length} answered
          </Text>
        </View>
        <View style={styles.headerBadge}>
          <Text style={styles.headerBadgeText}>{inquiries.filter(i => i.status === 'sent').length}</Text>
        </View>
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
            {/* Show count badges for each filter */}
            {filter !== 'All' && (
              <View style={styles.filterBadge}>
                <Text style={styles.filterBadgeText}>
                  {filter === 'Pending' 
                    ? inquiries.filter(i => i.status === 'sent').length 
                    : inquiries.filter(i => i.status === 'answered').length
                  }
                </Text>
              </View>
            )}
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

  headerBadge: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 12,
    minWidth: 24,
    alignItems: 'center',
  },

  headerBadgeText: {
    ...globalStyles.textSmall,
    color: colors.white,
    fontWeight: '600',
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
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: 20,
    backgroundColor: colors.lightGray,
    gap: spacing.xs,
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

  filterBadge: {
    backgroundColor: colors.white + '40',
    paddingHorizontal: spacing.xs,
    paddingVertical: 2,
    borderRadius: 10,
    minWidth: 20,
    alignItems: 'center',
  },

  filterBadgeText: {
    ...globalStyles.textSmall,
    fontWeight: '600',
    fontSize: 11,
  },

  // Inquiry Card
  inquiryCard: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.sm,
    ...globalStyles.card,
    borderLeftWidth: 4,
    borderLeftColor: colors.success || '#4CAF50',
  },

  inquiryHeader: {
    marginBottom: spacing.md,
  },

  titleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.xs,
  },

  inquiryTitle: {
    ...globalStyles.textBody,
    fontWeight: '600',
    flex: 1,
    marginRight: spacing.sm,
  },

  statusBadge: {
    backgroundColor: colors.warning || '#FF9800',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 12,
  },

  statusText: {
    ...globalStyles.textSmall,
    color: 'white',
    fontWeight: '600',
  },

  metaInfo: {
    gap: spacing.xs,
  },

  sentDate: {
    ...globalStyles.textSmall,
    color: colors.gray,
    fontWeight: '500',
  },

  categoryName: {
    ...globalStyles.textCaption,
    fontWeight: '500',
    color: colors.primary,
  },

  sectionLabel: {
    ...globalStyles.textCaption,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.xs,
  },

  questionContainer: {
    marginBottom: spacing.md,
    backgroundColor: colors.lightGray + '20',
    padding: spacing.sm,
    borderRadius: 8,
  },

  inquiryQuestion: {
    ...globalStyles.textBody,
    lineHeight: 20,
    color: colors.text,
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

  // Answer button
  answerButtonContainer: {
    alignItems: 'flex-end',
  },

  answerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.success || '#4CAF50',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 8,
    gap: spacing.xs,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },

  answerButtonText: {
    ...globalStyles.textCaption,
    color: 'white',
    fontWeight: '600',
  },

  // Response section for answered inquiries
  responseSection: {
    marginBottom: spacing.md,
    backgroundColor: colors.successOpacity || 'rgba(76, 175, 80, 0.1)',
    padding: spacing.sm,
    borderRadius: 8,
  },

  responseSectionLabel: {
    ...globalStyles.textCaption,
    fontWeight: '600',
    color: colors.success || '#4CAF50',
    marginBottom: spacing.xs,
  },

  responseContainer: {
    backgroundColor: colors.surface,
    padding: spacing.sm,
    borderRadius: 6,
    marginBottom: spacing.xs,
  },

  responseText: {
    ...globalStyles.textBody,
    lineHeight: 18,
    color: colors.text,
  },

  responseDate: {
    ...globalStyles.textSmall,
    color: colors.success || '#4CAF50',
    fontWeight: '500',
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
    paddingHorizontal: spacing.md,
  },
});
