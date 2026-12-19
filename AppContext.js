import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { RECIPES } from '../data/recipes';

const STORAGE_KEY = '@nutribloom_app_state_v1';

const getTodayStr = () => new Date().toISOString().split('T')[0];

const getOffsetDateStr = (offsetDays) => {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().split('T')[0];
};

export const DEMO_USER = {
  name: 'Ayesha Khan',
  email: 'ayesha.khan@nutribloom.pk',
  city: 'Islamabad',
  gender: 'female',
  age: 27,
  heightCm: 164,
  weightKg: 62.5,
  activityLevel: 'moderate',
  goal: 'maintain',
  calorieGoal: 1800,
  proteinGoal: 110,
  carbsGoal: 200,
  fatGoal: 60,
  streak: 7,
};

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const generateBalancedWeekPlan = () => {
  const breakfasts = RECIPES.filter((r) => r.category === 'Breakfast');
  const lunches = RECIPES.filter((r) => r.category === 'Lunch');
  const dinners = RECIPES.filter((r) => r.category === 'Dinner');
  const snacks = RECIPES.filter((r) => r.category === 'Snacks');

  const plan = {};
  DAYS.forEach((day, idx) => {
    plan[day] = {
      Breakfast: breakfasts[idx % breakfasts.length].id,
      Lunch: lunches[idx % lunches.length].id,
      Dinner: dinners[idx % dinners.length].id,
      Snacks: snacks[idx % snacks.length].id,
    };
  });
  return plan;
};

const createInitialDemoState = () => {
  const today = getTodayStr();
  return {
    isAuthenticated: false,
    user: { ...DEMO_USER },
    diary: {
      [today]: [
        { id: 'd1', recipeId: 'vegetable-omelette', mealType: 'Breakfast', servings: 1, timestamp: '08:30 AM' },
        { id: 'd2', recipeId: 'daal-chawal', mealType: 'Lunch', servings: 1, timestamp: '01:15 PM' },
        { id: 'd3', recipeId: 'chana-chaat', mealType: 'Snacks', servings: 1, timestamp: '05:00 PM' },
      ],
      [getOffsetDateStr(-1)]: [
        { id: 'd4', recipeId: 'anda-paratha', mealType: 'Breakfast', servings: 1, timestamp: '08:45 AM' },
        { id: 'd5', recipeId: 'chicken-pulao', mealType: 'Lunch', servings: 1, timestamp: '01:30 PM' },
        { id: 'd6', recipeId: 'chicken-tikka', mealType: 'Dinner', servings: 1, timestamp: '08:00 PM' },
      ],
    },
    waterByDate: {
      [today]: 5,
    },
    favorites: ['chicken-biryani', 'daal-chawal', 'chicken-tikka', 'chana-chaat'],
    mealPlan: generateBalancedWeekPlan(),
    weightLogs: [
      { date: getOffsetDateStr(-21), weight: 64.2 },
      { date: getOffsetDateStr(-14), weight: 63.6 },
      { date: getOffsetDateStr(-7), weight: 63.0 },
      { date: today, weight: 62.5 },
    ],
  };
};

const AppContext = createContext(null);

