import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { api } from '../api/client';
import { useApp } from '../context/AppContext';
import PlaceholderDishVisual from '../components/PlaceholderDishVisual';

export default function MenuScreen({ selectedCategory, onChangeCategory, onOpenDish }) {
  const { homeData, addToCart, favoriteIds, toggleFavorite } = useApp();
  const [search, setSearch] = useState('');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const categories = ['All', ...(homeData.categories || [])];

  const fetchMenu = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.getMenu(selectedCategory, search);
      setItems(res.items || []);
    } catch (err) {
      setError(err.message || 'Failed to load menu');
    } finally {
      setLoading(false);
    }
  }, [selectedCategory, search]);

  useEffect(() => {
    const timer = setTimeout(fetchMenu, 180);
    return () => clearTimeout(timer);
  }, [fetchMenu]);

  const handleToggleFav = async (id) => {
    try {
      await toggleFavorite(id);
    } catch (err) {
      Alert.alert('Error', err.message || 'Could not update favourite');
    }
  };

  const renderItem = ({ item }) => {
    const isFav = favoriteIds.includes(item.id);
    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() => onOpenDish(item)}
        activeOpacity={0.9}
      >
        <View style={styles.visualCol}>
          <PlaceholderDishVisual imageKey={item.image_key} />
        </View>
        <View style={styles.infoCol}>
          <View style={styles.topRow}>
            <Text style={styles.catLabel}>{item.category}</Text>
            <TouchableOpacity onPress={() => handleToggleFav(item.id)} hitSlop={8}>
              <Text style={[styles.heart, isFav && styles.heartActive]}>{isFav ? '♥' : '♡'}</Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.title}>{item.name}</Text>
          <Text style={styles.desc} numberOfLines={2}>
            {item.description}
          </Text>
          <View style={styles.metaRow}>
            <Text style={styles.metaBadge}>⏱ {item.prep_time_mins} mins</Text>
            <Text style={styles.metaBadge}>🌶 {item.spice_level}</Text>
          </View>
          <View style={styles.bottomRow}>
            <Text style={styles.price}>Rs. {item.price}</Text>
            <TouchableOpacity
              style={styles.addBtn}
              onPress={() => addToCart(item, 1)}
            >
              <Text style={styles.addBtnText}>+ Add to Order</Text>
            </TouchableOpacity>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.headerBox}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search karahi, kabab, paratha, chai..."
          placeholderTextColor="#A8A29E"
          value={search}
          onChangeText={setSearch}
        />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipRow}>
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <TouchableOpacity
                key={cat}
                style={[styles.chip, active && styles.chipActive]}
                onPress={() => onChangeCategory(cat)}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>{cat}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#9A3412" />
        </View>
      ) : error ? (
        <View style={styles.center}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={fetchMenu}>
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <Text style={styles.emptyText}>No dishes matched your search.</Text>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAF5F0' },
  headerBox: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#E7E5E4'
  },
  searchInput: {
    backgroundColor: '#F5F5F4',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
    color: '#1C1917',
    marginBottom: 10
  },
  chipRow: { flexDirection: 'row' },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: '#F5F5F4',
    marginRight: 8
  },
  chipActive: { backgroundColor: '#7C2D12' },
  chipText: { fontSize: 12, fontWeight: '600', color: '#44403C' },
  chipTextActive: { color: '#FFFFFF' },
  listContent: { padding: 16, paddingBottom: 30 },
  card: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#F5EFE6'
  },
  visualCol: { width: 106, marginRight: 12, justifyContent: 'center' },
  infoCol: { flex: 1 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  catLabel: { fontSize: 11, fontWeight: '700', color: '#9A3412' },
  heart: { fontSize: 18, color: '#A8A29E' },
  heartActive: { color: '#DC2626' },
  title: { fontSize: 15, fontWeight: '800', color: '#1C1917', marginTop: 2 },
  desc: { fontSize: 12, color: '#57534E', marginTop: 3, lineHeight: 16 },
  metaRow: { flexDirection: 'row', gap: 10, marginTop: 6 },
  metaBadge: { fontSize: 11, color: '#78716C', fontWeight: '600' },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10
  },
  price: { fontSize: 16, fontWeight: '800', color: '#7C2D12' },
  addBtn: {
    backgroundColor: '#7C2D12',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 9
  },
  addBtnText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  errorText: { color: '#991B1B', fontWeight: '600', marginBottom: 10 },
  retryBtn: { backgroundColor: '#7C2D12', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8 },
  retryText: { color: '#FFFFFF', fontWeight: '700' },
  emptyText: { textAlign: 'center', color: '#78716C', marginTop: 40, fontSize: 14 }
});
