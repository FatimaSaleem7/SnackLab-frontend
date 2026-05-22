/**
 * components/ParentalGate.tsx
 * COPPA 2025 Compliant Parental Gate
 *
 * Privacy by Design:
 * - No real names stored
 * - No biometrics
 * - Hard math challenge only adults can solve easily
 * - No data saved until Verifiable Parental Consent (VPC) is passed
 *
 * Math challenge: multi-step arithmetic (e.g., "What is 17 × 4 + 9?")
 * Children under 10 cannot reliably solve these quickly.
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Alert,
  ScrollView,
  Dimensions,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../App';
import { COLORS } from '../constants';

const { width } = Dimensions.get('window');

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'ParentalGate'>;
  route:      RouteProp<RootStackParamList, 'ParentalGate'>;
};

interface MathChallenge {
  question: string;
  answer:   number;
}

function generateChallenge(): MathChallenge {
  const challenges: MathChallenge[] = [
    { question: 'What is 17 × 4 + 9?',           answer: 77  },
    { question: 'What is 144 ÷ 12 + 23?',         answer: 35  },
    { question: 'What is 8² - 7 × 3?',            answer: 43  },
    { question: 'What is (15 + 27) × 3 - 6?',     answer: 120 },
    { question: 'What is 256 ÷ 8 + 19 - 7?',      answer: 44  },
    { question: 'What is 13 × 7 - 4²?',           answer: 75  },
    { question: 'What is (100 - 36) ÷ 8 + 12?',   answer: 20  },
    { question: 'What is 9³ ÷ 27 + 16?',          answer: 43  },
    { question: 'What is (42 + 58) ÷ 5 × 3?',     answer: 60  },
    { question: 'What is 11 × 11 - 3 × 7?',       answer: 100 },
  ];
  return challenges[Math.floor(Math.random() * challenges.length)];
}

export default function ParentalGate({ navigation, route }: Props) {
  const returnTo = route.params?.returnTo || 'Home';
  const returnParams = route.params?.returnParams || undefined;

  const [challenge, setChallenge]   = useState<MathChallenge>(generateChallenge());
  const [answer, setAnswer]         = useState('');
  const [attempts, setAttempts]     = useState(0);
  const [locked, setLocked]         = useState(false);
  const [lockTimer, setLockTimer]   = useState(30);
  const [agreed, setAgreed]         = useState(false);
  const [step, setStep]             = useState<'info' | 'math' | 'consent'>('info');

  const shakeAnim   = useRef(new Animated.Value(0)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(progressAnim, {
      toValue: step === 'info' ? 0.33 : step === 'math' ? 0.66 : 1,
      duration: 300,
      useNativeDriver: false,
    }).start();
  }, [step]);

  useEffect(() => {
    // FIX: Change NodeJS.Timeout to any or let JavaScript infer the type
    let interval: any;
    
    if (locked && lockTimer > 0) {
      interval = setInterval(() => {
        setLockTimer(t => {
          if (t <= 1) {
            setLocked(false);
            setAttempts(0);
            setChallenge(generateChallenge());
            setAnswer('');
            return 30;
          }
          return t - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [locked, lockTimer]); // Added lockTimer to dependency array safely

  const shake = () => {
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: 10,  duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -10, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 10,  duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0,   duration: 60, useNativeDriver: true }),
    ]).start();
  };

  const handleVerify = () => {
    const userAnswer = parseInt(answer.trim(), 10);

    if (isNaN(userAnswer)) {
      Alert.alert('Please enter a number', 'Type your answer using digits only.');
      return;
    }

    if (userAnswer === challenge.answer) {
      // Correct — proceed to consent
      setStep('consent');
    } else {
      // Wrong answer
      const newAttempts = attempts + 1;
      setAttempts(newAttempts);
      shake();
      setAnswer('');
      setChallenge(generateChallenge()); // New challenge each wrong attempt

      if (newAttempts >= 3) {
        setLocked(true);
      } else {
        Alert.alert(
          'Not quite right!',
          `${3 - newAttempts} attempts remaining. A new question has been generated.`,
        );
      }
    }
  };

  const handleConsent = () => {
    if (!agreed) {
      Alert.alert('Please agree', 'You must read and agree to the privacy terms to continue.');
      return;
    }
    // Navigate to the return destination
    const { returnTo, returnParams } = route.params;
    navigation.navigate(returnTo as any, returnParams);
  };

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Header */}
      <View style={styles.header}>
        {/* <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backText}>✕</Text>
        </TouchableOpacity> */}
        <Text style={styles.headerTitle}>                         Parent Verification     </Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Progress bar */}
      <View style={styles.progressBar}>
        <Animated.View style={[styles.progressFill, { width: progressWidth }]} />
      </View>

      {/* STEP 1: Information */}
      {step === 'info' && (
        <Animated.View style={styles.stepContainer}>
          <Text style={styles.stepEmoji}>👨‍👩‍👧</Text>
          <Text style={styles.stepTitle}>Hey Parent!</Text>
          <Text style={styles.stepDesc}>
            SnackLab Explorer takes children's privacy seriously.
            We follow <Text style={styles.bold}>COPPA 2025</Text> — the Children's Online Privacy Protection Act.
          </Text>

          <View style={styles.privacyCard}>
            <Text style={styles.privacyTitle}>🔒 Our Privacy Promise</Text>
            {[
              '✅ No real names are ever stored',
              '✅ No photos or biometrics collected',
              '✅ No location data stored',
              '✅ Child uses anonymous session only',
              '✅ No ads or data selling — ever',
              '✅ You can delete all data anytime',
            ].map((item, i) => (
              <Text key={i} style={styles.privacyItem}>{item}</Text>
            ))}
          </View>

          <TouchableOpacity style={styles.primaryBtn} onPress={() => setStep('math')} activeOpacity={0.85}>
            <Text style={styles.primaryBtnText}>I'm the Parent — Continue →</Text>
          </TouchableOpacity>
           {/* <TouchableOpacity onPress={() => navigation.goBack()}>
            <Text style={styles.cancelText}>I'm the Child — Go Back</Text>
          </TouchableOpacity>  */}
        </Animated.View>
      )}

      {/* STEP 2: Math Challenge */}
      {step === 'math' && (
        <Animated.View style={[styles.stepContainer, { transform: [{ translateX: shakeAnim }] }]}>
          <Text style={styles.stepEmoji}>🧮</Text>
          <Text style={styles.stepTitle}>Parent Math Check</Text>
          <Text style={styles.stepDesc}>
            Please solve this to confirm you are an adult. Children should ask a parent for help!
          </Text>

          {locked ? (
            <View style={styles.lockCard}>
              <Text style={styles.lockEmoji}>🔒</Text>
              <Text style={styles.lockTitle}>Too many attempts</Text>
              <Text style={styles.lockText}>Please wait {lockTimer} seconds before trying again.</Text>
            </View>
          ) : (
            <>
              <View style={styles.mathCard}>
                <Text style={styles.mathQuestion}>{challenge.question}</Text>
              </View>

              <TextInput
                style={styles.answerInput}
                value={answer}
                onChangeText={setAnswer}
                keyboardType="number-pad"
                placeholder="Type your answer here"
                placeholderTextColor={COLORS.lightText}
                maxLength={6}
                autoFocus
              />

              {attempts > 0 && (
                <Text style={styles.attemptsText}>
                  ⚠️ {3 - attempts} attempts remaining
                </Text>
              )}

              <TouchableOpacity style={styles.primaryBtn} onPress={handleVerify} activeOpacity={0.85}>
                <Text style={styles.primaryBtnText}>Verify Answer ✓</Text>
              </TouchableOpacity>
            </>
          )}
        </Animated.View>
      )}

      {/* STEP 3: Consent */}
      {step === 'consent' && (
        <Animated.View style={styles.stepContainer}>
          <Text style={styles.stepEmoji}>📋</Text>
          <Text style={styles.stepTitle}>Parental Consent</Text>
          <Text style={styles.stepDesc}>
            Please review and give consent for your child to use cloud features.
          </Text>

          <View style={styles.consentBox}>
            <Text style={styles.consentText}>
              I understand that:{'\n\n'}
              • My child's activity data will be saved to track learning progress{'\n'}
              • Only anonymous session IDs are used (no real names){'\n'}
              • I can request data deletion at any time by contacting support{'\n'}
              • This app is designed for children aged 6–15 in Karachi, Pakistan{'\n'}
              • No commercial profiling or targeted advertising will occur{'\n\n'}
              This consent complies with COPPA 2025 (USA) and Pakistan's PECA data protection guidelines.
            </Text>
          </View>

          <TouchableOpacity
            style={styles.checkboxRow}
            onPress={() => setAgreed(!agreed)}
            activeOpacity={0.8}
          >
            <View style={[styles.checkbox, agreed && styles.checkboxChecked]}>
              {agreed && <Text style={styles.checkmark}>✓</Text>}
            </View>
            <Text style={styles.checkboxLabel}>I agree to the above terms as the parent/guardian</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.primaryBtn, !agreed && styles.btnDisabled]}
            onPress={handleConsent}
            activeOpacity={0.85}
          >
            <Text style={styles.primaryBtnText}>Give Consent & Continue 🎉</Text>
          </TouchableOpacity>
        </Animated.View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bgLight },
  content:   { paddingBottom: 40 },

  header: {
    backgroundColor: COLORS.brandGreen,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 56,
    paddingBottom: 16,
    paddingHorizontal: 16,
  },
    backBtn:     { padding: 8 },
  backText:    { fontSize: 18, color: COLORS.white, fontWeight: '700' },
  headerTitle: { fontSize: 18, fontWeight: '800', color: COLORS.white },

  progressBar: { height: 6, backgroundColor: 'rgba(70,132,50,0.2)', marginHorizontal: 0 },
  progressFill: { height: 6, backgroundColor: COLORS.brandGreen },

  stepContainer: { padding: 24, alignItems: 'center' },
  stepEmoji:     { fontSize: 64, marginVertical: 16 },
  stepTitle:     { fontSize: 26, fontWeight: '900', color: COLORS.darkText, marginBottom: 12, textAlign: 'center' },
  stepDesc:      { fontSize: 15, color: COLORS.lightText, textAlign: 'center', lineHeight: 22, marginBottom: 24 },
  bold:          { fontWeight: '800', color: COLORS.darkText },

  privacyCard: { backgroundColor: COLORS.white, borderRadius: 16, padding: 20, width: '100%', marginBottom: 24, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 8, elevation: 3 },
  privacyTitle: { fontSize: 15, fontWeight: '800', color: COLORS.brandGreen, marginBottom: 12 },
  privacyItem:  { fontSize: 14, color: COLORS.darkText, marginBottom: 6, lineHeight: 20 },

  mathCard: { backgroundColor: COLORS.pastelYellow, borderRadius: 20, padding: 28, width: '100%', alignItems: 'center', marginBottom: 20, borderWidth: 3, borderColor: COLORS.playfulOrange },
  mathQuestion: { fontSize: 24, fontWeight: '900', color: COLORS.darkText, textAlign: 'center', lineHeight: 36 },

  answerInput: {
    width: '100%', backgroundColor: COLORS.white, borderRadius: 14,
    borderWidth: 2, borderColor: COLORS.accentGreen,
    padding: 16, fontSize: 22, fontWeight: '700', color: COLORS.darkText,
    textAlign: 'center', marginBottom: 12,
  },
  attemptsText: { fontSize: 13, color: COLORS.errorRed, fontWeight: '600', marginBottom: 12 },

  lockCard: { backgroundColor: '#FFE8E8', borderRadius: 16, padding: 24, alignItems: 'center', width: '100%', marginBottom: 24 },
  lockEmoji: { fontSize: 48, marginBottom: 8 },
  lockTitle: { fontSize: 18, fontWeight: '800', color: COLORS.errorRed, marginBottom: 8 },
  lockText:  { fontSize: 14, color: COLORS.lightText, textAlign: 'center' },

  consentBox: { backgroundColor: COLORS.white, borderRadius: 14, padding: 16, width: '100%', marginBottom: 20, maxHeight: 240 },
  consentText: { fontSize: 13, color: COLORS.darkText, lineHeight: 20 },

  checkboxRow:    { flexDirection: 'row', alignItems: 'flex-start', width: '100%', marginBottom: 24, gap: 12 },
  checkbox:       { width: 28, height: 28, borderRadius: 8, borderWidth: 2, borderColor: COLORS.brandGreen, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.white },
  checkboxChecked: { backgroundColor: COLORS.brandGreen },
  checkmark:      { color: COLORS.white, fontWeight: '900', fontSize: 16 },
  checkboxLabel:  { flex: 1, fontSize: 14, color: COLORS.darkText, lineHeight: 20, fontWeight: '500' },

  primaryBtn:     { backgroundColor: COLORS.brandGreen, borderRadius: 16, paddingVertical: 18, paddingHorizontal: 32, width: '100%', alignItems: 'center', marginBottom: 12, shadowColor: COLORS.brandGreen, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.35, shadowRadius: 8, elevation: 5 },
  primaryBtnText: { fontSize: 17, fontWeight: '900', color: COLORS.white, letterSpacing: 0.5 },
  btnDisabled:    { backgroundColor: '#B0CCB0', shadowOpacity: 0 },
  cancelText:     { fontSize: 14, color: COLORS.lightText, fontWeight: '600', padding: 8 },
});