export const AppProvider = ({ children }) => {
  const [state, setState] = useState(createInitialDemoState);
  const [isLoaded, setIsLoaded] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type, id: Date.now() });
    setTimeout(() => {
      setToast((prev) => (prev && Date.now() - prev.id >= 2400 ? null : prev));
    }, 2600);
  }, []);

  useEffect(() => {
    const loadState = async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          setState((prev) => ({ ...prev, ...parsed }));
        }
      } catch (e) {
        // Fallback to initial demo state
      } finally {
        setIsLoaded(true);
      }
    };
    loadState();
  }, []);

  useEffect(() => {
    if (!isLoaded) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state)).catch(() => {});
  }, [state, isLoaded]);

  const demoLogin = () => {
    setState((prev) => ({
      ...prev,
      isAuthenticated: true,
      user: prev.user?.email ? prev.user : { ...DEMO_USER },
    }));
    showToast('Welcome back, Ayesha Khan!');
  };

  const signIn = (email) => {
    setState((prev) => ({
      ...prev,
      isAuthenticated: true,
      user: {
        ...prev.user,
        email: email || DEMO_USER.email,
      },
    }));
    showToast('Signed in successfully');
  };

  const signUp = (name, email, city) => {
    setState((prev) => ({
      ...prev,
      isAuthenticated: true,
      user: {
        ...DEMO_USER,
        name: name || 'New Member',
        email: email || 'member@nutribloom.pk',
        city: city || 'Islamabad',
        streak: 1,
      },
    }));
    showToast('Account created! Welcome to NutriBloom.');
  };

  const signOut = () => {
    setState((prev) => ({ ...prev, isAuthenticated: false }));
    showToast('Signed out');
  };

  const addDiaryEntry = (recipeId, mealType = 'Lunch', servings = 1, dateStr = getTodayStr()) => {
    const recipe = RECIPES.find((r) => r.id === recipeId);
    if (!recipe) return;
    const entry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      recipeId,
      mealType,
      servings,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setState((prev) => {
      const existing = prev.diary[dateStr] || [];
      return {
        ...prev,
        diary: {
          ...prev.diary,
          [dateStr]: [...existing, entry],
        },
      };
    });
    showToast(`Added ${recipe.name} to ${mealType}`);
  };

  const removeDiaryEntry = (entryId, dateStr = getTodayStr()) => {
    setState((prev) => {
      const existing = prev.diary[dateStr] || [];
      return {
        ...prev,
        diary: {
          ...prev.diary,
          [dateStr]: existing.filter((item) => item.id !== entryId),
        },
      };
    });
    showToast('Removed from Food Diary');
  };

  const setWaterGlasses = (glasses, dateStr = getTodayStr()) => {
    const clamped = Math.max(0, Math.min(8, glasses));
    setState((prev) => ({
      ...prev,
      waterByDate: {
        ...prev.waterByDate,
        [dateStr]: clamped,
      },
    }));
  };

  const toggleFavorite = (recipeId) => {
    const recipe = RECIPES.find((r) => r.id === recipeId);
    setState((prev) => {
      const exists = prev.favorites.includes(recipeId);
      const nextFavs = exists
        ? prev.favorites.filter((id) => id !== recipeId)
        : [...prev.favorites, recipeId];
      showToast(exists ? `Removed ${recipe?.name || 'dish'} from Favorites` : `Saved ${recipe?.name || 'dish'} to Favorites`);
      return { ...prev, favorites: nextFavs };
    });
  };

  const updateMealPlanSlot = (day, mealType, recipeId) => {
    setState((prev) => ({
      ...prev,
      mealPlan: {
        ...prev.mealPlan,
        [day]: {
          ...(prev.mealPlan[day] || {}),
          [mealType]: recipeId,
        },
      },
    }));
    showToast(`Updated ${day} ${mealType}`);
  };

  const regenerateMealPlan = () => {
    setState((prev) => ({
      ...prev,
      mealPlan: generateBalancedWeekPlan(),
    }));
    showToast('Generated balanced 7-day Pakistani meal plan');
  };

  const addWeightLog = (weightKg) => {
    const num = parseFloat(weightKg);
    if (isNaN(num) || num <= 20 || num > 300) {
      showToast('Please enter a valid weight in kg', 'error');
      return;
    }
    const today = getTodayStr();
    setState((prev) => {
      const filtered = prev.weightLogs.filter((w) => w.date !== today);
      return {
        ...prev,
        user: { ...prev.user, weightKg: num },
        weightLogs: [...filtered, { date: today, weight: num }].sort((a, b) => a.date.localeCompare(b.date)),
      };
    });
    showToast(`Logged weight: ${num} kg`);
  };

  const updateProfile = (updates) => {
    setState((prev) => ({
      ...prev,
      user: { ...prev.user, ...updates },
    }));
    showToast('Profile & calorie target updated');
  };

  const resetDemoData = async () => {
    const fresh = { ...createInitialDemoState(), isAuthenticated: true };
    setState(fresh);
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch (e) {}
    showToast('Demo data reset to Ayesha Khan defaults');
  };

  const getDailyTotals = (dateStr = getTodayStr()) => {
    const entries = state.diary[dateStr] || [];
    return entries.reduce(
      (acc, entry) => {
        const recipe = RECIPES.find((r) => r.id === entry.recipeId);
        if (!recipe) return acc;
        const mult = entry.servings || 1;
        return {
          calories: acc.calories + Math.round(recipe.calories * mult),
          protein: acc.protein + Math.round(recipe.protein * mult),
          carbs: acc.carbs + Math.round(recipe.carbs * mult),
          fat: acc.fat + Math.round(recipe.fat * mult),
        };
      },
      { calories: 0, protein: 0, carbs: 0, fat: 0 }
    );
  };

  return (
    <AppContext.Provider
      value={{
        ...state,
        isLoaded,
        toast,
        showToast,
        demoLogin,
        signIn,
        signUp,
        signOut,
        addDiaryEntry,
        removeDiaryEntry,
        setWaterGlasses,
        toggleFavorite,
        updateMealPlanSlot,
        regenerateMealPlan,
        addWeightLog,
        updateProfile,
        resetDemoData,
        getDailyTotals,
        getTodayStr,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
};
