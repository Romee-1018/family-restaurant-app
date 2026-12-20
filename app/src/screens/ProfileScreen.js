import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { api } from '../api/client';
import { useApp } from '../context/AppContext';
import PlaceholderDishVisual from '../components/PlaceholderDishVisual';

const TABS = ['Order History', 'Loyalty Points', 'Favourites'];

export default function ProfileScreen({ orderSuccess, onNavigate, onOpenDish }) {
  const { customerPhone, customerName, loadFavorites } = useApp();
  const [activeTab, setActiveTab] = useState('Order History');
  const [orders, setOrders] = useState([]);
  const [loyalty, setLoyalty] = useState(null);
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchData = useCallback(async () => {
    if (!customerPhone) return;
    setLoading(true);
    setError('');
    try {
      const [histRes, favRes] = await Promise.all([
        api.getOrdersAndLoyalty(customerPhone),
        api.getFavorites(customerPhone)
      ]);
      setOrders(histRes.orders || []);
      setLoyalty(histRes.loyalty || null);
      setFavorites(favRes.items || []);
      loadFavorites(customerPhone);
    } catch (err) {
      setError(err.message || 'Could not load profile data');
    } finally {
      setLoading(false);
    }
  }, [customerPhone, loadFavorites]);

  useEffect(() => {
    fetchData();
  }, [fetchData, orderSuccess]);

  const pointsToNextReward = loyalty ? Math.max(0, 100 - (loyalty.points % 100)) : 100;
  const rewardsEarned = loyalty ? Math.floor(loyalty.points / 100) : 0;

  const renderOrder = ({ item }) => {
    const parsedItems = Array.isArray(item.items) ? item.items : [];
    const statusColor = item.status === 'Completed' ? '#16A34A' : item.status.includes('Reserved') ? '#2563EB' : '#D97706';

    return (
      <View style={styles.orderCard}>
        <View style={styles.orderHeader}>
          <View>
            <Text style={styles.orderId}>Order #{item.id}</Text>
            <Text style={styles.orderDate}>{new Date(item.created_at).toLocaleDateString('en-PK', { day:'numeric', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit' })}</Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: statusColor + '22' }]}>
            <Text style={[styles.statusText, { color: statusColor }]}>{item.status}</Text>
          </View>
        </View>

        <View style={styles.orderMeta}>
          <Text style={styles.orderMetaText}>📋 {item.order_type}</Text>
          {item.table_slot ? <Text style={styles.orderMetaText}>🕐 {item.table_slot}</Text> : null}
          <Text style={styles.orderMetaText}>👥 {item.guests_count} guests</Text>
        </View>

        {parsedItems.map((it, idx) => (
          <Text key={idx} style={styles.orderItem}>
            • {it.quantity}x {it.name} — Rs. {it.price * it.quantity}
          </Text>
        ))}

        <View style={styles.orderFooter}>
          {item.discount > 0 && (
            <Text style={styles.discountLine}>Promo Saved: Rs. {item.discount}</Text>
          )}
          <Text style={styles.orderTotal}>Total Paid: Rs. {item.total}</Text>
          <Text style={styles.pointsEarned}>+{item.points_earned} pts earned</Text>
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#9A3412" />
        <Text style={styles.loadingText}>Loading your profile...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Profile Header */}
      <View style={styles.profileHeader}>
        <View style={styles.avatarCircle}>
          <Text style={styles.avatarText}>{(customerName || 'G')[0].toUpperCase()}</Text>
        </View>
        <View>
          <Text style={styles.profileName}>{customerName || 'Guest'}</Text>
          <Text style={styles.profilePhone}>{customerPhone}</Text>
        </View>
      </View>

      {/* Tab Switcher */}
      <View style={styles.tabRow}>
        {TABS.map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[styles.tab, activeTab === tab && styles.tabActive]}
            onPress={() => setActiveTab(tab)}
          >
            <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
              {tab}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {error ? (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity onPress={fetchData} style={styles.retryBtn}>
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : null}

      {/* ORDER HISTORY */}
      {activeTab === 'Order History' && (
        <FlatList
          data={orders}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderOrder}
          contentContainerStyle={styles.listContent}
          refreshControl={<RefreshControl refreshing={loading} onRefresh={fetchData} tintColor="#9A3412" />}
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <Text style={styles.emptyEmoji}>🍽</Text>
              <Text style={styles.emptyTitle}>No orders yet</Text>
              <Text style={styles.emptySub}>Place your first pre-order from the Order tab!</Text>
              <TouchableOpacity style={styles.goOrderBtn} onPress={() => onNavigate('Order')}>
                <Text style={styles.goOrderText}>Go to Order & Booking</Text>
              </TouchableOpacity>
            </View>
          }
        />
      )}

      {/* LOYALTY */}
      {activeTab === 'Loyalty Points' && (
        <ScrollView
          contentContainerStyle={styles.listContent}
          refreshControl={<RefreshControl refreshing={loading} onRefresh={fetchData} tintColor="#9A3412" />}
        >
          <View style={styles.loyaltyCard}>
            <Text style={styles.loyaltyTitle}>Family Rewards</Text>
            <Text style={styles.loyaltyPoints}>{loyalty?.points || 0}</Text>
            <Text style={styles.loyaltyPtsLabel}>Total Points Earned</Text>
            <Text style={styles.loyaltyVisits}>{loyalty?.visits_count || 0} orders completed</Text>
          </View>

          <View style={styles.progressCard}>
            <View style={styles.progressHeader}>
              <Text style={styles.progressLabel}>Points to next free reward</Text>
              <Text style={styles.progressFraction}>{loyalty?.points % 100 || 0} / 100 pts</Text>
            </View>
            <View style={styles.progressTrack}>
              <View
                style={[
                  styles.progressFill,
                  { width: `${Math.min(100, ((loyalty?.points || 0) % 100))}%` }
                ]}
              />
            </View>
            <Text style={styles.progressNote}>{pointsToNextReward} more points = Free Chai or Dessert</Text>
          </View>

          <View style={styles.rewardCard}>
            <Text style={styles.rewardTitle}>🏆 Rewards Earned: {rewardsEarned}</Text>
            <Text style={styles.rewardDesc}>
              Every 100 points = 1 free item (Chai, Paratha, or small dessert).{'\n'}
              Earn 1 point for every Rs. 50 spent. Pre-orders and repeat visits earn double entry.
            </Text>
          </View>

          <View style={styles.tierCard}>
            <Text style={styles.tierTitle}>Loyalty Tier</Text>
            {[
              { name: 'Explorer', min: 0, max: 199, emoji: '🌱' },
              { name: 'Regular', min: 200, max: 499, emoji: '⭐' },
              { name: 'Family VIP', min: 500, max: 999, emoji: '👑' },
              { name: 'Family Member', min: 1000, max: Infinity, emoji: '💎' }
            ].map((tier) => {
              const pts = loyalty?.points || 0;
              const active = pts >= tier.min && pts <= tier.max;
              return (
                <View key={tier.name} style={[styles.tierRow, active && styles.tierRowActive]}>
                  <Text style={styles.tierEmoji}>{tier.emoji}</Text>
                  <View style={styles.tierInfo}>
                    <Text style={[styles.tierName, active && styles.tierNameActive]}>{tier.name}</Text>
                    <Text style={styles.tierRange}>{tier.min}+ pts</Text>
                  </View>
                  {active && <Text style={styles.tierCurrent}>← Current</Text>}
                </View>
              );
            })}
          </View>
        </ScrollView>
      )}

      {/* FAVOURITES */}
      {activeTab === 'Favourites' && (
        <FlatList
          data={favorites}
          keyExtractor={(item) => String(item.id)}
          numColumns={2}
          contentContainerStyle={styles.listContent}
          refreshControl={<RefreshControl refreshing={loading} onRefresh={fetchData} tintColor="#9A3412" />}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.favCard}
              onPress={() => onOpenDish(item)}
              activeOpacity={0.9}
            >
              <PlaceholderDishVisual imageKey={item.image_key} />
              <Text style={styles.favCat}>{item.category}</Text>
              <Text style={styles.favName} numberOfLines={2}>{item.name}</Text>
              <Text style={styles.favPrice}>Rs. {item.price}</Text>
            </TouchableOpacity>
          )}
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <Text style={styles.emptyEmoji}>♡</Text>
              <Text style={styles.emptyTitle}>No favourites saved</Text>
              <Text style={styles.emptySub}>Tap ♡ on any dish in Menu to save it here!</Text>
              <TouchableOpacity style={styles.goOrderBtn} onPress={() => onNavigate('Menu')}>
                <Text style={styles.goOrderText}>Browse Menu</Text>
              </TouchableOpacity>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAF5F0' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { color: '#78350F', fontSize: 14, marginTop: 10, fontWeight: '500' },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#7C2D12',
    padding: 16,
    gap: 12
  },
  avatarCircle: {
    width: 48, height: 48, borderRadius: 24,
    backgroundColor: '#F59E0B', alignItems: 'center', justifyContent: 'center'
  },
  avatarText: { fontSize: 22, fontWeight: '900', color: '#451A03' },
  profileName: { fontSize: 18, fontWeight: '800', color: '#FFFFFF' },
  profilePhone: { fontSize: 13, color: '#FED7AA', marginTop: 2 },
  tabRow: { flexDirection: 'row', backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: '#E7E5E4' },
  tab: { flex: 1, paddingVertical: 12, alignItems: 'center' },
  tabActive: { borderBottomWidth: 2, borderBottomColor: '#7C2D12' },
  tabText: { fontSize: 11, fontWeight: '600', color: '#78716C' },
  tabTextActive: { color: '#7C2D12', fontWeight: '800' },
  errorBox: { padding: 16, alignItems: 'center' },
  errorText: { color: '#991B1B', marginBottom: 8 },
  retryBtn: { backgroundColor: '#7C2D12', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8 },
  retryText: { color: '#FFFFFF', fontWeight: '700' },
  listContent: { padding: 16, paddingBottom: 32 },
  orderCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#F5EFE6'
  },
  orderHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 },
  orderId: { fontSize: 15, fontWeight: '800', color: '#1C1917' },
  orderDate: { fontSize: 11, color: '#78716C', marginTop: 2 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  statusText: { fontSize: 11, fontWeight: '800' },
  orderMeta: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 8 },
  orderMetaText: { fontSize: 12, color: '#44403C', fontWeight: '600' },
  orderItem: { fontSize: 13, color: '#57534E', marginBottom: 2 },
  orderFooter: { borderTopWidth: 1, borderTopColor: '#F5F5F4', marginTop: 8, paddingTop: 8 },
  discountLine: { fontSize: 12, color: '#16A34A', fontWeight: '600' },
  orderTotal: { fontSize: 15, fontWeight: '800', color: '#7C2D12' },
  pointsEarned: { fontSize: 11, color: '#9A3412', fontWeight: '600', marginTop: 2 },
  emptyBox: { alignItems: 'center', paddingTop: 40 },
  emptyEmoji: { fontSize: 48 },
  emptyTitle: { fontSize: 18, fontWeight: '800', color: '#292524', marginTop: 10 },
  emptySub: { fontSize: 13, color: '#78716C', marginTop: 6, textAlign: 'center' },
  goOrderBtn: { backgroundColor: '#7C2D12', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 10, marginTop: 14 },
  goOrderText: { color: '#FFFFFF', fontWeight: '700', fontSize: 14 },
  loyaltyCard: { backgroundColor: '#7C2D12', borderRadius: 20, padding: 20, alignItems: 'center', marginBottom: 14 },
  loyaltyTitle: { color: '#FDE68A', fontSize: 14, fontWeight: '700' },
  loyaltyPoints: { color: '#FFFFFF', fontSize: 56, fontWeight: '900', marginTop: 6 },
  loyaltyPtsLabel: { color: '#FDBA74', fontSize: 13, fontWeight: '600' },
  loyaltyVisits: { color: '#FED7AA', fontSize: 12, marginTop: 4 },
  progressCard: { backgroundColor: '#FFFFFF', borderRadius: 14, padding: 14, marginBottom: 12, borderWidth: 1, borderColor: '#F5EFE6' },
  progressHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  progressLabel: { fontSize: 13, fontWeight: '700', color: '#292524' },
  progressFraction: { fontSize: 13, fontWeight: '700', color: '#9A3412' },
  progressTrack: { height: 10, backgroundColor: '#F5F5F4', borderRadius: 5, overflow: 'hidden' },
  progressFill: { height: 10, backgroundColor: '#9A3412', borderRadius: 5 },
  progressNote: { fontSize: 11, color: '#78716C', marginTop: 6 },
  rewardCard: { backgroundColor: '#ECFDF5', borderRadius: 14, padding: 14, marginBottom: 12 },
  rewardTitle: { fontSize: 14, fontWeight: '800', color: '#065F46', marginBottom: 6 },
  rewardDesc: { fontSize: 12, color: '#047857', lineHeight: 18 },
  tierCard: { backgroundColor: '#FFFFFF', borderRadius: 14, padding: 14, borderWidth: 1, borderColor: '#F5EFE6' },
  tierTitle: { fontSize: 15, fontWeight: '800', color: '#292524', marginBottom: 10 },
  tierRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, borderRadius: 10, paddingHorizontal: 6, marginBottom: 4 },
  tierRowActive: { backgroundColor: '#FFF7ED' },
  tierEmoji: { fontSize: 22, marginRight: 10 },
  tierInfo: { flex: 1 },
  tierName: { fontSize: 14, fontWeight: '700', color: '#292524' },
  tierNameActive: { color: '#9A3412' },
  tierRange: { fontSize: 11, color: '#78716C' },
  tierCurrent: { fontSize: 11, fontWeight: '800', color: '#9A3412' },
  favCard: {
    flex: 1, backgroundColor: '#FFFFFF', borderRadius: 14, padding: 10,
    margin: 5, borderWidth: 1, borderColor: '#F5EFE6'
  },
  favCat: { fontSize: 10, fontWeight: '700', color: '#9A3412', marginTop: 8 },
  favName: { fontSize: 13, fontWeight: '700', color: '#1C1917', marginTop: 2, minHeight: 34 },
  favPrice: { fontSize: 13, fontWeight: '800', color: '#7C2D12', marginTop: 4 }
});
