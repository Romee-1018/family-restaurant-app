import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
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

const ORDER_TYPES = ['Dine-In Pre-Order', 'Takeaway', 'Delivery'];

export default function OrderScreen({ onOrderSuccess }) {
  const {
    cart,
    cartSubtotal,
    cartCount,
    updateCartQuantity,
    clearCart,
    promoCode,
    setPromoCode,
    customerName,
    setCustomerName,
    customerPhone,
    setCustomerPhone,
    homeData
  } = useApp();
  const timeSlots = homeData.timeSlots || [];
  const offers = homeData.offers || [];

  const [orderType, setOrderType] = useState('Dine-In Pre-Order');
  const [tableSlot, setTableSlot] = useState('');
  const [guests, setGuests] = useState('2');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  // Same rule as the server: offers come from the database
  const matchedOffer = offers.find(
    (o) => o.code.toUpperCase() === promoCode.trim().toUpperCase()
  );
  const discount =
    matchedOffer && cartSubtotal >= matchedOffer.min_order
      ? Math.round((cartSubtotal * matchedOffer.discount_percent) / 100)
      : 0;
  const total = Math.max(0, cartSubtotal - discount);
  const estimatedPoints = Math.max(5, Math.floor(total / 50));

  const submitOrder = async () => {
    if (!customerName.trim() || !customerPhone.trim()) {
      Alert.alert('Missing Info', 'Please enter your name and phone number.');
      return;
    }
    if (cart.length === 0) {
      Alert.alert('Empty Order', 'Add at least one dish from the Menu tab.');
      return;
    }
    if (orderType === 'Dine-In Pre-Order' && !tableSlot) {
      Alert.alert('Select Time Slot', 'Please pick an arrival time for your dine-in booking.');
      return;
    }

    setLoading(true);
    try {
      const res = await api.createOrder({
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        orderType,
        tableSlot: tableSlot || null,
        guestsCount: parseInt(guests) || 1,
        items: cart.map((c) => ({ id: c.id, quantity: c.quantity })),
        promoCode: promoCode.trim() || null,
        notes: notes.trim() || null
      });

      clearCart();
      setNotes('');
      setTableSlot('');
      onOrderSuccess(res);
    } catch (err) {
      Alert.alert('Order Failed', err.message || 'Could not place order. Check server connection.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        {/* Customer Info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Your Details</Text>
          <TextInput
            style={styles.input}
            placeholder="Your name"
            placeholderTextColor="#A8A29E"
            value={customerName}
            onChangeText={setCustomerName}
          />
          <TextInput
            style={styles.input}
            placeholder="Phone e.g. 03001234567"
            placeholderTextColor="#A8A29E"
            value={customerPhone}
            onChangeText={setCustomerPhone}
            keyboardType="phone-pad"
          />
        </View>

        {/* Order Type */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Order Type</Text>
          <View style={styles.typeRow}>
            {ORDER_TYPES.map((t) => (
              <TouchableOpacity
                key={t}
                style={[styles.typeChip, orderType === t && styles.typeChipActive]}
                onPress={() => setOrderType(t)}
              >
                <Text style={[styles.typeChipText, orderType === t && styles.typeChipTextActive]}>
                  {t}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Time Slot (Dine-In only) */}
        {orderType === 'Dine-In Pre-Order' && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Arrival / Table Time Slot</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {timeSlots.map((slot) => (
                <TouchableOpacity
                  key={slot}
                  style={[styles.slotChip, tableSlot === slot && styles.slotChipActive]}
                  onPress={() => setTableSlot(slot)}
                >
                  <Text style={[styles.slotText, tableSlot === slot && styles.slotTextActive]}>
                    {slot}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            {tableSlot ? (
              <Text style={styles.slotConfirmed}>✓ Table reserved for {tableSlot}</Text>
            ) : null}
            <View style={styles.guestsRow}>
              <Text style={styles.guestsLabel}>Guests:</Text>
              {['1','2','3','4','5','6'].map((n) => (
                <TouchableOpacity
                  key={n}
                  style={[styles.guestChip, guests === n && styles.guestChipActive]}
                  onPress={() => setGuests(n)}
                >
                  <Text style={[styles.guestText, guests === n && styles.guestTextActive]}>{n}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {/* Cart */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Your Order ({cartCount} items)</Text>
          {cart.length === 0 ? (
            <Text style={styles.emptyCart}>No items added yet. Browse the Menu tab!</Text>
          ) : (
            cart.map((item) => (
              <View key={item.id} style={styles.cartRow}>
                <View style={styles.cartVisual}>
                  <PlaceholderDishVisual imageKey={item.image_key} size="card" />
                </View>
                <View style={styles.cartInfo}>
                  <Text style={styles.cartName} numberOfLines={2}>{item.name}</Text>
                  <Text style={styles.cartPrice}>Rs. {item.price} each</Text>
                </View>
                <View style={styles.cartStepper}>
                  <TouchableOpacity style={styles.stepBtn} onPress={() => updateCartQuantity(item.id, -1)}>
                    <Text style={styles.stepBtnText}>−</Text>
                  </TouchableOpacity>
                  <Text style={styles.stepQty}>{item.quantity}</Text>
                  <TouchableOpacity style={styles.stepBtn} onPress={() => updateCartQuantity(item.id, 1)}>
                    <Text style={styles.stepBtnText}>+</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))
          )}
        </View>

        {/* Promo Code */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Promo Code</Text>
          <TextInput
            style={styles.input}
            placeholder={offers.length ? `e.g. ${offers.map((o) => o.code).join(' or ')}` : 'Promo code'}
            placeholderTextColor="#A8A29E"
            value={promoCode}
            onChangeText={setPromoCode}
            autoCapitalize="characters"
          />
          {discount > 0 && (
            <Text style={styles.discountApplied}>✓ Discount of Rs. {discount} applied!</Text>
          )}
        </View>

        {/* Notes */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Special Request (optional)</Text>
          <TextInput
            style={[styles.input, styles.notesInput]}
            placeholder="e.g. Corner family table, extra naan, less spicy..."
            placeholderTextColor="#A8A29E"
            value={notes}
            onChangeText={setNotes}
            multiline
            numberOfLines={3}
          />
        </View>

        {/* Summary */}
        <View style={styles.summaryCard}>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Subtotal</Text>
            <Text style={styles.summaryVal}>Rs. {cartSubtotal}</Text>
          </View>
          {discount > 0 && (
            <View style={styles.summaryRow}>
              <Text style={[styles.summaryLabel, { color: '#16A34A' }]}>Promo Discount</Text>
              <Text style={[styles.summaryVal, { color: '#16A34A' }]}>− Rs. {discount}</Text>
            </View>
          )}
          <View style={[styles.summaryRow, styles.totalRow]}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalVal}>Rs. {total}</Text>
          </View>
          <Text style={styles.pointsNote}>You earn +{estimatedPoints} loyalty points on this order</Text>
        </View>

        <TouchableOpacity
          style={[styles.placeBtn, (loading || cart.length === 0) && styles.placeBtnDisabled]}
          onPress={submitOrder}
          disabled={loading || cart.length === 0}
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.placeBtnText}>
              {orderType === 'Dine-In Pre-Order' ? '🍽 Confirm Pre-Order & Table' : '✓ Place Order'}
            </Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAF5F0' },
  content: { padding: 16, paddingBottom: 40 },
  section: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#F5EFE6'
  },
  sectionTitle: { fontSize: 15, fontWeight: '800', color: '#292524', marginBottom: 10 },
  input: {
    backgroundColor: '#F5F5F4',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14,
    color: '#1C1917',
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E7E5E4'
  },
  notesInput: { height: 80, textAlignVertical: 'top' },
  typeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  typeChip: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 10,
    backgroundColor: '#F5F5F4',
    borderWidth: 1,
    borderColor: '#E7E5E4'
  },
  typeChipActive: { backgroundColor: '#7C2D12', borderColor: '#7C2D12' },
  typeChipText: { fontSize: 13, fontWeight: '600', color: '#44403C' },
  typeChipTextActive: { color: '#FFFFFF' },
  slotChip: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 10,
    backgroundColor: '#F5F5F4',
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#E7E5E4'
  },
  slotChipActive: { backgroundColor: '#7C2D12', borderColor: '#7C2D12' },
  slotText: { fontSize: 13, fontWeight: '600', color: '#44403C' },
  slotTextActive: { color: '#FFFFFF' },
  slotConfirmed: { color: '#16A34A', fontSize: 12, fontWeight: '700', marginTop: 8 },
  guestsRow: { flexDirection: 'row', alignItems: 'center', marginTop: 12, gap: 8 },
  guestsLabel: { fontSize: 13, fontWeight: '700', color: '#44403C', marginRight: 4 },
  guestChip: {
    width: 36, height: 36, borderRadius: 10,
    backgroundColor: '#F5F5F4', alignItems: 'center',
    justifyContent: 'center', borderWidth: 1, borderColor: '#E7E5E4'
  },
  guestChipActive: { backgroundColor: '#7C2D12', borderColor: '#7C2D12' },
  guestText: { fontSize: 14, fontWeight: '700', color: '#44403C' },
  guestTextActive: { color: '#FFFFFF' },
  emptyCart: { color: '#78716C', fontSize: 13, textAlign: 'center', paddingVertical: 10 },
  cartRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  cartVisual: { width: 60, marginRight: 10 },
  cartInfo: { flex: 1 },
  cartName: { fontSize: 13, fontWeight: '700', color: '#1C1917' },
  cartPrice: { fontSize: 12, color: '#78716C', marginTop: 2 },
  cartStepper: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  stepBtn: {
    width: 30, height: 30, borderRadius: 8,
    backgroundColor: '#F5F5F4', alignItems: 'center', justifyContent: 'center'
  },
  stepBtnText: { fontSize: 16, fontWeight: '800', color: '#1C1917' },
  stepQty: { fontSize: 15, fontWeight: '800', color: '#1C1917', minWidth: 20, textAlign: 'center' },
  discountApplied: { color: '#16A34A', fontSize: 12, fontWeight: '700' },
  summaryCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#F5EFE6'
  },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  summaryLabel: { fontSize: 14, color: '#57534E', fontWeight: '600' },
  summaryVal: { fontSize: 14, color: '#1C1917', fontWeight: '700' },
  totalRow: { borderTopWidth: 1, borderTopColor: '#F5EFE6', paddingTop: 10, marginTop: 4 },
  totalLabel: { fontSize: 16, fontWeight: '800', color: '#1C1917' },
  totalVal: { fontSize: 18, fontWeight: '900', color: '#7C2D12' },
  pointsNote: { fontSize: 11, color: '#9A3412', fontWeight: '600', marginTop: 4 },
  placeBtn: {
    backgroundColor: '#7C2D12',
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center'
  },
  placeBtnDisabled: { backgroundColor: '#D6D3D1' },
  placeBtnText: { color: '#FFFFFF', fontSize: 16, fontWeight: '800' }
});
