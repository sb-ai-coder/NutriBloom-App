import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { LayoutDashboard, CalendarDays, UtensilsCrossed, BookOpen, User } from 'lucide-react-native';

import { useApp } from '../context/AppContext';
import { COLORS } from '../theme';

import WelcomeScreen from '../screens/WelcomeScreen';
import LoginScreen from '../screens/LoginScreen';
import DashboardScreen from '../screens/DashboardScreen';
import MealPlannerScreen from '../screens/MealPlannerScreen';
import RecipesScreen from '../screens/RecipesScreen';
import RecipeDetailScreen from '../screens/RecipeDetailScreen';
import FoodDiaryScreen from '../screens/FoodDiaryScreen';
import FavoritesScreen from '../screens/FavoritesScreen';
import ProgressScreen from '../screens/ProgressScreen';
import ProfileScreen from '../screens/ProfileScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textMuted,
        tabBarStyle: {
          backgroundColor: COLORS.surface,
          borderTopColor: COLORS.border,
          borderTopWidth: 1,
          height: 68,
          paddingTop: 6,
          paddingBottom: 10,
        },
        tabBarItemStyle: {
          justifyContent: 'center',
          alignItems: 'center',
          height: 52,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
          lineHeight: 14,
          marginTop: 2,
          marginBottom: 0,
        },
        tabBarIcon: ({ color }) => {
          const iconSize = 20;
          if (route.name === 'Dashboard') return <LayoutDashboard size={iconSize} color={color} />;
          if (route.name === 'Planner') return <CalendarDays size={iconSize} color={color} />;
          if (route.name === 'Recipes') return <UtensilsCrossed size={iconSize} color={color} />;
          if (route.name === 'Diary') return <BookOpen size={iconSize} color={color} />;
          if (route.name === 'Profile') return <User size={iconSize} color={color} />;
          return null;
        },
      })}
    >
      <Tab.Screen name="Dashboard" component={DashboardScreen} />
      <Tab.Screen name="Planner" component={MealPlannerScreen} />
      <Tab.Screen name="Recipes" component={RecipesScreen} />
      <Tab.Screen name="Diary" component={FoodDiaryScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  const { isAuthenticated, isLoaded } = useApp();

  if (!isLoaded) return null;

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!isAuthenticated ? (
          <>
            <Stack.Screen name="Welcome" component={WelcomeScreen} />
            <Stack.Screen name="Login" component={LoginScreen} />
          </>
        ) : (
          <>
            <Stack.Screen name="MainTabs" component={MainTabs} />
            <Stack.Screen
              name="RecipeDetail"
              component={RecipeDetailScreen}
              options={{ headerShown: true, title: 'Recipe Details', headerTintColor: '#111827' }}
            />
            <Stack.Screen
              name="Favorites"
              component={FavoritesScreen}
              options={{ headerShown: true, title: 'Favorites', headerTintColor: '#111827' }}
            />
            <Stack.Screen
              name="Progress"
              component={ProgressScreen}
              options={{ headerShown: true, title: 'Progress', headerTintColor: '#111827' }}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
