import { TouchableOpacity, StyleSheet } from 'react-native';
import { ThemedView } from '@/components/themed-view';
import { ThemedText } from '@/components/themed-text';
import { useAuth } from '@/hooks/use-auth';
import { SarajevoColors } from '@/constants/theme';

export default function Settings() {
  const { user, signOut } = useAuth();

  return (
    <ThemedView style={styles.container}>
      <ThemedView style={styles.header}>
        <ThemedText style={styles.title}>Settings</ThemedText>
      </ThemedView>

      <ThemedView style={styles.content}>
        {/* Account info */}
        <ThemedView style={styles.section}>
          <ThemedText style={styles.sectionLabel}>Account</ThemedText>
          <ThemedView style={styles.row}>
            <ThemedText style={styles.rowLabel}>Email</ThemedText>
            <ThemedText style={styles.rowValue}>{user?.email}</ThemedText>
          </ThemedView>
        </ThemedView>

        {/* Sign out */}
        <TouchableOpacity style={styles.signOutButton} onPress={signOut}>
          <ThemedText style={styles.signOutText}>Sign out</ThemedText>
        </TouchableOpacity>
      </ThemedView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: SarajevoColors.background,
  },
  header: {
    paddingTop: 60,
    paddingBottom: 20,
    paddingHorizontal: 20,
  },
  title: {
    fontFamily: 'PlayfairDisplay_400Regular',
    fontSize: 32,
    color: SarajevoColors.textPrimary,
  },
  content: {
    paddingHorizontal: 20,
    gap: 32,
  },
  section: {
    gap: 12,
  },
  sectionLabel: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 13,
    letterSpacing: 1,
    color: SarajevoColors.textSecondary,
    textTransform: 'uppercase',
  },
  row: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    gap: 4,
  },
  rowLabel: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 13,
    color: SarajevoColors.textSecondary,
  },
  rowValue: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 15,
    color: SarajevoColors.textPrimary,
  },
  signOutButton: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: SarajevoColors.border,
    paddingVertical: 16,
    alignItems: 'center',
  },
  signOutText: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 15,
    color: '#C44D4D',
  },
});
