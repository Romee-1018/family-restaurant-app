import React from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { useApp } from '../context/AppContext';
import PlaceholderDishVisual from '../components/PlaceholderDishVisual';

export default function HomeScreen({ onNavigate, onOpenDish, onSelectCategory }) {
  const { homeData, loadingHome, serverError, loadHome, setPromoCode, addToCart } = useApp();
  const { restaurant, featured, offers, categories } = homeData;

  const applyOfferAndOrder = (code) => {
    setPromoCode(code);
    onNavigate('Order');
  };

  if (loadingHome && !restaurant) {
    return (
      <View style={styles.centerBox}>
        <ActivityIndicator size="large" color="#9A3412" />
        <Text style={styles.loadingText}>Connecting to restaurant server...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={loadingHome} onRefresh={loadHome} tintColor="#9A3412" />}
    >
      {serverError ? (
        <View style={styles.errorBanner}>
          <Text style={styles.errorTitle}>Server Offline or Unreachable</Text>
          <Text style={styles.errorSub}>{serverError}</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={() => onNavigate('Contact')}>
            <Text style={styles.retryBtnText}>Configure Server URL in Contact</Text>
          </TouchableOpacity>
        </View>
      ) : null}

      {/* Hero Card */}
      <View style={styles.heroCard}>
        <View style={styles.heroTopRow}>
          <View style={styles.demoTag}>
            <Text style={styles.demoTagText}>DEMO APP · PRE-ORDER READY</Text>
          </View>
          {restaurant ? (
            <View style={styles.ratingPill}>
              <Text style={styles.ratingText}>★ {restaurant.rating} ({restaurant.review_count})</Text>
            </View>
          ) : null}
        </View>

        <Text style={styles.heroTitle}>{restaurant?.name || 'Loading...'}</Text>
        <Text style={styles.heroSub}>
          {restaurant?.tagline || ''}
        </Text>

        <View style={styles.waitCallout}>
          <Text style={styles.waitTitle}>No More 40-Minute Waiting</Text>
          <Text style={styles.waitDesc}>
            {restaurant?.estimated_wait_note || ''}
          </Text>
        </View>

        <View style={styles.heroActions}>
          <TouchableOpacity style={styles.primaryBtn} onPress={() => onNavigate('Menu')}>
            <Text style={styles.primaryBtnText}>Explore Live Menu</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.secondaryBtn} onPress={() => onNavigate('Order')}>
            <Text style={styles.secondaryBtnText}>Book Table</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Active Offers */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Special Offers (From Server)</Text>
        <Text style={styles.sectionHint}>Tap to apply code</Text>
      </View>
      {offers.map((offer) => (
        <TouchableOpacity
          key={offer.id}
          style={styles.offerCard}
          onPress={() => applyOfferAndOrder(offer.code)}
          activeOpacity={0.85}
        >
          <View style={styles.offerBadge}>
            <Text style={styles.offerBadgeText}>{offer.discount_percent}% OFF</Text>
          </View>
          <View style={styles.offerBody}>
            <Text style={styles.offerTitle}>{offer.title}</Text>
            <Text style={styles.offerSub}>{offer.subtitle}</Text>
            <Text style={styles.offerMeta}>
              Code: <Text style={styles.offerCode}>{offer.code}</Text> · Min Rs. {offer.min_order}
            </Text>
          </View>
        </TouchableOpacity>
      ))}

      {/* Quick Categories */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Browse Categories</Text>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catScroll}>
        {categories.map((cat) => (
          <TouchableOpacity
            key={cat}
            style={styles.catChip}
            onPress={() => onSelectCategory(cat)}
          >
            <Text style={styles.catChipText}>{cat}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Popular Specials */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Popular Family Favorites</Text>
        <TouchableOpacity onPress={() => onNavigate('Menu')}>
          <Text style={styles.seeAll}>See All →</Text>
        </TouchableOpacity>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.featuredRow}>
        {featured.map((item) => (
          <TouchableOpacity
            key={item.id}
            style={styles.featuredCard}
            onPress={() => onOpenDish(item)}
            activeOpacity={0.9}
          >
            <PlaceholderDishVisual imageKey={item.image_key} />
            <Text style={styles.dishCategory}>{item.category}</Text>
            <Text style={styles.dishName} numberOfLines={2}>
              {item.name}
            </Text>
            <View style={styles.dishFooter}>
              <Text style={styles.dishPrice}>Rs. {item.price}</Text>
              <TouchableOpacity
                style={styles.quickAddBtn}
                onPress={() => addToCart(item, 1)}
              >
                <Text style={styles.quickAddText}>+ Add</Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAF5F0' },
  content: { padding: 16, paddingBottom: 32 },
  centerBox: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#FAF5F0', padding: 24 },
  loadingText: { marginTop: 12, color: '#78350F', fontSize: 14, fontWeight: '500' },
  errorBanner: {
    backgroundColor: '#FEE2E2',
    borderColor: '#EF4444',
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
    marginBottom: 14
  },
  errorTitle: { color: '#991B1B', fontWeight: '700', fontSize: 14 },
  errorSub: { color: '#7F1D1D', fontSize: 12, marginTop: 4 },
  retryBtn: {
    marginTop: 8,
    backgroundColor: '#991B1B',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    alignSelf: 'flex-start'
  },
  retryBtnText: { color: '#FFFFFF', fontSize: 12, fontWeight: '600' },
  heroCard: {
    backgroundColor: '#7C2D12',
    borderRadius: 20,
    padding: 18,
    marginBottom: 18
  },
  heroTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10
  },
  demoTag: {
    backgroundColor: 'rgba(255,255,255,0.16)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20
  },
  demoTagText: { color: '#FDE68A', fontSize: 10, fontWeight: '700', letterSpacing: 0.5 },
  ratingPill: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20
  },
  ratingText: { color: '#92400E', fontSize: 12, fontWeight: '700' },
  heroTitle: { color: '#FFFFFF', fontSize: 22, fontWeight: '800', marginBottom: 6 },
  heroSub: { color: '#FED7AA', fontSize: 13, lineHeight: 19, marginBottom: 12 },
  waitCallout: {
    backgroundColor: 'rgba(0,0,0,0.22)',
    borderRadius: 12,
    padding: 12,
    marginBottom: 14
  },
  waitTitle: { color: '#FDE68A', fontSize: 13, fontWeight: '700', marginBottom: 3 },
  waitDesc: { color: '#FFF7ED', fontSize: 12, lineHeight: 17 },
  heroActions: { flexDirection: 'row', gap: 10 },
  primaryBtn: {
    flex: 1,
    backgroundColor: '#F59E0B',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center'
  },
  primaryBtnText: { color: '#451A03', fontWeight: '800', fontSize: 14 },
  secondaryBtn: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderWidth: 1,
    borderColor: '#FDBA74',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center'
  },
  secondaryBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 14 },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
    marginBottom: 10
  },
  sectionTitle: { fontSize: 17, fontWeight: '800', color: '#292524' },
  sectionHint: { fontSize: 12, color: '#9A3412', fontWeight: '600' },
  seeAll: { fontSize: 13, color: '#9A3412', fontWeight: '700' },
  offerCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#FED7AA',
    alignItems: 'center'
  },
  offerBadge: {
    backgroundColor: '#9A3412',
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 10,
    marginRight: 12
  },
  offerBadgeText: { color: '#FFFFFF', fontWeight: '800', fontSize: 12 },
  offerBody: { flex: 1 },
  offerTitle: { fontSize: 14, fontWeight: '700', color: '#1C1917' },
  offerSub: { fontSize: 12, color: '#57534E', marginTop: 2 },
  offerMeta: { fontSize: 11, color: '#78716C', marginTop: 4 },
  offerCode: { fontWeight: '800', color: '#9A3412' },
  catScroll: { marginBottom: 14 },
  catChip: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E7E5E4',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 20,
    marginRight: 8
  },
  catChipText: { color: '#44403C', fontWeight: '600', fontSize: 13 },
  featuredRow: { paddingRight: 8 },
  featuredCard: {
    width: 190,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 10,
    marginRight: 12,
    borderWidth: 1,
    borderColor: '#F5EFE6'
  },
  dishCategory: { fontSize: 11, color: '#9A3412', fontWeight: '600', marginTop: 8 },
  dishName: { fontSize: 14, fontWeight: '700', color: '#1C1917', marginTop: 2, minHeight: 36 },
  dishFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8
  },
  dishPrice: { fontSize: 15, fontWeight: '800', color: '#7C2D12' },
  quickAddBtn: {
    backgroundColor: '#FFF7ED',
    borderWidth: 1,
    borderColor: '#F97316',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8
  },
  quickAddText: { color: '#9A3412', fontWeight: '700', fontSize: 12 }
});
