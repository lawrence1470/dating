import { View, StyleSheet } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { SarajevoColors } from '@/constants/theme';
import type { CityData } from '@/constants/cities';

type CityInfoProps = {
  city: CityData;
};

export function CityInfo({ city }: CityInfoProps) {
  return (
    <View style={styles.container}>
      <ThemedText style={styles.subtitle}>What's Happening in</ThemedText>
      <ThemedText style={styles.cityName}>{city.name}</ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 16,
  },
  subtitle: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 14,
    color: SarajevoColors.textSecondary,
    marginBottom: 2,
  },
  cityName: {
    fontFamily: 'PlayfairDisplay_400Regular',
    fontSize: 28,
    lineHeight: 38,
    color: SarajevoColors.textPrimary,
  },
});
