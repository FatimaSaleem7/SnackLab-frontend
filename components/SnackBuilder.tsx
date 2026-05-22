/**
 * components/SnackBuilder.tsx
 * Core snack-building screen — tap-to-add ingredient grid.
 * Submits selected ingredients to backend for ML scoring.
 */

import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Animated,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../App';
import { COLORS } from '../constants';
import { API_BASE_URL } from '../api/api.ts';

const { width } = Dimensions.get('window');
const CARD_SIZE = (width - 56) / 3;

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'SnackBuilder'>;
  route:      RouteProp<RootStackParamList, 'SnackBuilder'>;
};

interface Ingredient {
  name:      string;
  emoji:     string;
  category:  string;
  calories:  number;
  health:    number;
}

const INGREDIENTS: Ingredient[] = [
  // Fruits
  { name: 'apple',       emoji: '🍎', category: 'fruit',     calories: 52,  health: 9 },
  { name: 'banana',      emoji: '🍌', category: 'fruit',     calories: 89,  health: 8 },
  { name: 'orange',      emoji: '🍊', category: 'fruit',     calories: 47,  health: 9 },
  { name: 'mango',       emoji: '🥭', category: 'fruit',     calories: 60,  health: 8 },
  { name: 'grapes',      emoji: '🍇', category: 'fruit',     calories: 67,  health: 7 },
  // Grains
  { name: 'bread',       emoji: '🍞', category: 'grain',     calories: 265, health: 5 },
  { name: 'brown_bread', emoji: '🌾', category: 'grain',     calories: 247, health: 8 },
  { name: 'rice',        emoji: '🍚', category: 'grain',     calories: 206, health: 6 },
  { name: 'oats',        emoji: '🌿', category: 'grain',     calories: 389, health: 9 },
  // Dairy
  { name: 'milk',        emoji: '🥛', category: 'dairy',     calories: 61,  health: 8 },
  { name: 'yogurt',      emoji: '🫙', category: 'dairy',     calories: 59,  health: 8 },
  { name: 'cheese',      emoji: '🧀', category: 'dairy',     calories: 402, health: 5 },
  // Protein
  { name: 'egg',         emoji: '🥚', category: 'protein',   calories: 155, health: 9 },
  { name: 'chicken',     emoji: '🍗', category: 'protein',   calories: 239, health: 9 },
  { name: 'lentils',     emoji: '🫘', category: 'protein',   calories: 116, health: 9 },
  { name: 'peanuts',     emoji: '🥜', category: 'protein',   calories: 567, health: 7 },
  // Vegetables
  { name: 'tomato',      emoji: '🍅', category: 'vegetable', calories: 18,  health: 9 },
  { name: 'cucumber',    emoji: '🥒', category: 'vegetable', calories: 16,  health: 9 },
  { name: 'carrot',      emoji: '🥕', category: 'vegetable', calories: 41,  health: 9 },
  { name: 'spinach',     emoji: '🥬', category: 'vegetable', calories: 23,  health: 10 },
  { name: 'potato',      emoji: '🥔', category: 'vegetable', calories: 77,  health: 6 },
  // Junk
  { name: 'chips',       emoji: '🍟', category: 'junk',      calories: 536, health: 2 },
  { name: 'biscuits',    emoji: '🍪', category: 'junk',      calories: 502, health: 2 },
  { name: 'candy',       emoji: '🍬', category: 'junk',      calories: 394, health: 1 },
  { name: 'soda',        emoji: '🥤', category: 'junk',      calories: 41,  health: 1 },
  // Beverages
  { name: 'water',       emoji: '💧', category: 'beverage',  calories: 0,   health: 10 },
  { name: 'juice',       emoji: '🧃', category: 'beverage',  calories: 46,  health: 5 },
  // Condiments
  { name: 'honey',       emoji: '🍯', category: 'condiment', calories: 304, health: 6 },
];

const CATEGORIES = ['all', 'fruit', 'vegetable', 'protein', 'grain', 'dairy', 'beverage', 'junk', 'condiment'];
const CATEGORY_EMOJIS: Record<string, string> = {
  all: '🍽️', fruit: '🍎', vegetable: '🥦', protein: '🥚',
  grain: '🌾', dairy: '🥛', beverage: '💧', junk: '🍟', condiment: '🫙',
};

const HEALTH_COLOR = (score: number) => {
  if (score >= 8) return COLORS.accentGreen;
  if (score >= 5) return COLORS.playfulOrange;
  return '#E05555';
};

