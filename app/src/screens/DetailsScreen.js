import React, { useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import PlaceholderDishVisual from '../components/PlaceholderDishVisual';
import { useApp } from '../context/AppContext';

export default function DetailsScreen({ dish, onBack, onGoToOrder }) {
  const { addToCart, favoriteIds, toggleFavorite } = useApp();
  const [qty, setQty] = useState(1);

  if (!dish) return null;
  const isFav = favoriteIds.includes(dish.id);

  const handleAdd = () => {
    addToCart(dish, qty);
    Alert.alert('Added to Order', `${qty}x ${dish.name} added to your order.`, [
      { text: 'Keep Browsing', style: 'cancel' },
      { text: 'Go to Order & Booking', onPress: onGoToOrder }
    ]);
  };

  const handleFavorite = async () => {
    try {
      await toggleFavorite(dish.id);
    } catch (err) {
      Alert.alert('Error', err.message || 'Could not update favourite');
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.topBar}>
        <TouchableOpacity style={styles.backBtn} onPress={onBack}>
          <Text style={styles.backBtnText}>← Back</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.favBtn} onPress={handleFavorite}>
          <Text style={[styles.favText, isFav && styles.favTextActive]}>
            {isFav ? '♥ Saved in Favourites' : '♡ Save Favourite'}
          </Text>
        </TouchableOpacity>
      </View>

      <PlaceholderDishVisual imageKey={dish.image_key} size="hero" />

      <View style={styles.card}>
        <Text style={styles.category}>{dish.category}</Text>
        <Text style={styles.title}>{dish.name}</Text>
        <Text style={styles.price}>Rs. {dish.price}</Text>

        <View style={styles.infoGrid}>
          <View style={styles.infoBox}>
            <Text style={styles.infoLabel}>Prep Time</Text>
            <Text style={styles.infoVal}>~{dish.prep_time_mins} mins</Text>
          </View>
          <View style={styles.infoBox}>
            <Text style={styles.infoLabel}>Spice Level</Text>
            <Text style={styles.infoVal}>{dish.spice_level}</Text>
          </View>
          <View style={styles.infoBox}>
            <Text style={styles.infoLabel}>Availability</Text>
            <Text style={styles.infoVal}>Freshly Prepared</Text>
          </View>
        </View>

        <Text style={styles.sectionLabel}>Dish Description</Text>
        <Text style={styles.desc}>{dish.description}</Text>

        <View style={styles.tipBox}>
          <Text style={styles.tipTitle}>Pre-Order Tip</Text>
          <Text style={styles.tipText}>
            Order ahead for Dine-In or Takeaway so kitchen prep starts before you reach the restaurant.
          </Text>
        </View>

        <View style={styles.qtyRow}>
          <Text style={styles.qtyLabel}>Quantity</Text>
          <View style={styles.stepper}>
            <TouchableOpacity
              style={styles.stepBtn}
              onPress={() => setQty((q) => Math.max(1, q - 1))}
            >
              <Text style={styles.stepBtnText}>−</Text>
            </TouchableOpacity>
            <Text style={styles.qtyVal}>{qty}</Text>
            <TouchableOpacity
              style={styles.stepBtn}
              onPress={() => setQty((q) => Math.min(20, q + 1))}
            >
              <Text style={styles.stepBtnText}>+</Text>
            </TouchableOpacity>
          </View>
        </View>

        <TouchableOpacity style={styles.primaryBtn} onPress={handleAdd}>
          <Text style={styles.primaryBtnText}>
            Add to Order · Rs. {dish.price * qty}
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAF5F0' },
  content: { padding: 16, paddingBottom: 36 },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12
  },
  backBtn: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E7E5E4'
  },
  backBtnText: { color: '#292524', fontWeight: '700', fontSize: 13 },
  favBtn: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E7E5E4'
  },
  favText: { color: '#57534E', fontWeight: '600', fontSize: 12 },
  favTextActive: { color: '#DC2626', fontWeight: '700' },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 18,
    marginTop: 14,
    borderWidth: 1,
    borderColor: '#F5EFE6'
  },
  category: { fontSize: 12, fontWeight: '700', color: '#9A3412', textTransform: 'uppercase' },
  title: { fontSize: 22, fontWeight: '800', color: '#1C1917', marginTop: 4 },
  price: { fontSize: 20, fontWeight: '800', color: '#7C2D12', marginTop: 6 },
  infoGrid: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 14,
    marginBottom: 16
  },
  infoBox: {
    flex: 1,
    backgroundColor: '#FFF7ED',
    padding: 10,
    borderRadius: 12
  },
  infoLabel: { fontSize: 11, color: '#78716C', fontWeight: '600' },
  infoVal: { fontSize: 13, color: '#431407', fontWeight: '700', marginTop: 2 },
  sectionLabel: { fontSize: 14, fontWeight: '700', color: '#292524', marginBottom: 4 },
  desc: { fontSize: 14, color: '#57534E', lineHeight: 21 },
  tipBox: {
    backgroundColor: '#ECFDF5',
    borderRadius: 12,
    padding: 12,
    marginTop: 14
  },
  tipTitle: { fontSize: 12, fontWeight: '800', color: '#065F46' },
  tipText: { fontSize: 12, color: '#047857', marginTop: 2, lineHeight: 17 },
  qtyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 18,
    marginBottom: 14
  },
  qtyLabel: { fontSize: 15, fontWeight: '700', color: '#1C1917' },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  stepBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#F5F5F4',
    alignItems: 'center',
    justifyContent: 'center'
  },
  stepBtnText: { fontSize: 18, fontWeight: '800', color: '#1C1917' },
  qtyVal: { fontSize: 16, fontWeight: '800', color: '#1C1917', minWidth: 20, textAlign: 'center' },
  primaryBtn: {
    backgroundColor: '#7C2D12',
    paddingVertical: 15,
    borderRadius: 14,
    alignItems: 'center'
  },
  primaryBtnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' }
});
