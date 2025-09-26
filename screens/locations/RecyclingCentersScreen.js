import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  FlatList,
  Alert,
  Linking,
  RefreshControl
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { getAllRecyclingCenters, deleteRecyclingCenter } from '../../database';

export default function RecyclingCentersScreen({ navigation }) {
  const [userLocation, setUserLocation] = useState(null);
  const [selectedFilter, setSelectedFilter] = useState('All');
  const [sortBy, setSortBy] = useState('name');
  const [recyclingCenters, setRecyclingCenters] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  const filterOptions = ['All', 'Full Service', 'Drop-off Only', 'E-waste Specialist', 'Organic Specialist'];

  useEffect(() => {
    requestLocationPermission();
    loadRecyclingCenters();
    const unsubscribe = navigation.addListener('focus', loadRecyclingCenters);
    return unsubscribe;
  }, [navigation]);

  const loadRecyclingCenters = async () => {
    try {
      const centers = await getAllRecyclingCenters();
      setRecyclingCenters(centers);
    } catch (error) {
      console.error('Error loading recycling centers:', error);
      Alert.alert('Error', 'Failed to load recycling centers');
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadRecyclingCenters();
    setRefreshing(false);
  };

  const requestLocationPermission = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        const location = await Location.getCurrentPositionAsync({});
        setUserLocation(location.coords);
      } else {
        Alert.alert(
          'Location Permission',
          'Enable location access to find nearby recycling centers',
          [{ text: 'OK' }]
        );
      }
    } catch (error) {
      console.error('Location error:', error);
    }
  };

  const handleDeleteCenter = (id, name) => {
    Alert.alert(
      'Delete Center',
      `Are you sure you want to delete "${name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteRecyclingCenter(id);
              loadRecyclingCenters(); // Reload centers
            } catch (error) {
              Alert.alert('Error', 'Failed to delete recycling center');
            }
          }
        }
      ]
    );
  };

  const filteredCenters = selectedFilter === 'All' 
    ? recyclingCenters 
    : recyclingCenters.filter(center => center.type === selectedFilter);

  const sortedCenters = [...filteredCenters].sort((a, b) => {
    if (sortBy === 'name') return a.name.localeCompare(b.name);
    if (sortBy === 'created') return new Date(b.created_at) - new Date(a.created_at);
    return 0;
  });

  const callCenter = (phone) => {
    if (phone && phone.trim()) {
      Linking.openURL(`tel:${phone}`);
    } else {
      Alert.alert('No Phone Number', 'This center does not have a phone number listed.');
    }
  };

  const renderCenterCard = ({ item }) => (
    <View style={styles.centerCard}>
      {/* Header */}
      <View style={styles.centerHeader}>
        <View style={styles.centerTitleRow}>
          <Text style={styles.centerName}>{item.name}</Text>
        </View>
        <View style={styles.centerActions}>
          <TouchableOpacity
            style={styles.editButton}
            onPress={() => navigation.navigate('AddRecyclingCenter', { editCenter: item })}
          >
            <MaterialIcons name="edit" size={20} color="#2196F3" />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.deleteButton}
            onPress={() => handleDeleteCenter(item.id, item.name)}
          >
            <MaterialIcons name="delete" size={20} color="#F44336" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Address */}
      <Text style={styles.centerAddress}>{item.address}</Text>

      {/* Type */}
      {item.type && (
        <View style={styles.centerMeta}>
          <View style={[styles.typeBadge, { backgroundColor: getTypeColor(item.type) }]}>
            <Text style={styles.typeText}>{item.type}</Text>
          </View>
        </View>
      )}

      {/* Hours */}
      {item.hours && (
        <View style={styles.hoursContainer}>
          <MaterialIcons name="schedule" size={16} color="#666" />
          <Text style={styles.hoursText}>{item.hours}</Text>
        </View>
      )}

      {/* Phone */}
      {item.phone && (
        <View style={styles.hoursContainer}>
          <MaterialIcons name="phone" size={16} color="#666" />
          <Text style={styles.hoursText}>{item.phone}</Text>
        </View>
      )}

      {/* Accepted Items */}
      {item.accepted_items && item.accepted_items.length > 0 && (
        <View style={styles.itemsContainer}>
          <Text style={styles.itemsLabel}>Accepts:</Text>
          <View style={styles.itemTags}>
            {item.accepted_items.slice(0, 3).map((itemType, index) => (
              <View key={index} style={styles.itemTag}>
                <Text style={styles.itemTagText}>{itemType}</Text>
              </View>
            ))}
            {item.accepted_items.length > 3 && (
              <Text style={styles.moreItemsText}>+{item.accepted_items.length - 3} more</Text>
            )}
          </View>
        </View>
      )}

      {/* Special Services */}
      {item.special_services && item.special_services.length > 0 && (
        <View style={styles.itemsContainer}>
          <Text style={styles.itemsLabel}>Services:</Text>
          <View style={styles.itemTags}>
            {item.special_services.slice(0, 2).map((service, index) => (
              <View key={index} style={[styles.itemTag, styles.serviceTag]}>
                <Text style={[styles.itemTagText, styles.serviceTagText]}>{service}</Text>
              </View>
            ))}
            {item.special_services.length > 2 && (
              <Text style={styles.moreItemsText}>+{item.special_services.length - 2} more</Text>
            )}
          </View>
        </View>
      )}

      {/* Notes */}
      {item.notes && (
        <Text style={styles.notes}>{item.notes}</Text>
      )}

      {/* Action Buttons */}
      <View style={styles.actionButtons}>
        {item.phone && (
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => callCenter(item.phone)}
          >
            <MaterialIcons name="phone" size={16} color="#4CAF50" />
            <Text style={styles.actionButtonText}>Call</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );

  const getTypeColor = (type) => {
    const colors = {
      'Full Service': '#4CAF50',
      'Drop-off Only': '#2196F3',
      'E-waste Specialist': '#FF9800',
      'Organic Specialist': '#8BC34A'
    };
    return colors[type] || '#666';
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>📍 Recycling Centers</Text>
        <Text style={styles.headerSubtitle}>
          {userLocation ? 'Centers near you' : 'Find recycling facilities'}
        </Text>
        <TouchableOpacity
          style={styles.inquiryButton}
          onPress={() => navigation.navigate('Inquiries')}
        >
          <MaterialIcons name="question-answer" size={20} color="white" />
        </TouchableOpacity>
      </View>

      {/* Filters */}
      <View style={styles.filtersContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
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
        </ScrollView>
      </View>

      {/* Sort Options */}
      <View style={styles.sortContainer}>
        <Text style={styles.sortLabel}>Sort by:</Text>
        <TouchableOpacity
          style={[styles.sortButton, sortBy === 'name' && styles.sortButtonActive]}
          onPress={() => setSortBy('name')}
        >
          <Text style={styles.sortButtonText}>Name</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.sortButton, sortBy === 'created' && styles.sortButtonActive]}
          onPress={() => setSortBy('created')}
        >
          <Text style={styles.sortButtonText}>Newest</Text>
        </TouchableOpacity>
      </View>

      {/* Centers List */}
      {recyclingCenters.length === 0 ? (
        <View style={styles.emptyState}>
          <MaterialIcons name="location-off" size={80} color="#ccc" />
          <Text style={styles.emptyTitle}>No recycling centers yet</Text>
          <Text style={styles.emptySubtitle}>Start adding recycling centers to your database!</Text>
          <TouchableOpacity
            style={styles.emptyButton}
            onPress={() => navigation.navigate('AddRecyclingCenter')}
          >
            <MaterialIcons name="add" size={20} color="white" style={{marginRight: 8}} />
            <Text style={styles.emptyButtonText}>Add Your First Center</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={sortedCenters}
          renderItem={renderCenterCard}
          keyExtractor={(item) => item.id.toString()}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.centersList}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={['#4CAF50']}
            />
          }
        />
      )}

      {/* Floating Action Button */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('AddRecyclingCenter')}
      >
        <MaterialIcons name="add" size={24} color="white" />
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: 'white',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 15,
  },
  inquiryButton: {
    position: 'absolute',
    top: 20,
    right: 20,
    backgroundColor: '#4CAF50',
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  filtersContainer: {
    backgroundColor: 'white',
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  filterChip: {
    backgroundColor: '#F5F5F5',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 10,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  filterChipActive: {
    backgroundColor: '#4CAF50',
    borderColor: '#4CAF50',
  },
  filterChipText: {
    fontSize: 14,
    color: '#666',
  },
  filterChipTextActive: {
    color: 'white',
    fontWeight: '600',
  },
  sortContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  sortLabel: {
    fontSize: 14,
    color: '#666',
    marginRight: 15,
  },
  sortButton: {
    backgroundColor: '#F5F5F5',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  sortButtonActive: {
    backgroundColor: '#4CAF50',
    borderColor: '#4CAF50',
  },
  sortButtonText: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  centersList: {
    padding: 15,
  },
  centerCard: {
    backgroundColor: 'white',
    padding: 20,
    marginBottom: 15,
    borderRadius: 12,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
  },
  centerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  centerTitleRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  centerName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  distanceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  distanceText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 4,
  },
  centerAddress: {
    fontSize: 16,
    color: '#666',
    marginBottom: 12,
  },
  centerMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    fontSize: 16,
    color: '#333',
    marginLeft: 4,
    fontWeight: '600',
  },
  typeBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  typeText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  hoursContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  hoursText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
  },
  itemsContainer: {
    marginBottom: 8,
  },
  itemsLabel: {
    fontSize: 14,
    color: '#333',
    fontWeight: '600',
    marginBottom: 8,
  },
  itemTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  itemTag: {
    backgroundColor: '#E8F5E8',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 6,
    marginBottom: 4,
  },
  itemTagText: {
    fontSize: 12,
    color: '#2E7D32',
  },
  moreItemsText: {
    fontSize: 12,
    color: '#999',
    fontStyle: 'italic',
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 15,
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#F8F8F8',
  },
  actionButtonText: {
    fontSize: 14,
    color: '#4CAF50',
    marginLeft: 6,
    fontWeight: '600',
  },
  fab: {
    position: 'absolute',
    bottom: 30,
    right: 30,
    backgroundColor: '#4CAF50',
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  centerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  editButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: '#E3F2FD',
  },
  deleteButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: '#FFEBEE',
  },
  serviceTag: {
    backgroundColor: '#FFF3E0',
    borderColor: '#FFB74D',
  },
  serviceTagText: {
    color: '#F57C00',
  },
  notes: {
    fontSize: 14,
    color: '#888',
    fontStyle: 'italic',
    marginBottom: 12,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#666',
    marginTop: 16,
  },
  emptySubtitle: {
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 24,
  },
  emptyButton: {
    backgroundColor: '#4CAF50',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 25,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
  },
  emptyButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});