export default function SnackBuilder({ navigation, route }: Props) {
  const { mission } = route.params;
  const [selected, setSelected]     = useState<string[]>([]);
  const [category, setCategory]     = useState('all');
  const [submitting, setSubmitting] = useState(false);
  const bounceAnims = useRef<Record<string, Animated.Value>>({}).current;

  const getAnim = (name: string) => {
    if (!bounceAnims[name]) bounceAnims[name] = new Animated.Value(1);
    return bounceAnims[name];
  };

  const toggleIngredient = (ing: Ingredient) => {
    const anim = getAnim(ing.name);
    Animated.sequence([
      Animated.timing(anim, { toValue: 0.85, duration: 80, useNativeDriver: true }),
      Animated.spring(anim, { toValue: 1, tension: 200, friction: 6, useNativeDriver: true }),
    ]).start();

    setSelected(prev => {
      if (prev.includes(ing.name)) {
        return prev.filter(n => n !== ing.name);
      }
      if (prev.length >= 6) {
        Alert.alert('Maximum reached!', 'You can pick up to 6 ingredients per snack.');
        return prev;
      }
      return [...prev, ing.name];
    });
  };

  const handleSubmit = async () => {
    if (selected.length < 2) {
      Alert.alert('Add more ingredients!', 'Pick at least 2 ingredients to build your snack.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE_URL}/score-snack`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ingredients: selected }),
      });
      const data = await res.json();
      navigation.navigate('Result', { scoreData: data, mission });
    } catch {
      Alert.alert('Connection Error', 'Could not reach the SnackLab server. Check your connection and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const filtered = category === 'all'
    ? INGREDIENTS
    : INGREDIENTS.filter(i => i.category === category);

  const selectedIngredients = INGREDIENTS.filter(i => selected.includes(i.name));
  const avgHealth = selected.length > 0
    ? Math.round(INGREDIENTS.filter(i => selected.includes(i.name)).reduce((s, i) => s + i.health, 0) / selected.length * 10) / 10
    : 0;

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backText}>←</Text>
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>{mission?.title || 'Free Build'}</Text>
          <Text style={styles.headerSub}>{selected.length}/6 ingredients</Text>
        </View>
        <View style={{ width: 40 }} />
      </View>

      {/* Selected snack bar */}
      {selected.length > 0 && (
        <View style={styles.snackBar}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.snackScroll}>
            {selectedIngredients.map(ing => (
              <TouchableOpacity
                key={ing.name}
                style={styles.snackChip}
                onPress={() => toggleIngredient(ing)}
              >
                <Text style={styles.snackChipEmoji}>{ing.emoji}</Text>
                <Text style={styles.snackChipName}>{ing.name.replace('_', ' ')}</Text>
                <Text style={styles.snackChipRemove}>✕</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
          <View style={[styles.healthMeter, { backgroundColor: HEALTH_COLOR(avgHealth) }]}>
            <Text style={styles.healthMeterText}>❤️ {avgHealth}</Text>
          </View>
        </View>
      )}

      {/* Category filter */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.catScroll}
        contentContainerStyle={styles.catRow}
      >
        {CATEGORIES.map(cat => (
          <TouchableOpacity
            key={cat}
            style={[styles.catChip, category === cat && styles.catChipActive]}
            onPress={() => setCategory(cat)}
          >
            <Text style={styles.catEmoji}>{CATEGORY_EMOJIS[cat]}</Text>
            <Text style={[styles.catText, category === cat && styles.catTextActive]}>
              {cat.charAt(0).toUpperCase() + cat.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Ingredient grid */}
      <ScrollView style={styles.grid} contentContainerStyle={styles.gridContent} showsVerticalScrollIndicator={false}>
        {mission?.goal && (
          <View style={styles.missionGoalBanner}>
            <Text style={styles.missionGoalText}>🎯 {mission.goal}</Text>
          </View>
        )}

        <View style={styles.gridRow}>
          {filtered.map(ing => {
            const isSelected = selected.includes(ing.name);
            const anim = getAnim(ing.name);
            return (
              <Animated.View key={ing.name} style={{ transform: [{ scale: anim }] }}>
                <TouchableOpacity
                  style={[
                    styles.ingCard,
                    isSelected && styles.ingCardSelected,
                    { borderColor: isSelected ? COLORS.brandGreen : 'transparent' },
                  ]}
                  onPress={() => toggleIngredient(ing)}
                  activeOpacity={0.8}
                  onLongPress={() => navigation.navigate('IngredientDetail', { ingredientName: ing.name })}
                >
                  <Text style={styles.ingEmoji}>{ing.emoji}</Text>
                  <Text style={styles.ingName}>{ing.name.replace('_', ' ')}</Text>
                  <View style={[styles.healthDot, { backgroundColor: HEALTH_COLOR(ing.health) }]}>
                    <Text style={styles.healthDotText}>{ing.health}</Text>
                  </View>
                  {isSelected && (
                    <View style={styles.selectedOverlay}>
                      <Text style={styles.selectedCheck}>✓</Text>
                    </View>
                  )}
                </TouchableOpacity>
              </Animated.View>
            );
          })}
        </View>
        <Text style={styles.longPressHint}>💡 Long-press any ingredient to learn about it!</Text>
        <View style={{ height: 120 }} />
      </ScrollView>

      {/* Submit button */}
      <View style={styles.submitArea}>
        <TouchableOpacity
          style={[styles.submitBtn, selected.length < 2 && styles.submitBtnDisabled]}
          onPress={handleSubmit}
          activeOpacity={0.85}
          disabled={submitting}
        >
          {submitting ? (
            <ActivityIndicator color={COLORS.white} />
          ) : (
            <Text style={styles.submitBtnText}>
              {selected.length < 2 ? `Pick ${2 - selected.length} more...` : '🔬 Analyse My Snack!'}
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bgLight },

  header: {
    backgroundColor: COLORS.brandGreen,
    paddingTop: 52,
    paddingBottom: 16,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  backBtn:      { width: 40, padding: 4 },
  backText:     { fontSize: 24, color: COLORS.white, fontWeight: '700' },
  headerCenter: { flex: 1, alignItems: 'center' },
  headerTitle:  { fontSize: 18, fontWeight: '900', color: COLORS.white },
  headerSub:    { fontSize: 12, color: COLORS.accentGreen, marginTop: 2 },

  snackBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    paddingVertical: 10,
    paddingLeft: 12,
    paddingRight: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#EEE',
    gap: 8,
  },
  snackScroll: { flex: 1 },
  snackChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.bgLight,
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginRight: 6,
    borderWidth: 1.5,
    borderColor: COLORS.brandGreen,
    gap: 4,
  },
  snackChipEmoji:  { fontSize: 16 },
  snackChipName:   { fontSize: 12, color: COLORS.darkText, fontWeight: '600' },
  snackChipRemove: { fontSize: 10, color: COLORS.lightText },
  healthMeter:     { borderRadius: 12, paddingHorizontal: 10, paddingVertical: 6, minWidth: 54, alignItems: 'center' },
  healthMeterText: { fontSize: 13, fontWeight: '800', color: COLORS.white },

  catScroll: { maxHeight: 56, flexGrow: 0 },
  catRow:    { paddingHorizontal: 12, paddingVertical: 8, flexDirection: 'row', gap: 8 },
  catChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    gap: 4,
    borderWidth: 1.5,
    borderColor: '#DDD',
  },
  catChipActive: { backgroundColor: COLORS.brandGreen, borderColor: COLORS.brandGreen },
  catEmoji:      { fontSize: 14 },
  catText:       { fontSize: 12, color: COLORS.lightText, fontWeight: '600' },
  catTextActive: { color: COLORS.white },

  grid:        { flex: 1 },
  gridContent: { paddingHorizontal: 12, paddingTop: 8 },

  missionGoalBanner: {
    backgroundColor: COLORS.pastelYellow,
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.playfulOrange,
  },
  missionGoalText: { fontSize: 13, color: COLORS.darkText, fontWeight: '600' },

  gridRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },

  ingCard: {
    width: CARD_SIZE,
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 12,
    alignItems: 'center',
    borderWidth: 2.5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 4,
    elevation: 2,
    position: 'relative',
    overflow: 'hidden',
  },
  ingCardSelected: { backgroundColor: '#F0FAE8', borderColor: COLORS.brandGreen },
  ingEmoji:        { fontSize: 36, marginBottom: 6 },
  ingName: {
    fontSize: 11, fontWeight: '700', color: COLORS.darkText,
    textAlign: 'center', textTransform: 'capitalize', marginBottom: 6,
  },
  healthDot:     { borderRadius: 12, paddingHorizontal: 7, paddingVertical: 2 },
  healthDotText: { fontSize: 11, fontWeight: '800', color: COLORS.white },

  selectedOverlay: {
    position: 'absolute', top: 6, right: 6,
    backgroundColor: COLORS.brandGreen,
    borderRadius: 12, width: 20, height: 20,
    justifyContent: 'center', alignItems: 'center',
  },
  selectedCheck: { color: COLORS.white, fontSize: 12, fontWeight: '900' },

  longPressHint: { textAlign: 'center', fontSize: 12, color: COLORS.lightText, marginTop: 16, fontStyle: 'italic' },

  submitArea: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    backgroundColor: COLORS.white,
    paddingHorizontal: 16,
    paddingVertical: 12,
    paddingBottom: 28,
    borderTopWidth: 1,
    borderTopColor: '#EEE',
  },
  submitBtn: {
    backgroundColor: COLORS.brandGreen,
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: 'center',
    shadowColor: COLORS.brandGreen,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 6,
  },
  submitBtnDisabled: { backgroundColor: '#B0CCB0', shadowOpacity: 0 },
  submitBtnText: { fontSize: 18, fontWeight: '900', color: COLORS.white, letterSpacing: 0.5 },
});