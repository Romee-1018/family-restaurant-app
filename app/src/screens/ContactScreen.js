import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Linking,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { api, getApiBaseUrl, setApiBaseUrl } from '../api/client';
import { useApp } from '../context/AppContext';

export default function ContactScreen({ onNavigate }) {
  const { homeData, loadHome, customerName, customerPhone } = useApp();
  const restaurant = homeData.restaurant;

  const [name, setName] = useState(customerName || '');
  const [phone, setPhone] = useState(customerPhone || '');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [serverUrl, setServerUrl] = useState(getApiBaseUrl().replace('/api', ''));

  const handleCall = () => {
    if (!restaurant?.phone) return;
    Linking.openURL(`tel:${restaurant.phone.replace(/\s/g, '')}`);
  };

  const handleWhatsApp = () => {
    const text = encodeURIComponent('Assalam o Alaikum! I would like to inquire about your menu and pre-ordering.');
    if (!restaurant?.whatsapp) return;
    Linking.openURL(`https://wa.me/${restaurant.whatsapp}?text=${text}`);
  };

  const handleSendInquiry = async () => {
    if (!name.trim() || !phone.trim() || !message.trim()) {
      Alert.alert('Required Fields', 'Please fill in name, phone, and message.');
      return;
    }
    setSending(true);
    try {
      const res = await api.sendInquiry({
        customerName: name.trim(),
        customerPhone: phone.trim(),
        subject: subject.trim() || 'General Inquiry',
        message: message.trim()
      });
      Alert.alert('Inquiry Sent!', res.message || 'We will reach out to you shortly.');
      setMessage('');
      setSubject('');
    } catch (err) {
      Alert.alert('Error', err.message || 'Could not send inquiry. Check your server connection.');
    } finally {
      setSending(false);
    }
  };

  const handleUpdateServerUrl = () => {
    setApiBaseUrl(serverUrl.trim());
    loadHome();
    Alert.alert('Server URL Updated', `API is now pointed to:\n${getApiBaseUrl()}`);
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>

        {/* Restaurant Info */}
        <View style={styles.infoCard}>
          <Text style={styles.restaurantName}>{restaurant?.name || 'Loading...'}</Text>
          <Text style={styles.infoRow}>📍 {restaurant?.address || '-'}</Text>
          <Text style={styles.infoRow}>🕐 {restaurant?.hours || '-'}</Text>
          <Text style={styles.infoRow}>⭐ {restaurant?.rating ?? '-'} ({restaurant?.review_count ?? 0} reviews on Google Maps)</Text>

          <View style={styles.ctaRow}>
            <TouchableOpacity style={styles.callBtn} onPress={handleCall}>
              <Text style={styles.callBtnText}>📞 Call Us</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.waBtn} onPress={handleWhatsApp}>
              <Text style={styles.waBtnText}>💬 WhatsApp</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Why App Section */}
        <View style={styles.whyCard}>
          <Text style={styles.whyTitle}>Why Use This App?</Text>
          <Text style={styles.whyItem}>✅ Pre-order meals — food ready when you arrive</Text>
          <Text style={styles.whyItem}>✅ Reserve your family table in advance</Text>
          <Text style={styles.whyItem}>✅ View full menu with prep times</Text>
          <Text style={styles.whyItem}>✅ Track loyalty points & get free rewards</Text>
          <Text style={styles.whyItem}>✅ Save your favourite dishes</Text>
          <Text style={styles.whyItem}>✅ Order history for returning customers</Text>
          <Text style={styles.whySub}>
            Note: This is a demo app built for assignment purposes. Actual photos
            and branding would be added after owner approval.
          </Text>
        </View>

        {/* Send Inquiry */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Send a Message / Inquiry</Text>
          <TextInput
            style={styles.input}
            placeholder="Your Name"
            placeholderTextColor="#A8A29E"
            value={name}
            onChangeText={setName}
          />
          <TextInput
            style={styles.input}
            placeholder="Phone e.g. 03001234567"
            placeholderTextColor="#A8A29E"
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
          />
          <TextInput
            style={styles.input}
            placeholder="Subject (optional)"
            placeholderTextColor="#A8A29E"
            value={subject}
            onChangeText={setSubject}
          />
          <TextInput
            style={[styles.input, styles.msgInput]}
            placeholder="Your message, special request, or feedback..."
            placeholderTextColor="#A8A29E"
            value={message}
            onChangeText={setMessage}
            multiline
            numberOfLines={4}
          />
          <TouchableOpacity
            style={[styles.sendBtn, sending && styles.sendBtnDisabled]}
            onPress={handleSendInquiry}
            disabled={sending}
          >
            <Text style={styles.sendBtnText}>{sending ? 'Sending...' : 'Send Inquiry to Restaurant'}</Text>
          </TouchableOpacity>
        </View>

        {/* Dev: Server URL Config */}
        <View style={styles.devCard}>
          <Text style={styles.devTitle}>⚙️ Developer: Server URL</Text>
          <Text style={styles.devSub}>Change if running server on a different device or port</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. http://192.168.1.5:4000"
            placeholderTextColor="#A8A29E"
            value={serverUrl}
            onChangeText={setServerUrl}
            autoCapitalize="none"
            keyboardType="url"
          />
          <Text style={styles.currentUrl}>Current API: {getApiBaseUrl()}</Text>
          <TouchableOpacity style={styles.updateBtn} onPress={handleUpdateServerUrl}>
            <Text style={styles.updateBtnText}>Update & Reconnect</Text>
          </TouchableOpacity>
        </View>

      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAF5F0' },
  content: { padding: 16, paddingBottom: 40 },
  infoCard: {
    backgroundColor: '#7C2D12',
    borderRadius: 20,
    padding: 18,
    marginBottom: 14
  },
  restaurantName: { color: '#FFFFFF', fontSize: 18, fontWeight: '800', marginBottom: 10 },
  infoRow: { color: '#FED7AA', fontSize: 13, marginBottom: 6, lineHeight: 19 },
  ctaRow: { flexDirection: 'row', gap: 10, marginTop: 12 },
  callBtn: {
    flex: 1, backgroundColor: '#FFFFFF', paddingVertical: 12,
    borderRadius: 12, alignItems: 'center'
  },
  callBtnText: { color: '#7C2D12', fontWeight: '800', fontSize: 14 },
  waBtn: {
    flex: 1, backgroundColor: '#25D366', paddingVertical: 12,
    borderRadius: 12, alignItems: 'center'
  },
  waBtnText: { color: '#FFFFFF', fontWeight: '800', fontSize: 14 },
  whyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#F5EFE6'
  },
  whyTitle: { fontSize: 15, fontWeight: '800', color: '#292524', marginBottom: 10 },
  whyItem: { fontSize: 13, color: '#44403C', marginBottom: 6, lineHeight: 19 },
  whySub: {
    fontSize: 11, color: '#78716C', marginTop: 10, fontStyle: 'italic',
    backgroundColor: '#FFF7ED', padding: 10, borderRadius: 8
  },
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
  msgInput: { height: 90, textAlignVertical: 'top' },
  sendBtn: {
    backgroundColor: '#7C2D12',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center'
  },
  sendBtnDisabled: { backgroundColor: '#D6D3D1' },
  sendBtnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },
  devCard: {
    backgroundColor: '#F1F5F9',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0'
  },
  devTitle: { fontSize: 13, fontWeight: '800', color: '#334155', marginBottom: 2 },
  devSub: { fontSize: 11, color: '#64748B', marginBottom: 10 },
  currentUrl: { fontSize: 11, color: '#64748B', marginBottom: 8, fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace' },
  updateBtn: {
    backgroundColor: '#1E40AF',
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center'
  },
  updateBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 }
});
