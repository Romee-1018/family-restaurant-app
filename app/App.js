import React, { useState } from 'react';
import {
  Alert,
  Platform,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';

import { AppProvider, useApp } from './src/context/AppContext';
import HomeScreen from './src/screens/HomeScreen';
import MenuScreen from './src/screens/MenuScreen';
import OrderScreen from './src/screens/OrderScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import ContactScreen from './src/screens/ContactScreen';
import DetailsScreen from './src/screens/DetailsScreen';

const TABS = [
  { key: 'Home', label: 'Home', icon: '🏠' },
  { key: 'Menu', label: 'Menu', icon: '📋' },
  { key: 'Order', label: 'Order', icon: '🍽' },
  { key: 'Profile', label: 'My Account', icon: '👤' },
  { key: 'Contact', label: 'Info', icon: 'ℹ️' }
];

function AppShell() {
  const { cartCount } = useApp();
  const [activeTab, setActiveTab] = useState('Home');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [openDish, setOpenDish] = useState(null);
  const [orderSuccess, setOrderSuccess] = useState(null);

  const navigateTo = (tab) => {
    setOpenDish(null);
    setActiveTab(tab);
  };

  const handleSelectCategory = (cat) => {
    setSelectedCategory(cat);
    setOpenDish(null);
    setActiveTab('Menu');
  };

  const handleOrderSuccess = (res) => {
    setOrderSuccess(res);
    setActiveTab('Profile');
    Alert.alert(
      '🎉 Order Confirmed!',
      `${res.order.order_type} confirmed!\n` +
      (res.order.table_slot ? `Table reserved for ${res.order.table_slot}\n` : '') +
      `Total: Rs. ${res.order.total}\n` +
      `Loyalty Points: ${res.loyalty.points} pts (earned +${res.order.points_earned})`,
      [{ text: 'View My Orders', style: 'default' }]
    );
  };

  if (openDish) {
    return (
      <DetailsScreen
        dish={openDish}
        onBack={() => setOpenDish(null)}
        onGoToOrder={() => { setOpenDish(null); setActiveTab('Order'); }}
      />
    );
  }

  return (
    <View style={styles.root}>
      {/* Screen */}
      <View style={styles.screen}>
        {activeTab === 'Home' && (
          <HomeScreen
            onNavigate={navigateTo}
            onOpenDish={setOpenDish}
            onSelectCategory={handleSelectCategory}
          />
        )}
        {activeTab === 'Menu' && (
          <MenuScreen
            selectedCategory={selectedCategory}
            onChangeCategory={setSelectedCategory}
            onOpenDish={setOpenDish}
          />
        )}
        {activeTab === 'Order' && (
          <OrderScreen onOrderSuccess={handleOrderSuccess} />
        )}
        {activeTab === 'Profile' && (
          <ProfileScreen
            orderSuccess={orderSuccess}
            onNavigate={navigateTo}
            onOpenDish={setOpenDish}
          />
        )}
        {activeTab === 'Contact' && (
          <ContactScreen onNavigate={navigateTo} />
        )}
      </View>

      {/* Bottom Navigation */}
      <View style={styles.tabBar}>
        {TABS.map((tab) => {
          const isActive = activeTab === tab.key;
          const badge = tab.key === 'Order' && cartCount > 0 ? cartCount : null;
          return (
            <TouchableOpacity
              key={tab.key}
              style={styles.tabBtn}
              onPress={() => navigateTo(tab.key)}
              activeOpacity={0.75}
            >
              <View style={styles.tabIconWrap}>
                <Text style={styles.tabIcon}>{tab.icon}</Text>
                {badge ? (
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>{badge}</Text>
                  </View>
                ) : null}
              </View>
              <Text style={[styles.tabLabel, isActive && styles.tabLabelActive]}>
                {tab.label}
              </Text>
              {isActive ? <View style={styles.tabActiveLine} /> : null}
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

function AppHeader() {
  const { homeData } = useApp();
  const restaurant = homeData.restaurant;
  return (
    <View style={styles.appHeader}>
      <View>
        <Text style={styles.headerTitle}>{restaurant?.name || 'Loading...'}</Text>
        <Text style={styles.headerSub}>{restaurant?.city ? `${restaurant.city} · Demo App` : 'Demo App'}</Text>
      </View>
      {restaurant?.rating ? (
        <View style={styles.headerRating}>
          <Text style={styles.ratingText}>★ {restaurant.rating}</Text>
        </View>
      ) : null}
    </View>
  );
}

export default function App() {
  return (
    <AppProvider>
      <SafeAreaView style={styles.safe}>
        <StatusBar barStyle="light-content" backgroundColor="#7C2D12" />
        <AppHeader />
        <AppShell />
      </SafeAreaView>
    </AppProvider>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#7C2D12',
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0
  },
  appHeader: {
    backgroundColor: '#7C2D12',
    paddingHorizontal: 16,
    paddingVertical: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  headerTitle: { color: '#FFFFFF', fontSize: 18, fontWeight: '900' },
  headerSub: { color: '#FDBA74', fontSize: 11, marginTop: 1 },
  headerRating: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20
  },
  ratingText: { color: '#92400E', fontWeight: '800', fontSize: 13 },
  root: { flex: 1, backgroundColor: '#FAF5F0' },
  screen: { flex: 1 },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E7E5E4',
    paddingBottom: Platform.OS === 'ios' ? 16 : 6,
    paddingTop: 6
  },
  tabBtn: { flex: 1, alignItems: 'center', paddingVertical: 2 },
  tabIconWrap: { position: 'relative' },
  tabIcon: { fontSize: 20 },
  badge: {
    position: 'absolute',
    top: -4,
    right: -8,
    backgroundColor: '#DC2626',
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4
  },
  badgeText: { color: '#FFFFFF', fontSize: 10, fontWeight: '800' },
  tabLabel: { fontSize: 10, color: '#78716C', fontWeight: '600', marginTop: 2 },
  tabLabelActive: { color: '#7C2D12', fontWeight: '800' },
  tabActiveLine: {
    position: 'absolute',
    top: 0,
    left: '20%',
    right: '20%',
    height: 2,
    backgroundColor: '#7C2D12',
    borderRadius: 2
  }
});
