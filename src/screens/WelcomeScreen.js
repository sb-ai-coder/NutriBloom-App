import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Sparkles, Flame, Calendar, TrendingUp, ArrowRight, Play } from 'lucide-react-native';
import { useApp } from '../context/AppContext';
import { RECIPES } from '../data/recipes';
import SafeRecipeImage from '../components/SafeRecipeImage';
import { COLORS, RADIUS, SHADOWS } from '../theme';

const FEATURES = [
  {
    icon: Flame,
    title: 'Calorie & Macro Tracking',
    desc: 'Accurate nutrition data tailored for 25+ authentic Pakistani dishes.',
  },
  {
    icon: Calendar,
    title: '7-Day Meal Planner',
    desc: 'Auto-generate balanced weekly plans and swap dishes in one tap.',
  },
  {
    icon: TrendingUp,
    title: 'Progress & BMR Insights',
    desc: 'Track weight trends, BMI, hydration, and daily calorie targets.',
  },
];

export default function WelcomeScreen({ navigation }) {
  const { demoLogin } = useApp();
  const featured = RECIPES.slice(0, 4);

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.badge}>
          <Sparkles size={14} color={COLORS.primary} />
          <Text style={styles.badgeText}>Modern Pakistani Nutrition</Text>
        </View>

        <Text style={styles.heroTitle}>
          Smart Nutrition for{' '}
          <Text style={styles.heroAccent}>Pakistani Kitchens</Text>
        </Text>
        <Text style={styles.heroSubtitle}>
          Plan balanced desi meals, track macros effortlessly, and reach your health goals with NutriBloom.
        </Text>

        <View style={styles.ctaRow}>
          <TouchableOpacity
            style={styles.primaryBtn}
            onPress={() => navigation.navigate('Login', { initialTab: 'signup' })}
            activeOpacity={0.85}
          >
            <Text style={styles.primaryBtnText}>Start Free</Text>
            <ArrowRight size={18} color="#FFFFFF" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.secondaryBtn}
            onPress={demoLogin}
            activeOpacity={0.85}
          >
            <Play size={16} color={COLORS.primary} fill={COLORS.primary} />
            <Text style={styles.secondaryBtnText}>Try Demo</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionTitle}>Why NutriBloom</Text>
        <View style={styles.featuresList}>
          {FEATURES.map((f, idx) => {
            const Icon = f.icon;
            return (
              <View key={idx} style={styles.featureCard}>
                <View style={styles.featureIconBox}>
                  <Icon size={20} color={COLORS.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.featureTitle}>{f.title}</Text>
                  <Text style={styles.featureDesc}>{f.desc}</Text>
                </View>
              </View>
            );
          })}
        </View>

        <Text style={styles.sectionTitle}>Featured Pakistani Dishes</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.featuredScroll}>
          {featured.map((item) => (
            <View key={item.id} style={styles.dishCard}>
              <SafeRecipeImage imageKey={item.imageKey} style={styles.dishImage} label={item.name} />
              <View style={styles.dishBody}>
                <Text style={styles.dishCategory}>{item.category}</Text>
                <Text style={styles.dishName} numberOfLines={1}>{item.name}</Text>
                <Text style={styles.dishKcal}>{item.calories} kcal • {item.protein}g protein</Text>
              </View>
            </View>
          ))}
        </ScrollView>

        <TouchableOpacity
          style={styles.signInLink}
          onPress={() => navigation.navigate('Login', { initialTab: 'signin' })}
        >
          <Text style={styles.signInLinkText}>
            Already have an account? <Text style={styles.signInBold}>Sign In</Text>
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  scroll: { padding: 20, paddingBottom: 36 },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    backgroundColor: COLORS.softMint,
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
    marginBottom: 16,
  },
  badgeText: { fontSize: 12, fontWeight: '700', color: COLORS.primaryDark },
  heroTitle: {
    fontSize: 30,
    fontWeight: '800',
    color: COLORS.text,
    lineHeight: 38,
    marginBottom: 10,
  },
  heroAccent: { color: COLORS.primary },
  heroSubtitle: {
    fontSize: 15,
    color: COLORS.textSecondary,
    lineHeight: 22,
    marginBottom: 22,
  },
  ctaRow: { flexDirection: 'row', gap: 12, marginBottom: 28 },
  primaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.primary,
    paddingVertical: 15,
    borderRadius: RADIUS.md,
    ...SHADOWS.card,
  },
  primaryBtnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  secondaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.softMint,
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
    paddingVertical: 15,
    borderRadius: RADIUS.md,
  },
  secondaryBtnText: { color: COLORS.primaryDark, fontSize: 15, fontWeight: '700' },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 12,
  },
  featuresList: { gap: 12, marginBottom: 26 },
  featureCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: COLORS.surface,
    padding: 16,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  featureIconBox: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.softMint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureTitle: { fontSize: 15, fontWeight: '700', color: COLORS.text, marginBottom: 2 },
  featureDesc: { fontSize: 13, color: COLORS.textSecondary, lineHeight: 18 },
  featuredScroll: { marginBottom: 24 },
  dishCard: {
    width: 170,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginRight: 12,
    overflow: 'hidden',
    ...SHADOWS.card,
  },
  dishImage: { width: '100%', height: 105 },
  dishBody: { padding: 12 },
  dishCategory: { fontSize: 11, fontWeight: '700', color: COLORS.primary, marginBottom: 2 },
  dishName: { fontSize: 14, fontWeight: '700', color: COLORS.text, marginBottom: 4 },
  dishKcal: { fontSize: 12, color: COLORS.textSecondary },
  signInLink: { alignItems: 'center', paddingVertical: 8 },
  signInLinkText: { fontSize: 14, color: COLORS.textSecondary },
  signInBold: { color: COLORS.primary, fontWeight: '700' },
});
