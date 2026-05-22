/**
 * components/ResultScreen.tsx
 * Displays ML scoring results (Linear Regression + Decision Tree)
 * with animated score bars and AI feedback from Gemini.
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
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../App';
import { COLORS } from '../constants';
import { API_BASE_URL } from '../api/api.ts';
const { width } = Dimensions.get('window');

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Result'>;
  route:      RouteProp<RootStackParamList, 'Result'>;
};

interface ScoreBarProps {
  label:   string;
  emoji:   string;
  value:   number;
  max?:    number;
  color:   string;
  delay:   number;
  note?:   string;
}

function ScoreBar({ label, emoji, value, max = 10, color, delay, note }: ScoreBarProps) {
  const widthAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const timer = setTimeout(() => {
      Animated.spring(widthAnim, {
        toValue: value / max,
        tension: 60,
        friction: 8,
        useNativeDriver: false,
      }).start();
    }, delay);
    return () => clearTimeout(timer);
  }, []);

  const barWidth = widthAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <View style={scoreBarStyles.row}>
      <View style={scoreBarStyles.labelRow}>
        <Text style={scoreBarStyles.emoji}>{emoji}</Text>
        <Text style={scoreBarStyles.label}>{label}</Text>
        <Text style={[scoreBarStyles.value, { color }]}>{value}/{max}</Text>
      </View>
      <View style={scoreBarStyles.track}>
        <Animated.View style={[scoreBarStyles.fill, { width: barWidth, backgroundColor: color }]} />
      </View>
      {note && <Text style={scoreBarStyles.note}>{note}</Text>}
    </View>
  );
}

const scoreBarStyles = StyleSheet.create({
  row:      { marginBottom: 16 },
  labelRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 6, gap: 6 },
  emoji:    { fontSize: 18 },
  label:    { flex: 1, fontSize: 14, fontWeight: '700', color: COLORS.darkText },
  value:    { fontSize: 16, fontWeight: '900' },
  track:    { height: 14, backgroundColor: '#EEE', borderRadius: 7, overflow: 'hidden' },
  fill:     { height: 14, borderRadius: 7 },
  note:     { fontSize: 11, color: COLORS.lightText, marginTop: 3, fontStyle: 'italic' },
});

const QUALITY_CONFIG = {
  great: {
    emoji: '🌟', label: 'GREAT SNACK!',
    bg: '#E8F8D0', color: COLORS.brandGreen,
    message: 'Amazing! You built a super healthy snack!',
  },
  okay: {
    emoji: '👍', label: 'PRETTY GOOD!',
    bg: '#FFF3E0', color: COLORS.playfulOrange,
    message: 'Good work! A few small tweaks and it\'d be perfect!',
  },
  unhealthy: {
    emoji: '😬', label: 'NEEDS IMPROVEMENT',
    bg: '#FFE8E8', color: '#E05555',
    message: 'Don\'t worry! Try swapping some junk for fruits or veggies!',
  },
};

export default function ResultScreen({ navigation, route }: Props) {
  const { scoreData, mission } = route.params;
  const [aiFeedback, setAiFeedback] = useState<string>('');
  const [feedbackLoading, setFeedbackLoading] = useState(true);

  const confettiAnim = useRef(new Animated.Value(0)).current;
  const cardAnim     = useRef(new Animated.Value(0.8)).current;
  const cardOpacity  = useRef(new Animated.Value(0)).current;

  const quality = scoreData?.quality || 'okay';
  const config  = QUALITY_CONFIG[quality as keyof typeof QUALITY_CONFIG] || QUALITY_CONFIG.okay;

  useEffect(() => {
    // Card entrance animation
    Animated.parallel([
      Animated.spring(cardAnim, { toValue: 1, tension: 60, friction: 7, useNativeDriver: true }),
      Animated.timing(cardOpacity, { toValue: 1, duration: 400, useNativeDriver: true }),
    ]).start();

    // Confetti loop for great snacks
    if (quality === 'great') {
      Animated.loop(
        Animated.sequence([
          Animated.timing(confettiAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
          Animated.timing(confettiAnim, { toValue: 0, duration: 800, useNativeDriver: true }),
        ])
      ).start();
    }

    fetchAIFeedback();
  }, []);

  const fetchAIFeedback = async () => {
    try {
      // We call explain-ingredient for context, then build our own feedback
      // In a full Gemini integration this would call a /ai-feedback route
      const ingredients = scoreData?.ingredients_used || [];
      const res = await fetch(`${API_BASE_URL}/explain-ingredient`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ names: ingredients.slice(0, 2) }),
      });
      await res.json();
      // Build a friendly fallback message based on scores
      const h = scoreData?.health_score || 5;
      if (h >= 8) setAiFeedback(`Amazing job! Your snack is packed with nutrients. The ${ingredients[0] || 'ingredients'} you picked are great for staying strong and energized in Karachi's heat! 💪`);
      else if (h >= 5) setAiFeedback(`Nice snack! Try replacing one ingredient with a vegetable or fruit next time to boost your health score! 🥦`);
      else setAiFeedback(`Don't give up! Every snack is a learning moment. Try swapping junk food with some fruits or veggies — your body will thank you! 🌟`);
    } catch {
      setAiFeedback(`You made a snack! Every experiment in SnackLab teaches you something new about healthy eating. Keep going! 🔬`);
    } finally {
      setFeedbackLoading(false);
    }
  };

  const ingredients   = scoreData?.ingredients_used || [];
  const unknown       = scoreData?.ingredients_unknown || [];
  const healthScore   = scoreData?.health_score || 0;
  const tasteScore    = scoreData?.taste_score || 0;
  const hygieneScore  = scoreData?.hygiene_score || 0;
  const costScore     = scoreData?.cost_score || 0;
  const predictedH    = scoreData?.predicted_health || 0;

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Quality Banner */}
      <Animated.View
        style={[
          styles.qualityBanner,
          { backgroundColor: config.bg, opacity: cardOpacity, transform: [{ scale: cardAnim }] },
        ]}
      >
        <Text style={styles.qualityEmoji}>{config.emoji}</Text>
        <Text style={[styles.qualityLabel, { color: config.color }]}>{config.label}</Text>
        <Text style={styles.qualityMessage}>{config.message}</Text>

        {/* Ingredients pills */}
        <View style={styles.ingPills}>
          {ingredients.map((name: string) => (
            <View key={name} style={styles.ingPill}>
              <Text style={styles.ingPillText}>{name.replace('_', ' ')}</Text>
            </View>
          ))}
        </View>
        {unknown.length > 0 && (
          <Text style={styles.unknownText}>⚠️ Not found: {unknown.join(', ')}</Text>
        )}
      </Animated.View>

      {/* Score Bars */}
      <View style={styles.scoresCard}>
        <Text style={styles.sectionTitle}>📊 Your Snack Scores</Text>

        <ScoreBar label="Health"  emoji="❤️" value={healthScore}  color={COLORS.brandGreen}   delay={200} note={`ML Predicted: ${predictedH}/10`} />
        <ScoreBar label="Taste"   emoji="😋" value={tasteScore}   color={COLORS.playfulOrange} delay={400} />
        <ScoreBar label="Hygiene" emoji="🧼" value={hygieneScore} color="#4A90D9"              delay={600} note="Based on ingredient cleanliness" />
        <ScoreBar label="Budget"  emoji="💰" value={10 - costScore} color="#D4A017"            delay={800} note={`Cost score: ${costScore}/10 (lower = cheaper)`} />

        {/* AI explanation box */}
        <View style={styles.aiBox}>
          <Text style={styles.aiBoxTitle}>🤖 How Scores Work</Text>
          <Text style={styles.aiBoxText}>
            Your snack was scored using a <Text style={styles.bold}>Linear Regression</Text> model and classified as "{quality}" by a <Text style={styles.bold}>Decision Tree</Text> .
          </Text>
        </View>
      </View>

      {/* AI Feedback */}
      <View style={styles.feedbackCard}>
        <Text style={styles.sectionTitle}>💬 Nutri-Bot Says</Text>
        {feedbackLoading ? (
          <View style={styles.feedbackLoading}>
            <Text style={styles.feedbackLoadingText}>🤔 Analysing your snack...</Text>
          </View>
        ) : (
          <Text style={styles.feedbackText}>{aiFeedback}</Text>
        )}
      </View>

      {/* Hygiene & Water Reminder */}
      <View style={styles.hygieneCard}>
        <Text style={styles.sectionTitle}>🧼 Before You Eat!</Text>
        {[
          '💧 Use only filtered or boiled water to wash your ingredients',
          '🤲 Wash your hands with soap for 20 seconds',
          '🧽 Clean your preparation surface or plate first',
          '🌡️ In Karachi\'s heat, eat your snack within 1 hour of making it!',
        ].map((tip, i) => (
          <Text key={i} style={styles.hygieneTip}>{tip}</Text>
        ))}
      </View>

      {/* Action Buttons */}
      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.primaryBtn}
          onPress={() => navigation.navigate('SnackBuilder', { mission })}
          activeOpacity={0.85}
        >
          <Text style={styles.primaryBtnText}>🔄 Try Again!</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.secondaryBtn}
          onPress={() => navigation.navigate('Mission', {})}
          activeOpacity={0.85}
        >
          <Text style={styles.secondaryBtnText}>🎯 New Mission</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.homeBtn}
          onPress={() => navigation.navigate('Home')}
          activeOpacity={0.85}
        >
          <Text style={styles.homeBtnText}>🏠 Go Home</Text>
        </TouchableOpacity>
      </View>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bgLight },

  qualityBanner: {
    margin: 16,
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 6,
  },
  qualityEmoji:   { fontSize: 72, marginBottom: 8 },
  qualityLabel:   { fontSize: 28, fontWeight: '900', letterSpacing: 1, marginBottom: 8 },
  qualityMessage: { fontSize: 15, color: COLORS.darkText, textAlign: 'center', lineHeight: 22, marginBottom: 16 },
  ingPills:       { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6 },
  ingPill:        { backgroundColor: 'rgba(0,0,0,0.07)', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 5 },
  ingPillText:    { fontSize: 12, fontWeight: '700', color: COLORS.darkText, textTransform: 'capitalize' },
  unknownText:    { fontSize: 12, color: '#E05555', marginTop: 8, textAlign: 'center' },

  scoresCard: {
    backgroundColor: COLORS.white,
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  sectionTitle: { fontSize: 17, fontWeight: '900', color: COLORS.darkText, marginBottom: 16 },

  aiBox:      { backgroundColor: '#EEF7FF', borderRadius: 12, padding: 14, marginTop: 8, borderLeftWidth: 3, borderLeftColor: '#4A90D9' },
  aiBoxTitle: { fontSize: 13, fontWeight: '800', color: '#1A5A9A', marginBottom: 6 },
  aiBoxText:  { fontSize: 12, color: '#2C4A6A', lineHeight: 18 },
  bold:       { fontWeight: '800' },

  feedbackCard: {
    backgroundColor: COLORS.white,
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  feedbackLoading:     { padding: 12, alignItems: 'center' },
  feedbackLoadingText: { fontSize: 14, color: COLORS.lightText, fontStyle: 'italic' },
  feedbackText:        { fontSize: 15, color: COLORS.darkText, lineHeight: 24 },

  hygieneCard: {
    backgroundColor: '#E8F4FD',
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 20,
    padding: 20,
    borderLeftWidth: 4,
    borderLeftColor: '#4AA8D8',
  },
  hygieneTip: { fontSize: 13, color: '#2C5F7A', lineHeight: 22, marginBottom: 4 },

  actions:      { paddingHorizontal: 16, gap: 12 },
  primaryBtn:   { backgroundColor: COLORS.brandGreen, borderRadius: 16, paddingVertical: 18, alignItems: 'center', shadowColor: COLORS.brandGreen, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 8, elevation: 6 },
  primaryBtnText: { fontSize: 18, fontWeight: '900', color: COLORS.white, letterSpacing: 0.5 },
  secondaryBtn: { backgroundColor: COLORS.playfulOrange, borderRadius: 16, paddingVertical: 16, alignItems: 'center' },
  secondaryBtnText: { fontSize: 16, fontWeight: '800', color: COLORS.white },
  homeBtn:      { backgroundColor: COLORS.white, borderRadius: 16, paddingVertical: 16, alignItems: 'center', borderWidth: 2, borderColor: COLORS.brandGreen },
  homeBtnText:  { fontSize: 16, fontWeight: '800', color: COLORS.brandGreen },
});