/**
 * components/HomeScreen.tsx
 * Main home screen — shows daily mission, quick stats, navigation.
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
  Alert,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../App';
import { COLORS } from '../constants';
import { API_BASE_URL } from '../api/api.ts';

const { width } = Dimensions.get('window');

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Home'>;
};

const QUICK_FACTS = [
  { emoji: '💧', text: 'Always use filtered water in Karachi!' },
  { emoji: '🥦', text: 'Vegetables make you strong and smart!' },
  { emoji: '🫙', text: 'Check expiry dates in summer heat!' },
  { emoji: '🍌', text: 'Pakistani mangoes & bananas are super healthy!' },
  { emoji: '🧼', text: 'Wash hands before every snack!' },
];

export default function HomeScreen({ navigation }: Props) {
  const [missionData, setMissionData]   = useState<any>(null);
  const [loading, setLoading]           = useState(true);
  const [factIndex, setFactIndex]       = useState(0);
  const fadeAnim   = useRef(new Animated.Value(0)).current;
  const slideAnim  = useRef(new Animated.Value(40)).current;
  const factAnim   = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    fetchMission();
    // Cycle through quick facts every 4 seconds
    const interval = setInterval(rotateFact, 4000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!loading) {
      Animated.parallel([
        Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
        Animated.spring(slideAnim, { toValue: 0, tension: 80, friction: 8, useNativeDriver: true }),
      ]).start();
    }
  }, [loading]);

  const fetchMission = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/suggest-mission`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ past_snacks: [], completed_missions: [] }),
      });
      const data = await res.json();
      setMissionData(data);
    } catch (e) {
      // Fallback mission for offline/dev mode
      setMissionData({
        mission: {
          id: 0, title: 'Fruit Fiesta', description: 'Build a snack using only fruits!',
          goal: 'Pick 3 fruits and combine them creatively.', difficulty: 'easy',
        },
        reason: "Let's start with something delicious!",
      });
    } finally {
      setLoading(false);
    }
  };


  const rotateFact = () => {
    Animated.timing(factAnim, { toValue: 0, duration: 200, useNativeDriver: true }).start(() => {
      setFactIndex(i => (i + 1) % QUICK_FACTS.length);
      Animated.timing(factAnim, { toValue: 1, duration: 300, useNativeDriver: true }).start();
    });
  };

  const DIFFICULTY_COLORS: Record<string, string> = {
    easy:   COLORS.accentGreen,
    medium: COLORS.playfulOrange,
    hard:   '#E05555',
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.brandGreen} />
        <Text style={styles.loadingText}>Getting your mission... 🎯</Text>
      </View>
    );
  }

  const mission = missionData?.mission;
  const diffColor = DIFFICULTY_COLORS[mission?.difficulty || 'easy'];

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Hey Explorer! 👋</Text>
          <Text style={styles.headerSub}>Ready to build something healthy?</Text>
        </View>
        <View style={styles.streakBadge}>
          <Text style={styles.streakEmoji}>🔥</Text>
        </View>
      </View>

      {/* Quick Fact Ticker */}
      <Animated.View style={[styles.factCard, { opacity: factAnim }]}>
        <Text style={styles.factEmoji}>{QUICK_FACTS[factIndex].emoji}</Text>
        <Text style={styles.factText}>{QUICK_FACTS[factIndex].text}</Text>
      </Animated.View>

      {/* Today's Mission Card */}
      <Animated.View
        style={[
          styles.missionCard,
          { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
        ]}
      >
        <View style={styles.missionHeader}>
          <View style={styles.missionBadgeRow}>
            <View style={[styles.diffBadge, { backgroundColor: diffColor }]}>
              <Text style={styles.diffText}>{mission?.difficulty?.toUpperCase()}</Text>
            </View>
            <Text style={styles.missionTag}>TODAY'S MISSION</Text>
          </View>
          <Text style={styles.missionTitle}>{mission?.title} 🎯</Text>
          <Text style={styles.missionDesc}>{mission?.description}</Text>
          <View style={styles.goalBox}>
            <Text style={styles.goalLabel}>🎮 YOUR GOAL</Text>
            <Text style={styles.goalText}>{mission?.goal}</Text>
          </View>
          {missionData?.reason && (
            <Text style={styles.reasonText}>💡 {missionData.reason}</Text>
          )}
        </View>

        <TouchableOpacity
          style={styles.startBtn}
          onPress={() => navigation.navigate('SnackBuilder', { mission })}
          activeOpacity={0.85}
        >
          <Text style={styles.startBtnText}>START BUILDING! 🚀</Text>
        </TouchableOpacity>
      </Animated.View>

      {/* Quick Action Grid */}
      <Text style={styles.sectionTitle}>Explore More</Text>
      <View style={styles.actionGrid}>
        {[
          { icon: '🧪', label: 'Free Build', desc: 'Create any snack', action: () => navigation.navigate('SnackBuilder', { mission: { title: 'Free Build', id: -1 } }) },
          { icon: '🏆', label: 'Missions', desc: 'Choose a challenge of your choice', action: () => navigation.navigate('Mission', {}) },
          { icon: '📚', label: 'Ingredient Lab', desc: 'Learn about foods', action: () => navigation.navigate('IngredientDetail', { ingredientName: 'apple' }) },
          { icon: '👨‍👩‍👦', label: 'Parent Zone', desc: 'Save your progress', action: () => navigation.navigate('ParentalGate', { returnTo: 'Home' }) },
        ].map((item, i) => (
          <TouchableOpacity key={i} style={styles.actionCard} onPress={item.action} activeOpacity={0.8}>
            <Text style={styles.actionIcon}>{item.icon}</Text>
            <Text style={styles.actionLabel}>{item.label}</Text>
            <Text style={styles.actionDesc}>{item.desc}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Water Reminder */}
      <View style={styles.waterReminder}>
        <Text style={styles.waterEmoji}>💧</Text>
        <View style={{ flex: 1 }}>
          <Text style={styles.waterTitle}>Karachi Water Tip</Text>
          <Text style={styles.waterText}>Always use filtered water when making snacks. Tap water in Karachi needs to be boiled or filtered first!</Text>
        </View>
      </View>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container:         { flex: 1, backgroundColor: COLORS.bgLight },
  loadingContainer:  { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.bgLight },
  loadingText:       { marginTop: 16, fontSize: 16, color: COLORS.brandGreen, fontWeight: '600' },

  header: {
    backgroundColor: COLORS.brandGreen,
    paddingTop: 56,
    paddingBottom: 28,
    paddingHorizontal: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  greeting:    { fontSize: 26, fontWeight: '900', color: COLORS.white },
  headerSub:   { fontSize: 13, color: COLORS.accentGreen, marginTop: 4, fontWeight: '500' },
  streakBadge: { backgroundColor: COLORS.pastelYellow, borderRadius: 50, width: 56, height: 56, justifyContent: 'center', alignItems: 'center' },
  streakEmoji: { fontSize: 20 },
  streakText:  { fontSize: 14, fontWeight: '900', color: COLORS.darkText, marginTop: -4 },

  factCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.pastelYellow,
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 14,
    padding: 14,
    gap: 10,
  },
  factEmoji: { fontSize: 24 },
  factText:  { flex: 1, fontSize: 14, color: COLORS.darkText, fontWeight: '600', lineHeight: 20 },

  missionCard: {
    backgroundColor: COLORS.white,
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 6,
  },
  missionHeader:  {},
  missionBadgeRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
  diffBadge:      { borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 },
  diffText:       { fontSize: 11, fontWeight: '800', color: COLORS.white, letterSpacing: 1 },
  missionTag:     { fontSize: 11, color: COLORS.lightText, fontWeight: '700', letterSpacing: 1.5 },
  missionTitle:   { fontSize: 24, fontWeight: '900', color: COLORS.darkText, marginBottom: 8 },
  missionDesc:    { fontSize: 15, color: COLORS.lightText, lineHeight: 22, marginBottom: 14 },
  goalBox:        { backgroundColor: COLORS.bgLight, borderRadius: 12, padding: 14, marginBottom: 12 },
  goalLabel:      { fontSize: 11, fontWeight: '800', color: COLORS.brandGreen, letterSpacing: 1.5, marginBottom: 4 },
  goalText:       { fontSize: 14, color: COLORS.darkText, fontWeight: '500', lineHeight: 20 },
  reasonText:     { fontSize: 13, color: COLORS.brandGreen, fontStyle: 'italic', marginBottom: 16 },

  startBtn: {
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
  startBtnText: { fontSize: 18, fontWeight: '900', color: COLORS.white, letterSpacing: 1.5 },

  sectionTitle: { fontSize: 18, fontWeight: '800', color: COLORS.darkText, marginHorizontal: 16, marginTop: 24, marginBottom: 12 },

  actionGrid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 12, gap: 8 },
  actionCard: {
    width: (width - 40) / 2,
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 16,
    alignItems: 'flex-start',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 6,
    elevation: 3,
  },
  actionIcon:  { fontSize: 32, marginBottom: 8 },
  actionLabel: { fontSize: 16, fontWeight: '800', color: COLORS.darkText },
  actionDesc:  { fontSize: 12, color: COLORS.lightText, marginTop: 2 },

  waterReminder: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#E8F4FD',
    marginHorizontal: 16,
    marginTop: 20,
    borderRadius: 16,
    padding: 16,
    gap: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#4AA8D8',
  },
  waterEmoji: { fontSize: 30 },
  waterTitle: { fontSize: 14, fontWeight: '800', color: '#1A6A9A', marginBottom: 4 },
  waterText:  { fontSize: 13, color: '#2C5F7A', lineHeight: 18 },
});
