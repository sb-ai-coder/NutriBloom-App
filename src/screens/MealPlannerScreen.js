import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Modal,
  FlatList,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Sparkles, RefreshCw, PlusCircle, X } from 'lucide-react-native';
import { useApp } from '../context/AppContext';
import { RECIPES } from '../data/recipes';
import SafeRecipeImage from '../components/SafeRecipeImage';
import { COLORS, RADIUS, SHADOWS } from '../theme';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const MEAL_SLOTS = ['Breakfast', 'Lunch', 'Dinner', 'Snacks'];

export default function MealPlannerScreen({ navigation }) {
  const { mealPlan, updateMealPlanSlot, regenerateMealPlan, addDiaryEntry } = useApp();
  const [selectedDay, setSelectedDay] = useState('Mon');
  const [swapSlot, setSwapSlot] = useState(null);

  const dayPlan = mealPlan[selectedDay] || {};

  const dayCalories = MEAL_SLOTS.reduce((sum, slot) => {
    const r = RECIPES.find((item) => item.id === dayPlan[slot]);
    return sum + (r ? r.calories : 0);
  }, 0);

  const swapOptions = swapSlot
    ? RECIPES.filter((r) => r.category === swapSlot)
    : [];

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.title}>7-Day Meal Planner</Text>
            <Text style={styles.subtitle}>Balanced Pakistani weekly menu</Text>
          </View>
          <TouchableOpacity style={styles.autoBtn} onPress={regenerateMealPlan}>
            <Sparkles size={15} color="#FFFFFF" />
            <Text style={styles.autoBtnText}>Auto-Generate</Text>
          </TouchableOpacity>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.daysRow}>
          {DAYS.map((day) => {
            const active = day === selectedDay;
            return (
              <TouchableOpacity
                key={day}
                style={[styles.dayChip, active && styles.dayChipActive]}
                onPress={() => setSelectedDay(day)}
              >
                <Text style={[styles.dayText, active && styles.dayTextActive]}>{day}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <View style={styles.summaryBar}>
          <Text style={styles.summaryLabel}>{selectedDay} Planned Total</Text>
          <Text style={styles.summaryValue}>{dayCalories} kcal</Text>
        </View>

        {MEAL_SLOTS.map((slot) => {
          const recipe = RECIPES.find((r) => r.id === dayPlan[slot]);
          return (
            <View key={slot} style={styles.slotCard}>
              <View style={styles.slotHeader}>
                <Text style={styles.slotTitle}>{slot}</Text>
                <TouchableOpacity
                  style={styles.swapBtn}
                  onPress={() => setSwapSlot(slot)}
                >
                  <RefreshCw size={13} color={COLORS.primary} />
                  <Text style={styles.swapText}>Swap Dish</Text>
                </TouchableOpacity>
              </View>

              {recipe ? (
                <View style={styles.recipeRow}>
                  <TouchableOpacity
                    style={styles.recipeInfo}
                    onPress={() => navigation.navigate('RecipeDetail', { recipeId: recipe.id })}
                  >
                    <SafeRecipeImage imageKey={recipe.imageKey} style={styles.thumb} />
                    <View style={{ flex: 1 }}>
                      <Text style={styles.recipeName}>{recipe.name}</Text>
                      <Text style={styles.recipeMacros}>
                        {recipe.calories} kcal • {recipe.protein}g P • {recipe.carbs}g C • {recipe.fat}g F
                      </Text>
                    </View>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.logBtn}
                    onPress={() => addDiaryEntry(recipe.id, slot, 1)}
                  >
                    <PlusCircle size={18} color={COLORS.primary} />
                    <Text style={styles.logBtnText}>Log</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <Text style={styles.emptySlot}>No dish assigned</Text>
              )}
            </View>
          );
        })}
      </ScrollView>

      <Modal visible={!!swapSlot} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Swap {selectedDay} {swapSlot}</Text>
              <TouchableOpacity onPress={() => setSwapSlot(null)}>
                <X size={22} color={COLORS.text} />
              </TouchableOpacity>
            </View>
            <FlatList
              data={swapOptions}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.modalItem}
                  onPress={() => {
                    updateMealPlanSlot(selectedDay, swapSlot, item.id);
                    setSwapSlot(null);
                  }}
                >
                  <SafeRecipeImage imageKey={item.imageKey} style={styles.modalThumb} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.modalItemName}>{item.name}</Text>
                    <Text style={styles.modalItemMeta}>
                      {item.calories} kcal • {item.protein}g protein • {item.prepTime}
                    </Text>
                  </View>
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  scroll: { padding: 16, paddingBottom: 32 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  title: { fontSize: 22, fontWeight: '800', color: COLORS.text },
  subtitle: { fontSize: 13, color: COLORS.textSecondary, marginTop: 2 },
  autoBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: RADIUS.md,
  },
  autoBtnText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  daysRow: { marginBottom: 14 },
  dayChip: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginRight: 8,
  },
  dayChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  dayText: { fontSize: 13, fontWeight: '700', color: COLORS.textSecondary },
  dayTextActive: { color: '#FFFFFF' },
  summaryBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.softMint,
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
    padding: 12,
    borderRadius: RADIUS.md,
    marginBottom: 14,
  },
  summaryLabel: { fontSize: 13, fontWeight: '700', color: COLORS.primaryDark },
  summaryValue: { fontSize: 15, fontWeight: '800', color: COLORS.primary },
  slotCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 12,
    ...SHADOWS.card,
  },
  slotHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  slotTitle: { fontSize: 14, fontWeight: '700', color: COLORS.text },
  swapBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.softMint,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
  },
  swapText: { fontSize: 12, fontWeight: '700', color: COLORS.primary },
  recipeRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  recipeInfo: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  thumb: { width: 52, height: 52, borderRadius: RADIUS.sm },
  recipeName: { fontSize: 14, fontWeight: '700', color: COLORS.text },
  recipeMacros: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  logBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.softMint,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: RADIUS.md,
  },
  logBtnText: { fontSize: 11, fontWeight: '700', color: COLORS.primary, marginTop: 2 },
  emptySlot: { fontSize: 13, color: COLORS.textMuted },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
    padding: 20,
    maxHeight: '72%',
  },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  modalTitle: { fontSize: 17, fontWeight: '800', color: COLORS.text },
  modalItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  modalThumb: { width: 48, height: 48, borderRadius: RADIUS.sm },
  modalItemName: { fontSize: 14, fontWeight: '700', color: COLORS.text },
  modalItemMeta: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
});
