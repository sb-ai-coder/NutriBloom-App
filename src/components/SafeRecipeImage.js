import React, { useState } from 'react';
import { View, Image, Text, StyleSheet } from 'react-native';
import { Utensils } from 'lucide-react-native';
import { RECIPE_IMAGES } from '../data/recipes';
import { COLORS } from '../theme';

export default function SafeRecipeImage({ imageKey, style, label }) {
  const [hasError, setHasError] = useState(false);
  const source = RECIPE_IMAGES[imageKey];

  if (!source || hasError) {
    return (
      <View style={[styles.fallback, style]}>
        <Utensils size={28} color={COLORS.primary} />
        {label ? (
          <Text style={styles.fallbackText} numberOfLines={1}>
            {label}
          </Text>
        ) : null}
      </View>
    );
  }

  return (
    <Image
      source={source}
      style={style}
      resizeMode="cover"
      onError={() => setHasError(true)}
    />
  );
}

const styles = StyleSheet.create({
  fallback: {
    backgroundColor: COLORS.softMint,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 8,
  },
  fallbackText: {
    marginTop: 6,
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.primaryDark,
    textAlign: 'center',
  },
});
