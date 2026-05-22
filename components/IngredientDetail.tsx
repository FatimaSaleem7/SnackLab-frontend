/**
 * components/IngredientDetail.tsx
 * Shows detailed info about one ingredient — powered by
 * Naive Bayes classification from the backend ingredient_agent.
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Animated,
  ActivityIndicator,
  TextInput,
  Alert,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../App';
import { COLORS } from '../constants';
import { API_BASE_URL } from '../api/api.ts';

const { width } = Dimensions.get('window');

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'IngredientDetail'>;
  route:      RouteProp<RootStackParamList, 'IngredientDetail'>;
};

const INGREDIENT_EMOJIS: Record<string, string> = {
  apple: '🍎', banana: '🍌', orange: '🍊', mango: '🥭', grapes: '🍇',
  bread: '🍞', brown_bread: '🌾', rice: '🍚', oats: '🌿',
  milk: '🥛', yogurt: '🫙', cheese: '🧀',
  egg: '🥚', chicken: '🍗', lentils: '🫘', peanuts: '🥜',
  tomato: '🍅', cucumber: '🥒', carrot: '🥕', spinach: '🥬', potato: '🥔',
  chips: '🍟', biscuits: '🍪', candy: '🍬', soda: '🥤',
  juice: '🧃', water: '💧',
  honey: '🍯', salt: '🧂', sugar: '🍚',
};

const TIER_STYLES = {
  superstar: { bg: '#E8F8D0', color: COLORS.brandGreen,   emoji: '⭐', border: COLORS.accentGreen },
  okay:      { bg: '#FFF3E0', color: COLORS.playfulOrange, emoji: '👍', border: COLORS.playfulOrange },
  avoid:     { bg: '#FFE8E8', color: '#E05555',             emoji: '⚠️', border: '#E05555' },
};

const QUICK_INGREDIENTS = [
  'apple', 'banana', 'mango', 'spinach', 'carrot', 'egg',
  'lentils', 'yogurt', 'oats', 'water', 'chips', 'candy',
];

export default function IngredientDetail({ navigation, route }: Props) {
  const [ingredientName, setIngredientName] = useState(route.params.ingredientName);
  const [searchText, setSearchText]         = useState('');
  const [data, setData]           = useState<any>(null);
  const [loading, setLoading]     = useState(true);

  const slideAnim  = useRef(new Animated.Value(60)).current;
  const fadeAnim   = useRef(new Animated.Value(0)).current;
  const starBounce = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    fetchIngredient(ingredientName);
  }, [ingredientName]);

  const fetchIngredient = async (name: string) => {
    setLoading(true);
    setData(null);
    slideAnim.setValue(60);
    fadeAnim.setValue(0);

    try {
      const res = await fetch(`${API_BASE_URL}/explain-ingredient`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name }),
      });
      const result = await res.json();
      if (result.error) {
        Alert.alert('Not Found', `"${name}" is not in our ingredient database.`);
      } else {
        setData(result);
        Animated.parallel([
          Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
          Animated.spring(slideAnim, { toValue: 0, tension: 80, friction: 8, useNativeDriver: true }),
        ]).start(() => {
          // Bounce star for superstar ingredients
          if (result.tier === 'superstar') {
            Animated.sequence([
              Animated.spring(starBounce, { toValue: 1.3, tension: 200, friction: 5, useNativeDriver: true }),
              Animated.spring(starBounce, { toValue: 1, tension: 200, friction: 6, useNativeDriver: true }),
            ]).start();
          }
        });
      }
    } catch {
      Alert.alert('Error', 'Could not fetch ingredient info. Check your connection.');
    } finally {
      setLoading(false);
    }
  };


  const handleSearch = () => {
    const trimmed = searchText.trim().toLowerCase().replace(/\s+/g, '_');
    if (trimmed) {
      setIngredientName(trimmed);
      setSearchText('');
    }
  };

  const tierStyle = data ? TIER_STYLES[data.tier as keyof typeof TIER_STYLES] || TIER_STYLES.okay : TIER_STYLES.okay;
  const emoji     = INGREDIENT_EMOJIS[ingredientName] || '🍽️';

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backText}>✕</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Ingredient Lab 🔬</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Search bar */}
      <View style={styles.searchRow}>
        <TextInput
          style={styles.searchInput}
          value={searchText}
          onChangeText={setSearchText}
          placeholder="Search ingredient (e.g. mango, lentils)..."
          placeholderTextColor={COLORS.lightText}
          onSubmitEditing={handleSearch}
          autoCapitalize="none"
        />
        <TouchableOpacity style={styles.searchBtn} onPress={handleSearch}>
          <Text style={styles.searchBtnText}>🔍</Text>
        </TouchableOpacity>
      </View>

      {/* Quick picks */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.quickScroll}
        contentContainerStyle={styles.quickRow}
      >
        {QUICK_INGREDIENTS.map(name => (
          <TouchableOpacity
            key={name}
            style={[styles.quickChip, ingredientName === name && styles.quickChipActive]}
            onPress={() => setIngredientName(name)}
          >
            <Text style={styles.quickChipEmoji}>{INGREDIENT_EMOJIS[name] || '🍽️'}</Text>
            <Text style={[styles.quickChipText, ingredientName === name && styles.quickChipTextActive]}>
              {name.replace('_', ' ')}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={COLORS.brandGreen} />
            <Text style={styles.loadingText}>Analysing ingredient... 🧪</Text>
          </View>
        ) : data ? (
          <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
            {/* Main ingredient card */}
            <View style={[styles.mainCard, { backgroundColor: tierStyle.bg, borderColor: tierStyle.border }]}>
              <Animated.Text style={[styles.bigEmoji, { transform: [{ scale: starBounce }] }]}>
                {emoji}
              </Animated.Text>
              <Text style={styles.ingName}>{ingredientName.replace('_', ' ').toUpperCase()}</Text>
              <View style={[styles.tierBadge, { backgroundColor: tierStyle.color }]}>
                <Text style={styles.tierBadgeText}>{tierStyle.emoji} {data.tier_info?.badge || data.tier}</Text>
              </View>
              <Text style={[styles.tierHeadline, { color: tierStyle.color }]}>{data.tier_info?.headline}</Text>
              <Text style={styles.nutritionSummary}>{data.nutrition_summary}</Text>
            </View>

            {/* Score grid */}
            <View style={styles.scoreGrid}>
              {[
                { label: 'Health',  value: data.health_score,  emoji: '❤️', color: COLORS.brandGreen },
                { label: 'Taste',   value: data.taste_score,   emoji: '😋', color: COLORS.playfulOrange },
                { label: 'Hygiene', value: data.hygiene_score, emoji: '🧼', color: '#4A90D9' },
                { label: 'Cost',    value: data.cost_score,    emoji: '💰', color: '#D4A017' },
              ].map(item => (
                <View key={item.label} style={styles.scoreCell}>
                  <Text style={styles.scoreCellEmoji}>{item.emoji}</Text>
                  <Text style={[styles.scoreCellValue, { color: item.color }]}>{item.value}</Text>
                  <Text style={styles.scoreCellLabel}>{item.label}</Text>
                </View>
              ))}
            </View>

            {/* Karachi fact */}
            <View style={styles.factCard}>
              <Text style={styles.factTitle}>🇵🇰 Karachi Fact</Text>
              <Text style={styles.factText}>{data.karachi_fact}</Text>
            </View>

            {/* Hygiene tip */}
            <View style={styles.tipCard}>
              <Text style={styles.tipTitle}>🧼 Hygiene Tip</Text>
              <Text style={styles.tipText}>{data.hygiene_tip}</Text>
            </View>

            {/* Water tip */}
            <View style={[styles.tipCard, { backgroundColor: '#E8F4FD', borderLeftColor: '#4AA8D8' }]}>
              <Text style={[styles.tipTitle, { color: '#1A6A9A' }]}>💧 Water Safety</Text>
              <Text style={[styles.tipText, { color: '#2C5F7A' }]}>{data.water_tip}</Text>
            </View>

            {/* NB confidence badge */}
            <View style={styles.nbCard}>
              <Text style={styles.nbTitle}>🤖 Naive Bayes Classifier</Text>
              <Text style={styles.nbText}>
                The AI classified this as a "<Text style={styles.bold}>{data.predicted_tier}</Text>" ingredient with {Math.round(data.nb_confidence * 100)}% confidence.{' '}
                
              </Text>
            </View>

            {/* Calories */}
            <View style={styles.caloriesCard}>
              <Text style={styles.caloriesValue}>{data.calories} kcal</Text>
              <Text style={styles.caloriesContext}>
                {data.calories === 0   ? '🪶 Zero calories — drink freely!' :
                 data.calories < 100   ? '🟢 Very low calorie food' :
                 data.calories < 300   ? '🟡 Moderate calorie food' :
                                        '🔴 High calorie — eat in moderation'}
              </Text>
            </View>
          </Animated.View>
        ) : (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Search for an ingredient above! 👆</Text>
          </View>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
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
    justifyContent: 'space-between',
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  backBtn:     { padding: 8 },
  backText:    { fontSize: 18, color: COLORS.white, fontWeight: '700' },
  headerTitle: { fontSize: 18, fontWeight: '900', color: COLORS.white },

  searchRow: { flexDirection: 'row', margin: 12, gap: 8 },
  searchInput: {
    flex: 1, backgroundColor: COLORS.white, borderRadius: 12,
    borderWidth: 1.5, borderColor: '#DDD',
    paddingHorizontal: 14, paddingVertical: 10, fontSize: 14, color: COLORS.darkText,
  },
  searchBtn:     { backgroundColor: COLORS.brandGreen, borderRadius: 12, width: 46, justifyContent: 'center', alignItems: 'center' },
  searchBtnText: { fontSize: 20 },

  quickScroll: { flexGrow: 0, maxHeight: 52 },
  quickRow:    { paddingHorizontal: 12, flexDirection: 'row', gap: 8, paddingBottom: 8 },
  quickChip: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: COLORS.white, borderRadius: 20,
    paddingHorizontal: 12, paddingVertical: 6,
    borderWidth: 1.5, borderColor: '#DDD',
  },
  quickChipActive:    { backgroundColor: COLORS.brandGreen, borderColor: COLORS.brandGreen },
  quickChipEmoji:     { fontSize: 14 },
  quickChipText:      { fontSize: 12, color: COLORS.lightText, fontWeight: '600' },
  quickChipTextActive: { color: COLORS.white },

  content: { flex: 1 },

  loadingContainer: { padding: 40, alignItems: 'center' },
  loadingText:      { fontSize: 15, color: COLORS.lightText, marginTop: 12, textAlign: 'center' },

  mainCard: {
    margin: 12, borderRadius: 24, padding: 24,
    alignItems: 'center', borderWidth: 2,
    shadowColor: '#000', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 4,
  },
  bigEmoji:      { fontSize: 80, marginBottom: 8 },
  ingName:       { fontSize: 22, fontWeight: '900', color: COLORS.darkText, marginBottom: 10, letterSpacing: 2 },
  tierBadge:     { borderRadius: 20, paddingHorizontal: 14, paddingVertical: 6, marginBottom: 8 },
  tierBadgeText: { fontSize: 13, fontWeight: '800', color: COLORS.white },
  tierHeadline:  { fontSize: 18, fontWeight: '800', marginBottom: 8 },
  nutritionSummary: { fontSize: 13, color: COLORS.lightText, textAlign: 'center', lineHeight: 20 },

  scoreGrid: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    marginHorizontal: 12,
    borderRadius: 16,
    marginBottom: 12,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.07, shadowRadius: 6, elevation: 2,
  },
  scoreCell:       { flex: 1, alignItems: 'center', padding: 14 },
  scoreCellEmoji:  { fontSize: 20, marginBottom: 4 },
  scoreCellValue:  { fontSize: 22, fontWeight: '900' },
  scoreCellLabel:  { fontSize: 11, color: COLORS.lightText, fontWeight: '600', marginTop: 2 },

  factCard: { backgroundColor: '#FFF9E0', borderLeftColor: COLORS.playfulOrange, borderLeftWidth: 4, borderRadius: 14, padding: 16, marginHorizontal: 12, marginBottom: 10 },
  factTitle: { fontSize: 14, fontWeight: '800', color: '#8B6A00', marginBottom: 6 },
  factText:  { fontSize: 13, color: COLORS.darkText, lineHeight: 20 },

  tipCard: { backgroundColor: '#F0FAE8', borderLeftColor: COLORS.brandGreen, borderLeftWidth: 4, borderRadius: 14, padding: 16, marginHorizontal: 12, marginBottom: 10 },
  tipTitle: { fontSize: 14, fontWeight: '800', color: COLORS.brandGreen, marginBottom: 6 },
  tipText:  { fontSize: 13, color: COLORS.darkText, lineHeight: 20 },

  nbCard: { backgroundColor: '#EEF7FF', borderRadius: 14, padding: 16, marginHorizontal: 12, marginBottom: 10, borderLeftWidth: 4, borderLeftColor: '#4A90D9' },
  nbTitle: { fontSize: 13, fontWeight: '800', color: '#1A5A9A', marginBottom: 6 },
  nbText:  { fontSize: 13, color: '#2C4A6A', lineHeight: 20 },
  bold:    { fontWeight: '800' },

  caloriesCard: {
    backgroundColor: COLORS.white, borderRadius: 14, padding: 16,
    marginHorizontal: 12, marginBottom: 10, alignItems: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4, elevation: 2,
  },
  caloriesLabel:   { fontSize: 12, color: COLORS.lightText, fontWeight: '600', letterSpacing: 1, textTransform: 'uppercase' },
  caloriesValue:   { fontSize: 32, fontWeight: '900', color: COLORS.darkText, marginVertical: 4 },
  caloriesContext: { fontSize: 13, color: COLORS.lightText, textAlign: 'center' },
});
