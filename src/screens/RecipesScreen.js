import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  FlatList,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Search, Clock, Flame, Heart } from 'lucide-react-native';
import { RECIPES, CATEGORIES } from '../data/recipes';
import { useApp } from '../context/AppContext';
import SafeRecipeImage from '../components/SafeRecipeImage';
import { COLORS, RADIUS, SHADOWS } from '../theme';

export default function RecipesScreen({ navigation }) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const { favorites, toggleFavorite } = useApp();

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return RECIPES.filter((r) => {
      const matchesCat = category === 'All' || r.category === category;
      const matchesQuery =
        !q ||
        r.name.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [search, category]);

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.title}>Pakistani Recipes</Text>
        <Text style={styles.subtitle}>{filtered.length} authentic dishes available</Text>

        <View style={styles.searchBox}>
          <Search size={18} color={COLORS.textMuted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search biryani, daal, chaat..."
            placeholderTextColor={COLORS.textMuted}
            value={search}
            onChangeText={setSearch}
          />
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catRow}>
          {CATEGORIES.map((cat) => {
            const active = cat === category;
            return (
              <TouchableOpacity
                key={cat}
                style={[styles.catChip, active && styles.catChipActive]}
                onPress={() => setCategory(cat)}
              >
                <Text style={[styles.catText, active && styles.catTextActive]}>{cat}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        style={styles.flatList}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => {
          const isFav = favorites.includes(item.id);
          return (
            <TouchableOpacity
              style={styles.card}
              activeOpacity={0.85}
              onPress={() => navigation.navigate('RecipeDetail', { recipeId: item.id })}
            >
              <SafeRecipeImage imageKey={item.imageKey} style={styles.cardImage} label={item.name} />
              <View style={styles.cardBody}>
                <View style={styles.cardTop}>
                  <Text style={styles.catBadge}>{item.category}</Text>
                  <TouchableOpacity onPress={() => toggleFavorite(item.id)} hitSlop={8}>
                    <Heart
                      size={18}
                      color={isFav ? COLORS.rose : COLORS.textMuted}
                      fill={isFav ? COLORS.rose : 'none'}
                    />
                  </TouchableOpacity>
                </View>

                <Text style={styles.cardTitle}>{item.name}</Text>
                <Text style={styles.cardDesc} numberOfLines={2}>{item.description}</Text>

                <View style={styles.badgesRow}>
                  <View style={styles.infoBadge}>
                    <Flame size={13} color={COLORS.primary} />
                    <Text style={styles.infoBadgeText}>{item.calories} kcal</Text>
                  </View>
                  <View style={styles.infoBadge}>
                    <Text style={styles.infoBadgeText}>{item.protein}g P</Text>
                  </View>
                  <View style={styles.infoBadge}>
                    <Clock size={13} color={COLORS.textSecondary} />
                    <Text style={styles.infoBadgeText}>{item.prepTime}</Text>
                  </View>
                </View>
              </View>
            </TouchableOpacity>
          );
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, minHeight: 0, backgroundColor: COLORS.background },
  header: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 8 },
  title: { fontSize: 22, fontWeight: '800', color: COLORS.text },
  subtitle: { fontSize: 13, color: COLORS.textSecondary, marginTop: 2, marginBottom: 12 },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
    height: 44,
    marginBottom: 12,
  },
  searchInput: { flex: 1, fontSize: 14, color: COLORS.text },
  catRow: { marginBottom: 4 },
  catChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginRight: 8,
  },
  catChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  catText: { fontSize: 13, fontWeight: '600', color: COLORS.textSecondary },
  catTextActive: { color: '#FFFFFF' },
  flatList: { flex: 1, minHeight: 0 },
  list: { padding: 16, paddingTop: 8, paddingBottom: 120 },
  card: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 12,
    overflow: 'hidden',
    ...SHADOWS.card,
  },
  cardImage: { width: 112, height: '100%', minHeight: 122 },
  cardBody: { flex: 1, padding: 12 },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  catBadge: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primaryDark,
    backgroundColor: COLORS.softMint,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: RADIUS.full,
  },
  cardTitle: { fontSize: 15, fontWeight: '700', color: COLORS.text, marginBottom: 3 },
  cardDesc: { fontSize: 12, color: COLORS.textSecondary, lineHeight: 17, marginBottom: 8 },
  badgesRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  infoBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.borderLight,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: RADIUS.sm,
  },
  infoBadgeText: { fontSize: 11, fontWeight: '600', color: COLORS.text },
});
