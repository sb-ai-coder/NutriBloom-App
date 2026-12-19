import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Award, Scale, TrendingDown, Droplets, Flame } from 'lucide-react-native';
import { useApp } from '../context/AppContext';
import { COLORS, RADIUS, SHADOWS } from '../theme';

export default function ProgressScreen() {
  const { user, weightLogs, addWeightLog, waterByDate, getTodayStr } = useApp();
  const [weightInput, setWeightInput] = useState(String(user.weightKg));

  const heightM = (user.heightCm || 164) / 100;
  const bmi = (user.weightKg / (heightM * heightM)).toFixed(1);
  const bmiNum = parseFloat(bmi);
  const bmiStatus =
    bmiNum < 18.5
      ? 'Underweight'
      : bmiNum < 25
      ? 'Healthy Weight'
      : bmiNum < 30
      ? 'Overweight'
      : 'Obese';

  const recentLogs = weightLogs.slice(-6);
  const maxW = Math.max(...recentLogs.map((w) => w.weight), 70);
  const minW = Math.min(...recentLogs.map((w) => w.weight), 50) - 2;
  const todayWater = waterByDate[getTodayStr()] || 0;

  const badges = [
    { icon: Flame, title: '7-Day Streak', desc: 'Logged meals 7 days in a row', unlocked: user.streak >= 7 },
    { icon: Droplets, title: 'Hydration Hero', desc: 'Reached 8 glasses of water', unlocked: todayWater >= 8 },
    { icon: TrendingDown, title: 'Steady Progress', desc: 'Tracked 4+ weight check-ins', unlocked: weightLogs.length >= 4 },
  ];

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Progress & Insights</Text>
        <Text style={styles.subtitle}>Track your weight, BMI, and milestones</Text>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Scale size={18} color={COLORS.primary} />
            <Text style={styles.cardTitle}>Log Today's Weight</Text>
          </View>
          <View style={styles.inputRow}>
            <TextInput
              style={styles.input}
              keyboardType="decimal-pad"
              value={weightInput}
              onChangeText={setWeightInput}
              placeholder="62.5"
              placeholderTextColor={COLORS.textMuted}
            />
            <Text style={styles.unit}>kg</Text>
            <TouchableOpacity
              style={styles.logBtn}
              onPress={() => addWeightLog(weightInput)}
            >
              <Text style={styles.logBtnText}>Save</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Weight Trend (kg)</Text>
          <View style={styles.chartRow}>
            {recentLogs.map((item) => {
              const range = Math.max(maxW - minW, 1);
              const barH = Math.max(((item.weight - minW) / range) * 85, 16);
              return (
                <View key={item.date} style={styles.barCol}>
                  <Text style={styles.barVal}>{item.weight}</Text>
                  <View style={styles.barTrack}>
                    <View style={[styles.barFill, { height: barH }]} />
                  </View>
                  <Text style={styles.barDate}>{item.date.slice(5)}</Text>
                </View>
              );
            })}
          </View>
        </View>

        <View style={styles.bmiCard}>
          <View>
            <Text style={styles.bmiLabel}>Body Mass Index (BMI)</Text>
            <Text style={styles.bmiValue}>{bmi}</Text>
            <Text style={styles.bmiSub}>
              Height: {user.heightCm} cm • Weight: {user.weightKg} kg
            </Text>
          </View>
          <View style={styles.bmiBadge}>
            <Text style={styles.bmiBadgeText}>{bmiStatus}</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Achievement Badges</Text>
        {badges.map((b, idx) => {
          const Icon = b.icon;
          return (
            <View key={idx} style={[styles.badgeCard, !b.unlocked && styles.badgeLocked]}>
              <View style={[styles.badgeIcon, b.unlocked && styles.badgeIconUnlocked]}>
                <Icon size={20} color={b.unlocked ? COLORS.primary : COLORS.textMuted} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.badgeTitle}>{b.title}</Text>
                <Text style={styles.badgeDesc}>{b.desc}</Text>
              </View>
              <Award size={18} color={b.unlocked ? COLORS.amber : COLORS.textMuted} />
            </View>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  scroll: { padding: 16, paddingBottom: 32 },
  title: { fontSize: 22, fontWeight: '800', color: COLORS.text },
  subtitle: { fontSize: 13, color: COLORS.textSecondary, marginTop: 2, marginBottom: 14 },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 14,
    ...SHADOWS.card,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  cardTitle: { fontSize: 15, fontWeight: '700', color: COLORS.text },
  inputRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  input: {
    flex: 1,
    height: 44,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
  },
  unit: { fontSize: 14, fontWeight: '700', color: COLORS.textSecondary },
  logBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 18,
    height: 44,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logBtnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
  chartRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', height: 125, marginTop: 10 },
  barCol: { alignItems: 'center', flex: 1 },
  barVal: { fontSize: 11, fontWeight: '700', color: COLORS.text, marginBottom: 4 },
  barTrack: { height: 85, justifyContent: 'flex-end' },
  barFill: { width: 22, backgroundColor: COLORS.primary, borderRadius: 6 },
  barDate: { fontSize: 10, color: COLORS.textSecondary, marginTop: 6 },
  bmiCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.softMint,
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
    borderRadius: RADIUS.lg,
    padding: 16,
    marginBottom: 18,
  },
  bmiLabel: { fontSize: 12, fontWeight: '700', color: COLORS.primaryDark },
  bmiValue: { fontSize: 28, fontWeight: '800', color: COLORS.text, marginVertical: 2 },
  bmiSub: { fontSize: 12, color: COLORS.textSecondary },
  bmiBadge: {
    backgroundColor: COLORS.surface,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
  },
  bmiBadgeText: { fontSize: 12, fontWeight: '700', color: COLORS.primaryDark },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: COLORS.text, marginBottom: 10 },
  badgeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: COLORS.surface,
    padding: 14,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 10,
  },
  badgeLocked: { opacity: 0.6 },
  badgeIcon: {
    width: 42,
    height: 42,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.borderLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeIconUnlocked: { backgroundColor: COLORS.softMint },
  badgeTitle: { fontSize: 14, fontWeight: '700', color: COLORS.text },
  badgeDesc: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
});
