import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

const VISUAL_THEMES = {
  karahi: { bg: '#7C2D12', accent: '#FDBA74', emoji: '🍲', label: 'Karahi Special' },
  bbq: { bg: '#991B1B', accent: '#FCA5A5', emoji: '🍢', label: 'Charcoal Grill' },
  breakfast: { bg: '#92400E', accent: '#FDE68A', emoji: '🫓', label: 'Fresh Nashta' },
  fastfood: { bg: '#B45309', accent: '#FED7AA', emoji: '🍔', label: 'Crispy Bite' },
  chai: { bg: '#831843', accent: '#FBCFE8', emoji: '🍵', label: 'Hot Chai' },
  drink: { bg: '#065F46', accent: '#A7F3D0', emoji: '🥤', label: 'Chilled Cooler' }
};

export default function PlaceholderDishVisual({ imageKey, size = 'card' }) {
  const theme = VISUAL_THEMES[imageKey] || VISUAL_THEMES.karahi;
  const isHero = size === 'hero';

  return (
    <View
      style={[
        styles.container,
        isHero ? styles.heroContainer : styles.cardContainer,
        { backgroundColor: theme.bg }
      ]}
    >
      <View style={[styles.circle, isHero ? styles.heroCircle : styles.cardCircle, { backgroundColor: theme.accent }]}>
        <Text style={isHero ? styles.heroEmoji : styles.cardEmoji}>{theme.emoji}</Text>
      </View>
      <View style={styles.badge}>
        <Text style={styles.badgeText}>{theme.label} · Demo Preview</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    overflow: 'hidden'
  },
  cardContainer: {
    height: 112,
    borderRadius: 14
  },
  heroContainer: {
    height: 210,
    borderRadius: 20
  },
  circle: {
    alignItems: 'center',
    justifyContent: 'center',
    opacity: 0.95
  },
  cardCircle: {
    width: 60,
    height: 60,
    borderRadius: 30
  },
  heroCircle: {
    width: 100,
    height: 100,
    borderRadius: 50
  },
  cardEmoji: {
    fontSize: 30
  },
  heroEmoji: {
    fontSize: 50
  },
  badge: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    backgroundColor: 'rgba(0,0,0,0.45)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8
  },
  badgeText: {
    color: '#FFFBEB',
    fontSize: 10,
    fontWeight: '600'
  }
});
