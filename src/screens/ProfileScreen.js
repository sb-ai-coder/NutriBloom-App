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
import { User, RotateCcw, LogOut, Calculator } from 'lucide-react-native';
import { useApp } from '../context/AppContext';
import { COLORS, RADIUS, SHADOWS } from '../theme';

const ACTIVITY_MULTIPLIERS = [
  { key: 'sedentary', label: 'Sedentary', mult: 1.2 },
  { key: 'light', label: 'Light', mult: 1.375 },
  { key: 'moderate', label: 'Moderate', mult: 1.55 },
  { key: 'active', label: 'Active', mult: 1.725 },
];

const GOALS = [
  { key: 'lose', label: 'Lose Weight', delta: -400 },
  { key: 'maintain', label: 'Maintain', delta: 0 },
  { key: 'gain', label: 'Lean Gain', delta: 300 },
];

export default function ProfileScreen() {
  const { user, updateProfile, resetDemoData, signOut } = useApp();

  const [name, setName] = useState(user.name);
  const [city, setCity] = useState(user.city);
  const [age, setAge] = useState(String(user.age));
  const [heightCm, setHeightCm] = useState(String(user.heightCm));
  const [weightKg, setWeightKg] = useState(String(user.weightKg));
  const [gender, setGender] = useState(user.gender || 'female');
  const [activityLevel, setActivityLevel] = useState(user.activityLevel || 'moderate');
  const [goal, setGoal] = useState(user.goal || 'maintain');

  // Mifflin-St Jeor BMR & TDEE
  const a = parseFloat(age) || 27;
  const h = parseFloat(heightCm) || 164;
  const w = parseFloat(weightKg) || 62.5;
  const bmr = Math.round(10 * w + 6.25 * h - 5 * a + (gender === 'male' ? 5 : -161));
  const actObj = ACTIVITY_MULTIPLIERS.find((x) => x.key === activityLevel) || ACTIVITY_MULTIPLIERS[2];
  const tdee = Math.round(bmr * actObj.mult);
  const goalObj = GOALS.find((g) => g.key === goal) || GOALS[1];
  const recommendedCalories = Math.max(1200, tdee + goalObj.delta);

  const handleSave = () => {
    const proteinGoal = Math.round((recommendedCalories * 0.25) / 4);
    const carbsGoal = Math.round((recommendedCalories * 0.45) / 4);
    const fatGoal = Math.round((recommendedCalories * 0.3) / 9);
    updateProfile({
      name: name.trim() || user.name,
      city: city.trim() || user.city,
      age: a,
      heightCm: h,
      weightKg: w,
      gender,
      activityLevel,
      goal,
      calorieGoal: recommendedCalories,
      proteinGoal,
      carbsGoal,
      fatGoal,
    });
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.profileHeader}>
          <View style={styles.avatar}>
            <User size={28} color={COLORS.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.userName}>{user.name}</Text>
            <Text style={styles.userEmail}>{user.email}</Text>
          </View>
        </View>

        <View style={styles.bmrCard}>
          <View style={styles.bmrHeader}>
            <Calculator size={18} color={COLORS.primaryDark} />
            <Text style={styles.bmrTitle}>Mifflin-St Jeor Calculator</Text>
          </View>
          <View style={styles.bmrRow}>
            <View style={styles.bmrBox}>
              <Text style={styles.bmrNum}>{bmr}</Text>
              <Text style={styles.bmrLabel}>BMR (kcal)</Text>
            </View>
            <View style={styles.bmrBox}>
              <Text style={styles.bmrNum}>{tdee}</Text>
              <Text style={styles.bmrLabel}>TDEE (kcal)</Text>
            </View>
            <View style={styles.bmrBox}>
              <Text style={[styles.bmrNum, { color: COLORS.primary }]}>{recommendedCalories}</Text>
              <Text style={styles.bmrLabel}>Target</Text>
            </View>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.label}>Full Name</Text>
          <TextInput style={styles.input} value={name} onChangeText={setName} />

          <Text style={styles.label}>City</Text>
          <TextInput style={styles.input} value={city} onChangeText={setCity} />

          <View style={styles.row3}>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Age</Text>
              <TextInput style={styles.input} keyboardType="numeric" value={age} onChangeText={setAge} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Height (cm)</Text>
              <TextInput style={styles.input} keyboardType="numeric" value={heightCm} onChangeText={setHeightCm} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Weight (kg)</Text>
              <TextInput style={styles.input} keyboardType="decimal-pad" value={weightKg} onChangeText={setWeightKg} />
            </View>
          </View>

          <Text style={styles.label}>Gender</Text>
          <View style={styles.chipRow}>
            {['female', 'male'].map((g) => (
              <TouchableOpacity
                key={g}
                style={[styles.chip, gender === g && styles.chipActive]}
                onPress={() => setGender(g)}
              >
                <Text style={[styles.chipText, gender === g && styles.chipTextActive]}>
                  {g === 'female' ? 'Female' : 'Male'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.label}>Activity Level</Text>
          <View style={styles.chipRow}>
            {ACTIVITY_MULTIPLIERS.map((act) => (
              <TouchableOpacity
                key={act.key}
                style={[styles.chip, activityLevel === act.key && styles.chipActive]}
                onPress={() => setActivityLevel(act.key)}
              >
                <Text style={[styles.chipText, activityLevel === act.key && styles.chipTextActive]}>
                  {act.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.label}>Nutrition Goal</Text>
          <View style={styles.chipRow}>
            {GOALS.map((g) => (
              <TouchableOpacity
                key={g.key}
                style={[styles.chip, goal === g.key && styles.chipActive]}
                onPress={() => setGoal(g.key)}
              >
                <Text style={[styles.chipText, goal === g.key && styles.chipTextActive]}>
                  {g.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
            <Text style={styles.saveBtnText}>Save & Update Calorie Target</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.actionsRow}>
          <TouchableOpacity style={styles.resetBtn} onPress={resetDemoData}>
            <RotateCcw size={16} color={COLORS.primaryDark} />
            <Text style={styles.resetText}>Reset Demo Data</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.logoutBtn} onPress={signOut}>
            <LogOut size={16} color={COLORS.rose} />
            <Text style={styles.logoutText}>Sign Out</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  scroll: { padding: 16, paddingBottom: 32 },
  profileHeader: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 16 },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.softMint,
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  userName: { fontSize: 20, fontWeight: '800', color: COLORS.text },
  userEmail: { fontSize: 13, color: COLORS.textSecondary, marginTop: 2 },
  bmrCard: {
    backgroundColor: COLORS.softMint,
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
    borderRadius: RADIUS.lg,
    padding: 14,
    marginBottom: 14,
  },
  bmrHeader: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 10 },
  bmrTitle: { fontSize: 14, fontWeight: '700', color: COLORS.primaryDark },
  bmrRow: { flexDirection: 'row', gap: 8 },
  bmrBox: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    paddingVertical: 10,
    alignItems: 'center',
  },
  bmrNum: { fontSize: 17, fontWeight: '800', color: COLORS.text },
  bmrLabel: { fontSize: 11, color: COLORS.textSecondary, marginTop: 2 },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 14,
    ...SHADOWS.card,
  },
  label: { fontSize: 12, fontWeight: '700', color: COLORS.textSecondary, marginTop: 10, marginBottom: 5 },
  input: {
    height: 42,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
    fontSize: 14,
    color: COLORS.text,
  },
  row3: { flexDirection: 'row', gap: 8 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText: { fontSize: 12, fontWeight: '600', color: COLORS.textSecondary },
  chipTextActive: { color: '#FFFFFF' },
  saveBtn: {
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    marginTop: 18,
  },
  saveBtnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
  actionsRow: { flexDirection: 'row', gap: 10 },
  resetBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.softMint,
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
    paddingVertical: 13,
    borderRadius: RADIUS.md,
  },
  resetText: { fontSize: 13, fontWeight: '700', color: COLORS.primaryDark },
  logoutBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.roseLight,
    paddingVertical: 13,
    borderRadius: RADIUS.md,
  },
  logoutText: { fontSize: 13, fontWeight: '700', color: COLORS.rose },
});
