/**
 * App.tsx — SnackLab Explorer
 * Main entry point (React Native CLI — NO Expo)
 *
 * Navigation Stack:
 * SplashScreen → HomeScreen
 * → ParentalGateScreen → MissionScreen
 * → SnackBuilderScreen → ResultScreen
 * → IngredientDetailScreen
 */

import React from 'react';
import { StatusBar } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { COLORS } from './constants'; // Import from standalone constants file

// Screens
import SplashScreen     from './components/SplashScreen';
import HomeScreen       from './components/HomeScreen';
import ParentalGate     from './components/ParentalGate';
import MissionScreen    from './components/MissionScreen';
import SnackBuilder     from './components/SnackBuilder';
import ResultScreen     from './components/ResultScreen';
import IngredientDetail from './components/IngredientDetail';

// Explicit Types for Shared Data Shapes
export interface MissionType {
  id?: number | string;
  title: string;
  goal?: string;
  description?: string;
  difficulty?: string;
}

export interface ScoreDataType {
  quality?: 'great' | 'okay' | 'unhealthy';
  ingredients_used?: string[];
  ingredients_unknown?: string[];
  health_score?: number;
  taste_score?: number;
  hygiene_score?: number;
  cost_score?: number;
  predicted_health?: number;
}

// Types
export type RootStackParamList = {
  Splash:           undefined;
  Home:             undefined;
  ParentalGate:     { returnTo: string; returnParams?: object };
  Mission:          { missionData?: object };
  SnackBuilder:     { mission?: MissionType | null };
  Result:           { scoreData: ScoreDataType; mission?: MissionType | null };
  IngredientDetail: { ingredientName: string };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App(): React.JSX.Element {
  return (
    <NavigationContainer>
      <StatusBar
        barStyle="light-content"
        backgroundColor={COLORS.brandGreen}
        translucent={false}
      />
      <Stack.Navigator
        initialRouteName="Splash"
        screenOptions={{
          headerShown: false,
          animation: 'slide_from_right',
          gestureEnabled: true,
        }}
      >
        <Stack.Screen name="Splash"           component={SplashScreen} />
        <Stack.Screen name="Home"             component={HomeScreen} />
        <Stack.Screen
          name="ParentalGate"
          component={ParentalGate}
          options={{ animation: 'slide_from_bottom' }}
        />
        <Stack.Screen name="Mission"          component={MissionScreen} />
        <Stack.Screen name="SnackBuilder"     component={SnackBuilder} />
        <Stack.Screen
          name="Result"
          component={ResultScreen}
          options={{ animation: 'fade' }}
        />
        <Stack.Screen
          name="IngredientDetail"
          component={IngredientDetail}
          options={{ animation: 'slide_from_bottom' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}