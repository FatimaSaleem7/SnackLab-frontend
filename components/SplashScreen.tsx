/**
 * components/SplashScreen.tsx
 * Animated launch screen with SnackLab branding.
 * Now routes → ParentalGate (COPPA flow) → Home
 */

import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  Animated,
  StyleSheet,
  Dimensions,
} from 'react-native';

import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../App';
import { COLORS } from '../constants';

const { width, height } = Dimensions.get('window');

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Splash'>;
};

export default function SplashScreen({ navigation }: Props) {
  const logoScale = useRef(new Animated.Value(0)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const textOpacity = useRef(new Animated.Value(0)).current;
  const bubbleScale = useRef(new Animated.Value(0)).current;
  const taglineSlide = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.spring(bubbleScale, {
        toValue: 1,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }),

      Animated.parallel([
        Animated.spring(logoScale, {
          toValue: 1,
          tension: 60,
          friction: 6,
          useNativeDriver: true,
        }),
        Animated.timing(logoOpacity, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ]),

      Animated.parallel([
        Animated.timing(textOpacity, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
        Animated.spring(taglineSlide, {
          toValue: 0,
          tension: 80,
          friction: 8,
          useNativeDriver: true,
        }),
      ]),
    ]).start();

    // ======================================================
    // 🔥 UPDATED FLOW:
    // Splash → ParentalGate (NOT Home)
    // ======================================================
    const timer = setTimeout(() => {
      navigation.replace('ParentalGate', {
        returnTo: 'Home', // after COPPA, user lands here
      });
    }, 2800);

    return () => clearTimeout(timer);
  }, []);

  return (
    <View style={styles.container}>
      <Animated.View
        style={[
          styles.bgCircleLarge,
          { transform: [{ scale: bubbleScale }] },
        ]}
      />

      <Animated.View
        style={[
          styles.bgCircleSmall,
          { transform: [{ scale: bubbleScale }] },
        ]}
      />

      <Animated.View
        style={[
          styles.logoContainer,
          {
            opacity: logoOpacity,
            transform: [{ scale: logoScale }],
          },
        ]}
      >
        <Text style={styles.logoEmoji}>🥗</Text>
        <Text style={styles.appName}>SnackLab</Text>
        <Text style={styles.appNameAccent}>Explorer</Text>
      </Animated.View>

      <Animated.View
        style={{
          opacity: textOpacity,
          transform: [{ translateY: taglineSlide }],
          alignItems: 'center',
        }}
      >
        <Text style={styles.tagline}>
          Build. Learn. Eat Smart! 🌟
        </Text>
        <Text style={styles.subTagline}>
          For Karachi Kids 🇵🇰
        </Text>
      </Animated.View>

      <Animated.View
        style={[styles.emojiRow, { opacity: textOpacity }]}
      >
        {['🍎', '🥦', '🥚', '🍌', '🥜', '🍅', '💧'].map(
          (emoji, i) => (
            <Text key={i} style={styles.emojiItem}>
              {emoji}
            </Text>
          )
        )}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.brandGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },

  bgCircleLarge: {
    position: 'absolute',
    width: width * 1.2,
    height: width * 1.2,
    borderRadius: width * 0.6,
    backgroundColor: 'rgba(154, 216, 114, 0.15)',
    top: -width * 0.3,
    right: -width * 0.2,
  },

  bgCircleSmall: {
    position: 'absolute',
    width: width * 0.6,
    height: width * 0.6,
    borderRadius: width * 0.3,
    backgroundColor: 'rgba(255, 239, 145, 0.12)',
    bottom: height * 0.1,
    left: -width * 0.1,
  },

  logoContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },

  logoEmoji: {
    fontSize: 80,
    marginBottom: 8,
  },

  appName: {
    fontSize: 44,
    fontWeight: '900',
    color: COLORS.white,
    letterSpacing: 2,
  },

  appNameAccent: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.pastelYellow,
    letterSpacing: 6,
    marginTop: -8,
  },

  tagline: {
    fontSize: 18,
    color: COLORS.accentGreen,
    fontWeight: '700',
    marginTop: 16,
  },

  subTagline: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.7)',
    marginTop: 6,
    fontWeight: '500',
  },

  emojiRow: {
    position: 'absolute',
    bottom: 60,
    flexDirection: 'row',
    gap: 12,
  },

  emojiItem: {
    fontSize: 28,
  },
});