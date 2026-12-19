import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Flame, Droplets, Plus, Heart, TrendingUp, BookOpen } from 'lucide-react-native';
import { useApp } from '../context/AppContext';
import { RECIPES } from '../data/recipes';
import CalorieRing from '../components/CalorieRing';
import SafeRecipeImage from '../components/SafeRecipeImage';
import { COLORS, RADIUS, SHADOWS } from '../theme';

const WEEKLY_DATA = [
  { day: 'Mon', kcal: 1720 },
  { day: 'Tue', kcal: 1850 },
  { day: 'Wed', kcal: 1640 },
  { day: 'Thu', kcal: 1790 },
  { day: 'Fri', kcal: 1910 },
  { day: 'Sat', kcal: 1760 },
  { day: 'Sun', kcal: 1680 },
];

export default function DashboardScreen({ navigation }) {
  const { user, diary, waterByDate, setWaterGlasses, getDailyTotals, getTodayStr } = useApp();
  const today = getTodayStr();
  const totals = getDailyTotals(today);
  const water = waterByDate[today] || 0;
  const todayEntries = diary[today] || [];

  const renderMacroBar = (label, current, goal, color) => {
    const pct = goal > 0 ? Math.min((current / goal) * 100, 100) : 0;
    return (
      <View style={styles.macroItem}>
        <View style={styles.macroHeader}>
          <Text style={styles.macroLabel}>{label}</Text>
          <Text style={styles.macroValue}>
            {current}g / {goal}g
          </Text>
        </View>
        <View style={styles.macroTrack}>
          <View style={[styles.macroFill, { width: `${pct}%`, backgroundColor: color }]} />
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.greeting}>Good day, {user.name.split(' ')[0]}</Text>
            <Text style={styles.subGreeting}>{user.city} • {user.calorieGoal} kcal daily target</Text>
          </View>
          <View style={styles.streakBadge}>
            <Flame size={15} color={COLORS.amber} fill={COLORS.amber} />
            <Text style={styles.streakText}>{user.streak}d streak</Text>
          </View>
        </View>

        <View style={styles.card}>
          <View style={styles.ringRow}>
            <CalorieRing consumed={totals.calories} goal={user.calorieGoal} />
            <View style={styles.macrosCol}>
              {renderMacroBar('Protein', totals.protein, user.proteinGoal, COLORS.primary)}
              {renderMacroBar('Carbs', totals.carbs, user.carbsGoal, COLORS.blue)}
              {renderMacroBar('Fats', totals.fat, user.fatGoal, COLORS.amber)}
            </View>
          </View>
        </View>

        <View style={styles.quickNavRow}>
          <TouchableOpacity
            style={styles.quickNavBtn}
            onPress={() => navigation.navigate('Diary')}
          >
            <BookOpen size={18} color={COLORS.primary} />
            <Text style={styles.quickNavText}>Food Diary</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.quickNavBtn}
            onPress={() => navigation.navigate('Favorites')}
          >
            <Heart size={18} color={COLORS.rose} />
            <Text style={styles.quickNavText}>Favorites</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.quickNavBtn}
            onPress={() => navigation.navigate('Progress')}
          >
            <TrendingUp size={18} color={COLORS.blue} />
            <Text style={styles.quickNavText}>Progress</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.cardTitleRow}>
              <Droplets size={18} color={COLORS.blue} />
              <Text style={styles.cardTitle}>Hydration Tracker</Text>
            </View>
            <Text style={styles.waterCount}>{water} / 8 glasses</Text>
          </View>
          <View style={styles.glassesRow}>
            {[1, 2, 3, 4, 5, 6, 7, 8].map((num) => {
              const filled = num <= water;
              return (
                <TouchableOpacity
                  key={num}
                  style={[styles.glassBtn, filled && styles.glassBtnFilled]}
                  onPress={() => setWaterGlasses(filled && num === water ? num - 1 : num, today)}
                >
                  <Droplets size={16} color={filled ? '#FFFFFF' : COLORS.blue} />
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Weekly Calorie Trend</Text>
            <Text style={styles.chartSub}>Goal: {user.calorieGoal} kcal</Text>
          </View>
          <View style={styles.chartRow}>
            {WEEKLY_DATA.map((d) => {
              const barHeight = Math.min(Math.max((d.kcal / 2200) * 90, 14), 90);
              const isToday = d.day === 'Sun';
              return (
                <View key={d.day} style={styles.barCol}>
                  <Text style={styles.barValue}>{d.kcal}</Text>
                  <View style={styles.barTrack}>
                    <View
                      style={[
                        styles.barFill,
                        { height: barHeight },
                        isToday && { backgroundColor: COLORS.primary },
                      ]}
                    />
                  </View>
                  <Text style={[styles.barDay, isToday && { color: COLORS.primary, fontWeight: '700' }]}>
                    {d.day}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Today's Meals</Text>
          <TouchableOpacity
            style={styles.addSmallBtn}
            onPress={() => navigation.navigate('Recipes')}
          >
            <Plus size={15} color={COLORS.primary} />
            <Text style={styles.addSmallText}>Log Meal</Text>
          </TouchableOpacity>
        </View>

        {todayEntries.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>No meals logged today yet. Tap "Log Meal" to add one.</Text>
          </View>
        ) : (
          todayEntries.map((entry) => {
            const recipe = RECIPES.find((r) => r.id === entry.recipeId);
            if (!recipe) return null;
            return (
              <TouchableOpacity
                key={entry.id}
                style={styles.mealRow}
                onPress={() => navigation.navigate('RecipeDetail', { recipeId: recipe.id })}
              >
                <SafeRecipeImage imageKey={recipe.imageKey} style={styles.mealThumb} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.mealName}>{recipe.name}</Text>
                  <Text style={styles.mealMeta}>
                    {entry.mealType} • {entry.servings} serving(s) • {entry.timestamp}
                  </Text>
                </View>
                <Text style={styles.mealKcal}>{Math.round(recipe.calories * entry.servings)} kcal</Text>
              </TouchableOpacity>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  scroll: { padding: 16, paddingBottom: 32 },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  greeting: { fontSize: 22, fontWeight: '800', color: COLORS.text },
  subGreeting: { fontSize: 13, color: COLORS.textSecondary, marginTop: 2 },
  streakBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.amberLight,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
  },
  streakText: { fontSize: 12, fontWeight: '700', color: COLORS.amber },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 14,
    ...SHADOWS.card,
  },
  ringRow: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  macrosCol: { flex: 1, gap: 10 },
  macroItem: {},
  macroHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  macroLabel: { fontSize: 12, fontWeight: '600', color: COLORS.text },
  macroValue: { fontSize: 11, color: COLORS.textSecondary, fontWeight: '600' },
  macroTrack: { height: 7, backgroundColor: COLORS.borderLight, borderRadius: RADIUS.full, overflow: 'hidden' },
  macroFill: { height: '100%', borderRadius: RADIUS.full },
  quickNavRow: { flexDirection: 'row', gap: 10, marginBottom: 14 },
  quickNavBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.surface,
    paddingVertical: 12,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  quickNavText: { fontSize: 12, fontWeight: '700', color: COLORS.text },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  cardTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  cardTitle: { fontSize: 15, fontWeight: '700', color: COLORS.text },
  waterCount: { fontSize: 13, fontWeight: '700', color: COLORS.blue },
  glassesRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 6 },
  glassBtn: {
    flex: 1,
    height: 36,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.blueLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  glassBtnFilled: { backgroundColor: COLORS.blue },
  chartSub: { fontSize: 12, color: COLORS.textSecondary },
  chartRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', height: 128, paddingTop: 10 },
  barCol: { alignItems: 'center', flex: 1 },
  barValue: { fontSize: 10, color: COLORS.textMuted, marginBottom: 4 },
  barTrack: { height: 90, justifyContent: 'flex-end' },
  barFill: { width: 18, borderRadius: 6, backgroundColor: COLORS.mintBorder },
  barDay: { fontSize: 11, color: COLORS.textSecondary, marginTop: 6 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: COLORS.text },
  addSmallBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.softMint,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
  },
  addSmallText: { fontSize: 12, fontWeight: '700', color: COLORS.primary },
  emptyCard: {
    backgroundColor: COLORS.surface,
    padding: 20,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  emptyText: { fontSize: 13, color: COLORS.textSecondary, textAlign: 'center' },
  mealRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: COLORS.surface,
    padding: 12,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 8,
  },
  mealThumb: { width: 48, height: 48, borderRadius: RADIUS.sm },
  mealName: { fontSize: 14, fontWeight: '700', color: COLORS.text },
  mealMeta: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  mealKcal: { fontSize: 13, fontWeight: '700', color: COLORS.primary },
});
