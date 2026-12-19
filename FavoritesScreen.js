import React from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Heart, PlusCircle, Trash2 } from 'lucide-react-native';
import { useApp } from '../context/AppContext';
import { RECIPES } from '../data/recipes';
import SafeRecipeImage from '../components/SafeRecipeImage';
import { COLORS, RADIUS, SHADOWS } from '../theme';

export default function FavoritesScreen({ navigation }) {
  const { favorites, toggleFavorite, addDiaryEntry } = useApp();
  const favRecipes = RECIPES.filter((r) => favorites.includes(r.id));

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.title}>Saved Favorites</Text>
        <Text style={styles.subtitle}>{favRecipes.length} Pakistani dishes saved</Text>
      </View>

      {favRecipes.length === 0 ? (
        <View style={styles.emptyBox}>
          <Heart size={40} color={COLORS.textMuted} />
          <Text style={styles.emptyTitle}>No Favorites Yet</Text>
          <Text style={styles.emptySub}>
            Tap the heart icon on any recipe to save it here for quick logging.
          </Text>
        </View>
      ) : (
        <FlatList
          data={favRecipes}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => {
            const mealType = ['Breakfast', 'Lunch', 'Dinner', 'Snacks'].includes(item.category)
              ? item.category
              : 'Snacks';
            return (
              <View style={styles.card}>
                <TouchableOpacity
                  style={styles.cardLeft}
                  onPress={() => navigation.navigate('RecipeDetail', { recipeId: item.id })}
                >
                  <SafeRecipeImage imageKey={item.imageKey} style={styles.thumb} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.cat}>{item.category}</Text>
                    <Text style={styles.name}>{item.name}</Text>
                    <Text style={styles.meta}>
                      {item.calories} kcal • {item.protein}g protein
                    </Text>
                  </View>
                </TouchableOpacity>
                <View style={styles.actions}>
                  <TouchableOpacity
                    style={styles.logBtn}
                    onPress={() => addDiaryEntry(item.id, mealType, 1)}
                  >
                    <PlusCircle size={18} color={COLORS.primary} />
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.removeBtn}
                    onPress={() => toggleFavorite(item.id)}
                  >
                    <Trash2 size={18} color={COLORS.rose} />
                  </TouchableOpacity>
                </View>
              </View>
            );
          }}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  header: { padding: 16, paddingBottom: 8 },
  title: { fontSize: 22, fontWeight: '800', color: COLORS.text },
  subtitle: { fontSize: 13, color: COLORS.textSecondary, marginTop: 2 },
  list: { padding: 16, paddingTop: 8 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 10,
    ...SHADOWS.card,
  },
  cardLeft: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 },
  thumb: { width: 58, height: 58, borderRadius: RADIUS.md },
  cat: { fontSize: 11, fontWeight: '700', color: COLORS.primary },
  name: { fontSize: 15, fontWeight: '700', color: COLORS.text, marginTop: 1 },
  meta: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  actions: { flexDirection: 'row', gap: 8 },
  logBtn: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.softMint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeBtn: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.roseLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyBox: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: COLORS.text, marginTop: 12 },
  emptySub: { fontSize: 13, color: COLORS.textSecondary, textAlign: 'center', marginTop: 6 },
});
