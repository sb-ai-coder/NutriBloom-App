import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  Heart,
  Minus,
  Plus,
  CheckSquare,
  Square,
  Clock,
  PlusCircle,
} from 'lucide-react-native';
import { RECIPES } from '../data/recipes';
import { useApp } from '../context/AppContext';
import SafeRecipeImage from '../components/SafeRecipeImage';
import { COLORS, RADIUS, SHADOWS } from '../theme';

export default function RecipeDetailScreen({ navigation, route }) {
  const { recipeId } = route.params;
  const recipe = RECIPES.find((r) => r.id === recipeId) || RECIPES[0];

  const { favorites, toggleFavorite, addDiaryEntry } = useApp();
  const [servings, setServings] = useState(1);
  const [checked, setChecked] = useState({});

  const isFav = favorites.includes(recipe.id);

  const toggleIngredient = (idx) => {
    setChecked((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const mealType = ['Breakfast', 'Lunch', 'Dinner', 'Snacks'].includes(recipe.category)
    ? recipe.category
    : 'Snacks';

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <View style={styles.imageContainer}>
          <SafeRecipeImage imageKey={recipe.imageKey} style={styles.heroImage} label={recipe.name} />
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <ArrowLeft size={20} color={COLORS.text} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.favBtn} onPress={() => toggleFavorite(recipe.id)}>
            <Heart
              size={20}
              color={isFav ? COLORS.rose : COLORS.text}
              fill={isFav ? COLORS.rose : 'none'}
            />
          </TouchableOpacity>
        </View>

        <View style={styles.content}>
          <View style={styles.metaRow}>
            <Text style={styles.categoryPill}>{recipe.category}</Text>
            <View style={styles.timeRow}>
              <Clock size={14} color={COLORS.textSecondary} />
              <Text style={styles.timeText}>{recipe.prepTime}</Text>
            </View>
          </View>

          <Text style={styles.title}>{recipe.name}</Text>
          <Text style={styles.desc}>{recipe.description}</Text>

          <View style={styles.servingCard}>
            <Text style={styles.servingLabel}>Serving Size</Text>
            <View style={styles.stepper}>
              <TouchableOpacity
                style={styles.stepBtn}
                onPress={() => setServings((s) => Math.max(0.5, s - 0.5))}
              >
                <Minus size={16} color={COLORS.text} />
              </TouchableOpacity>
              <Text style={styles.servingValue}>{servings}x</Text>
              <TouchableOpacity
                style={styles.stepBtn}
                onPress={() => setServings((s) => Math.min(5, s + 0.5))}
              >
                <Plus size={16} color={COLORS.text} />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.macroGrid}>
            <View style={styles.macroBox}>
              <Text style={styles.macroNum}>{Math.round(recipe.calories * servings)}</Text>
              <Text style={styles.macroName}>kcal</Text>
            </View>
            <View style={styles.macroBox}>
              <Text style={styles.macroNum}>{Math.round(recipe.protein * servings)}g</Text>
              <Text style={styles.macroName}>Protein</Text>
            </View>
            <View style={styles.macroBox}>
              <Text style={styles.macroNum}>{Math.round(recipe.carbs * servings)}g</Text>
              <Text style={styles.macroName}>Carbs</Text>
            </View>
            <View style={styles.macroBox}>
              <Text style={styles.macroNum}>{Math.round(recipe.fat * servings)}g</Text>
              <Text style={styles.macroName}>Fats</Text>
            </View>
          </View>

          <Text style={styles.sectionTitle}>Ingredients</Text>
          <View style={styles.card}>
            {recipe.ingredients.map((ing, idx) => {
              const isChecked = !!checked[idx];
              return (
                <TouchableOpacity
                  key={idx}
                  style={styles.checkRow}
                  onPress={() => toggleIngredient(idx)}
                >
                  {isChecked ? (
                    <CheckSquare size={18} color={COLORS.primary} />
                  ) : (
                    <Square size={18} color={COLORS.textMuted} />
                  )}
                  <Text style={[styles.ingText, isChecked && styles.ingChecked]}>{ing}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={styles.sectionTitle}>Cooking Steps</Text>
          <View style={styles.card}>
            {recipe.steps.map((step, idx) => (
              <View key={idx} style={styles.stepRow}>
                <View style={styles.stepNum}>
                  <Text style={styles.stepNumText}>{idx + 1}</Text>
                </View>
                <Text style={styles.stepText}>{step}</Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => addDiaryEntry(recipe.id, mealType, servings)}
        >
          <PlusCircle size={18} color="#FFFFFF" />
          <Text style={styles.addBtnText}>Add to {mealType} Diary</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  scroll: { paddingBottom: 96 },
  imageContainer: { position: 'relative' },
  heroImage: { width: '100%', height: 240 },
  backBtn: {
    position: 'absolute',
    top: 14,
    left: 16,
    width: 40,
    height: 40,
    borderRadius: RADIUS.full,
    backgroundColor: 'rgba(255,255,255,0.92)',
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.card,
  },
  favBtn: {
    position: 'absolute',
    top: 14,
    right: 16,
    width: 40,
    height: 40,
    borderRadius: RADIUS.full,
    backgroundColor: 'rgba(255,255,255,0.92)',
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.card,
  },
  content: { padding: 18 },
  metaRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  categoryPill: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primaryDark,
    backgroundColor: COLORS.softMint,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },
  timeRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  timeText: { fontSize: 13, color: COLORS.textSecondary, fontWeight: '600' },
  title: { fontSize: 24, fontWeight: '800', color: COLORS.text, marginBottom: 6 },
  desc: { fontSize: 14, color: COLORS.textSecondary, lineHeight: 20, marginBottom: 16 },
  servingCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    padding: 14,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 14,
  },
  servingLabel: { fontSize: 14, fontWeight: '700', color: COLORS.text },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  stepBtn: {
    width: 32,
    height: 32,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.borderLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  servingValue: { fontSize: 15, fontWeight: '800', color: COLORS.primary, minWidth: 32, textAlign: 'center' },
  macroGrid: { flexDirection: 'row', gap: 8, marginBottom: 20 },
  macroBox: {
    flex: 1,
    backgroundColor: COLORS.softMint,
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
    borderRadius: RADIUS.md,
    paddingVertical: 12,
    alignItems: 'center',
  },
  macroNum: { fontSize: 16, fontWeight: '800', color: COLORS.primaryDark },
  macroName: { fontSize: 11, color: COLORS.textSecondary, marginTop: 2, fontWeight: '600' },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: COLORS.text, marginBottom: 10 },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 18,
  },
  checkRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 7 },
  ingText: { fontSize: 14, color: COLORS.text, flex: 1 },
  ingChecked: { textDecorationLine: 'line-through', color: COLORS.textMuted },
  stepRow: { flexDirection: 'row', gap: 12, marginBottom: 12 },
  stepNum: {
    width: 24,
    height: 24,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  stepText: { flex: 1, fontSize: 14, color: COLORS.text, lineHeight: 20 },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.primary,
    paddingVertical: 15,
    borderRadius: RADIUS.md,
  },
  addBtnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
});
