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
import { ChevronLeft, ChevronRight, Plus, Trash2, X } from 'lucide-react-native';
import { useApp } from '../context/AppContext';
import { RECIPES } from '../data/recipes';
import SafeRecipeImage from '../components/SafeRecipeImage';
import { COLORS, RADIUS, SHADOWS } from '../theme';

const MEAL_GROUPS = ['Breakfast', 'Lunch', 'Dinner', 'Snacks'];

const shiftDate = (dateStr, delta) => {
  const d = new Date(`${dateStr}T00:00:00`);
  d.setDate(d.getDate() + delta);
  return d.toISOString().split('T')[0];
};

export default function FoodDiaryScreen({ navigation }) {
  const { user, diary, addDiaryEntry, removeDiaryEntry, getDailyTotals, getTodayStr } = useApp();
  const [selectedDate, setSelectedDate] = useState(getTodayStr());
  const [pickerMeal, setPickerMeal] = useState(null);

  const entries = diary[selectedDate] || [];
  const totals = getDailyTotals(selectedDate);
  const pct = user.calorieGoal > 0 ? Math.min((totals.calories / user.calorieGoal) * 100, 100) : 0;

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Food Diary</Text>

        <View style={styles.dateBar}>
          <TouchableOpacity
            style={styles.dateBtn}
            onPress={() => setSelectedDate((d) => shiftDate(d, -1))}
          >
            <ChevronLeft size={20} color={COLORS.text} />
          </TouchableOpacity>
          <Text style={styles.dateText}>
            {selectedDate === getTodayStr() ? `Today (${selectedDate})` : selectedDate}
          </Text>
          <TouchableOpacity
            style={styles.dateBtn}
            onPress={() => setSelectedDate((d) => shiftDate(d, 1))}
          >
            <ChevronRight size={20} color={COLORS.text} />
          </TouchableOpacity>
        </View>

        <View style={styles.summaryCard}>
          <View style={styles.summaryTop}>
            <View>
              <Text style={styles.summaryLabel}>Daily Calories</Text>
              <Text style={styles.summaryBig}>
                {totals.calories} <Text style={styles.summaryGoal}>/ {user.calorieGoal} kcal</Text>
              </Text>
            </View>
            <Text style={styles.macroSummary}>
              P: {totals.protein}g • C: {totals.carbs}g • F: {totals.fat}g
            </Text>
          </View>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${pct}%` }]} />
          </View>
        </View>

        {MEAL_GROUPS.map((group) => {
          const groupEntries = entries.filter((e) => e.mealType === group);
          return (
            <View key={group} style={styles.groupCard}>
              <View style={styles.groupHeader}>
                <Text style={styles.groupTitle}>{group}</Text>
                <TouchableOpacity
                  style={styles.addBtn}
                  onPress={() => setPickerMeal(group)}
                >
                  <Plus size={14} color={COLORS.primary} />
                  <Text style={styles.addBtnText}>Add</Text>
                </TouchableOpacity>
              </View>

              {groupEntries.length === 0 ? (
                <Text style={styles.emptyText}>No items logged</Text>
              ) : (
                groupEntries.map((entry) => {
                  const recipe = RECIPES.find((r) => r.id === entry.recipeId);
                  if (!recipe) return null;
                  return (
                    <View key={entry.id} style={styles.entryRow}>
                      <TouchableOpacity
                        style={styles.entryLeft}
                        onPress={() => navigation.navigate('RecipeDetail', { recipeId: recipe.id })}
                      >
                        <SafeRecipeImage imageKey={recipe.imageKey} style={styles.thumb} />
                        <View style={{ flex: 1 }}>
                          <Text style={styles.entryName}>{recipe.name}</Text>
                          <Text style={styles.entryMeta}>
                            {entry.servings}x • {Math.round(recipe.calories * entry.servings)} kcal
                          </Text>
                        </View>
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() => removeDiaryEntry(entry.id, selectedDate)}
                        hitSlop={8}
                      >
                        <Trash2 size={17} color={COLORS.rose} />
                      </TouchableOpacity>
                    </View>
                  );
                })
              )}
            </View>
          );
        })}
      </ScrollView>

      <Modal visible={!!pickerMeal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add to {pickerMeal}</Text>
              <TouchableOpacity onPress={() => setPickerMeal(null)}>
                <X size={22} color={COLORS.text} />
              </TouchableOpacity>
            </View>
            <FlatList
              data={RECIPES}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.modalItem}
                  onPress={() => {
                    addDiaryEntry(item.id, pickerMeal, 1, selectedDate);
                    setPickerMeal(null);
                  }}
                >
                  <SafeRecipeImage imageKey={item.imageKey} style={styles.modalThumb} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.modalItemName}>{item.name}</Text>
                    <Text style={styles.modalItemMeta}>
                      {item.category} • {item.calories} kcal • {item.protein}g P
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
  title: { fontSize: 22, fontWeight: '800', color: COLORS.text, marginBottom: 12 },
  dateBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 8,
    marginBottom: 14,
  },
  dateBtn: { padding: 6 },
  dateText: { fontSize: 14, fontWeight: '700', color: COLORS.text },
  summaryCard: {
    backgroundColor: COLORS.softMint,
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
    borderRadius: RADIUS.lg,
    padding: 14,
    marginBottom: 14,
  },
  summaryTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 10 },
  summaryLabel: { fontSize: 12, fontWeight: '700', color: COLORS.primaryDark },
  summaryBig: { fontSize: 20, fontWeight: '800', color: COLORS.text, marginTop: 2 },
  summaryGoal: { fontSize: 13, fontWeight: '600', color: COLORS.textSecondary },
  macroSummary: { fontSize: 11, fontWeight: '700', color: COLORS.primaryDark },
  progressTrack: { height: 8, backgroundColor: '#FFFFFF', borderRadius: RADIUS.full, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: COLORS.primary, borderRadius: RADIUS.full },
  groupCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 12,
    ...SHADOWS.card,
  },
  groupHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  groupTitle: { fontSize: 15, fontWeight: '700', color: COLORS.text },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.softMint,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
  },
  addBtnText: { fontSize: 12, fontWeight: '700', color: COLORS.primary },
  emptyText: { fontSize: 12, color: COLORS.textMuted, paddingVertical: 4 },
  entryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
  },
  entryLeft: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  thumb: { width: 42, height: 42, borderRadius: RADIUS.sm },
  entryName: { fontSize: 14, fontWeight: '600', color: COLORS.text },
  entryMeta: { fontSize: 12, color: COLORS.textSecondary },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(15, 23, 42, 0.45)', justifyContent: 'flex-end' },
  modalSheet: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
    padding: 20,
    maxHeight: '75%',
  },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  modalTitle: { fontSize: 17, fontWeight: '800', color: COLORS.text },
  modalItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  modalThumb: { width: 44, height: 44, borderRadius: RADIUS.sm },
  modalItemName: { fontSize: 14, fontWeight: '700', color: COLORS.text },
  modalItemMeta: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
});
