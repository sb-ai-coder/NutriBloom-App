import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { CheckCircle2, AlertCircle } from 'lucide-react-native';
import { useApp } from '../context/AppContext';
import { COLORS, RADIUS, SHADOWS } from '../theme';

export default function ToastBanner() {
  const { toast } = useApp();
  if (!toast) return null;

  const isError = toast.type === 'error';

  return (
    <View style={styles.container} pointerEvents="none">
      <View style={[styles.toast, isError ? styles.toastError : styles.toastSuccess]}>
        {isError ? (
          <AlertCircle size={18} color="#FFFFFF" />
        ) : (
          <CheckCircle2 size={18} color="#FFFFFF" />
        )}
        <Text style={styles.text}>{toast.message}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 92,
    left: 20,
    right: 20,
    alignItems: 'center',
    zIndex: 999,
  },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: RADIUS.full,
    ...SHADOWS.elevated,
  },
  toastSuccess: {
    backgroundColor: COLORS.text,
  },
  toastError: {
    backgroundColor: COLORS.rose,
  },
  text: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },
});
