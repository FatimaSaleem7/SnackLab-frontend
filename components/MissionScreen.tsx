/**
 * components/MissionScreen.tsx
 * Displays all available missions. Uses KNN-suggested mission
 * from backend to highlight the recommended one.
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../App';
import { COLORS } from '../constants';
import { API_BASE_URL } from '../api/api.ts';

const { width } = Dimensions.get('window');

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Mission'>;
  route:      RouteProp<RootStackParamList, 'Mission'>;
};

const ALL_MISSIONS = [
  {
    id: 0, title: 'Fruit Fiesta', emoji: '🍎',
    description: 'Build a snack using only fruits!',
    goal: 'Pick 3 fruits and combine them creatively.',
    target_category: 'fruit', difficulty: 'easy',
    bgColor: '#E8F8D0', accentColor: COLORS.accentGreen,
  },
  {
    id: 1, title: 'Protein Power', emoji: '💪',
    description: 'Build a high-protein snack for energy!',
    goal: 'Combine eggs, lentils, or peanuts with a grain.',
    target_category: 'protein', difficulty: 'medium',
    bgColor: '#FFF3E0', accentColor: COLORS.playfulOrange,
  },
  {
    id: 2, title: 'Veggie Hero', emoji: '🥦',
    description: 'Make a snack packed with vegetables!',
    goal: 'Use 3 different vegetables in your snack.',
    target_category: 'vegetable', difficulty: 'medium',
    bgColor: '#E8F5E9', accentColor: COLORS.brandGreen,
  },
  {
    id: 3, title: 'Balanced Plate', emoji: '⚖️',
    description: 'Build the most balanced snack possible!',
    goal: 'Use ingredients from 3 different food groups.',
    target_category: 'mixed', difficulty: 'hard',
    bgColor: '#E3F2FD', accentColor: '#4A90D9',
  },
  {
    id: 4, title: 'Budget Bites', emoji: '💰',
    description: 'Make a healthy snack for the lowest cost!',
    goal: 'Pick healthy ingredients with low cost scores.',
    target_category: 'low_cost', difficulty: 'easy',
    bgColor: '#FFF9E0', accentColor: '#D4A017',
  },
];

const DIFFICULTY_LABELS: Record<string, { label: string; color: string }> = {
  easy:   { label: 'EASY',   color: COLORS.accentGreen },
  medium: { label: 'MEDIUM', color: COLORS.playfulOrange },
  hard:   { label: 'HARD',   color: '#E05555' },
};

export default function MissionScreen({ navigation, route }: Props) {
  const [suggestedId, setSuggestedId] = useState<number | null>(null);
  const [loading, setLoading]         = useState(true);

  useEffect(() => {
    fetchSuggested();
  }, []);

  const fetchSuggested = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/suggest-mission`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ past_snacks: [], completed_missions: [] }),
      });
      const data = await res.json();
      setSuggestedId(data?.mission?.id ?? 0);
    } catch {
      setSuggestedId(0);
    } finally {
      setLoading(false);
    }
  };

  const handleStartMission = (mission: typeof ALL_MISSIONS[0]) => {
    navigation.navigate('SnackBuilder', { mission });
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Choose a Mission</Text>
        <View style={{ width: 70 }} />
      </View>

      <Text style={styles.subtitle}>
        The AI has picked a mission just for you! ✨
      </Text>

      {loading ? (
        <ActivityIndicator color={COLORS.brandGreen} style={{ marginTop: 40 }} />
      ) : (
        ALL_MISSIONS.map(mission => {
          const isSuggested = mission.id === suggestedId;
          const diff = DIFFICULTY_LABELS[mission.difficulty];

          return (
            <View key={mission.id} style={[styles.cardWrapper, isSuggested && styles.suggestedWrapper]}>
              {isSuggested && (
                <View style={styles.suggestedBanner}>
                  <Text style={styles.suggestedBannerText}>⭐ AI RECOMMENDS THIS FOR YOU</Text>
                </View>
              )}
              <View style={[styles.card, { backgroundColor: mission.bgColor }, isSuggested && styles.suggestedCard]}>
                <View style={styles.cardTop}>
                  <Text style={styles.cardEmoji}>{mission.emoji}</Text>
                  <View style={styles.cardTitleArea}>
                    <Text style={styles.cardTitle}>{mission.title}</Text>
                    <View style={[styles.diffChip, { backgroundColor: diff.color }]}>
                      <Text style={styles.diffChipText}>{diff.label}</Text>
                    </View>
                  </View>
                </View>

                <Text style={styles.cardDesc}>{mission.description}</Text>

                <View style={styles.goalRow}>
                  <Text style={styles.goalIcon}>🎯</Text>
                  <Text style={styles.goalText}>{mission.goal}</Text>
                </View>

                <TouchableOpacity
                  style={[styles.startBtn, { backgroundColor: mission.accentColor }]}
                  onPress={() => handleStartMission(mission)}
                  activeOpacity={0.85}
                >
                  <Text style={styles.startBtnText}>
                    {isSuggested ? '🚀 START RECOMMENDED MISSION' : '▶ Start This Mission'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          );
        })
      )}

      {/* KNN explanation for students */}
      <View style={styles.aiExplainCard}>
        <Text style={styles.aiExplainTitle}>🤖 How the AI Picks Your Mission</Text>
        <Text style={styles.aiExplainText}>
          The app uses a <Text style={styles.bold}>K-Nearest Neighbors (KNN)</Text> algorithm — the same one used in your AI lab! It looks at your past snack scores (health, taste, hygiene, cost) and finds the mission profile most similar to your eating habits.
        </Text>
      </View>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bgLight },

  header: {
    backgroundColor: COLORS.brandGreen,
    paddingTop: 56,
    paddingBottom: 20,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  backBtn:     { padding: 4 },
  backText:    { color: COLORS.pastelYellow, fontWeight: '700', fontSize: 15 },
  headerTitle: { fontSize: 20, fontWeight: '900', color: COLORS.white },
  subtitle:    { fontSize: 14, color: COLORS.lightText, textAlign: 'center', marginVertical: 16, fontWeight: '500' },

  cardWrapper:      { marginHorizontal: 16, marginBottom: 16 },
  suggestedWrapper: { },

  suggestedBanner: {
    backgroundColor: COLORS.brandGreen,
    borderTopLeftRadius: 14,
    borderTopRightRadius: 14,
    paddingVertical: 6,
    paddingHorizontal: 12,
    alignItems: 'center',
  },
  suggestedBannerText: { color: COLORS.pastelYellow, fontSize: 11, fontWeight: '800', letterSpacing: 1.5 },

  card: {
    borderRadius: 18,
    padding: 18,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  suggestedCard: {
    borderTopLeftRadius: 0,
    borderTopRightRadius: 0,
    borderWidth: 2,
    borderColor: COLORS.brandGreen,
    borderTopWidth: 0,
  },

  cardTop:      { flexDirection: 'row', alignItems: 'center', marginBottom: 12, gap: 12 },
  cardEmoji:    { fontSize: 44 },
  cardTitleArea: { flex: 1 },
  cardTitle:    { fontSize: 20, fontWeight: '900', color: COLORS.darkText, marginBottom: 6 },
  diffChip:     { alignSelf: 'flex-start', borderRadius: 20, paddingHorizontal: 10, paddingVertical: 3 },
  diffChipText: { fontSize: 10, fontWeight: '800', color: COLORS.white, letterSpacing: 1 },

  cardDesc:  { fontSize: 14, color: COLORS.lightText, marginBottom: 12, lineHeight: 20 },
  goalRow:   { flexDirection: 'row', alignItems: 'flex-start', gap: 8, marginBottom: 16 },
  goalIcon:  { fontSize: 16, marginTop: 1 },
  goalText:  { flex: 1, fontSize: 13, color: COLORS.darkText, fontWeight: '500', lineHeight: 19 },

  startBtn:     { borderRadius: 12, paddingVertical: 14, alignItems: 'center' },
  startBtnText: { fontSize: 14, fontWeight: '900', color: COLORS.white, letterSpacing: 0.5 },

  aiExplainCard: {
    backgroundColor: '#EEF7FF',
    marginHorizontal: 16,
    borderRadius: 16,
    padding: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#4A90D9',
  },
  aiExplainTitle: { fontSize: 14, fontWeight: '800', color: '#1A5A9A', marginBottom: 8 },
  aiExplainText:  { fontSize: 13, color: '#2C4A6A', lineHeight: 20 },
  bold:           { fontWeight: '800' },
});

