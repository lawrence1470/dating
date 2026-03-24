import { useState } from 'react';
import {
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { router } from 'expo-router';
import { ThemedView } from '@/components/themed-view';
import { ThemedText } from '@/components/themed-text';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/hooks/use-auth';
import { SarajevoColors } from '@/constants/theme';

export default function CreateIdea() {
  const { user } = useAuth();
  const [title, setTitle] = useState('');
  const [location, setLocation] = useState('');
  const [dateStr, setDateStr] = useState('');
  const [timeStr, setTimeStr] = useState('');
  const [maxParticipants, setMaxParticipants] = useState(2);
  const [loading, setLoading] = useState(false);

  const handlePost = async () => {
    if (!title.trim()) {
      Alert.alert('Error', 'Give your date idea a title');
      return;
    }
    if (!user) return;

    setLoading(true);

    // Parse date/time if provided
    let dateTime: string | null = null;
    if (dateStr) {
      try {
        const combined = timeStr ? `${dateStr} ${timeStr}` : dateStr;
        const parsed = new Date(combined);
        if (!isNaN(parsed.getTime())) {
          dateTime = parsed.toISOString();
        }
      } catch {
        // ignore parse errors
      }
    }

    const { error } = await supabase.from('date_ideas').insert({
      creator_id: user.id,
      title: title.trim(),
      location: location.trim() || null,
      date_time: dateTime,
      max_participants: maxParticipants,
    });

    setLoading(false);

    if (error) {
      Alert.alert('Error', error.message);
    } else {
      setTitle('');
      setLocation('');
      setDateStr('');
      setTimeStr('');
      setMaxParticipants(2);
      Alert.alert('Posted!', 'Your date idea is live.', [
        { text: 'OK', onPress: () => router.navigate('/(tabs)/ideas') },
      ]);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        bounces={false}
      >
        <ThemedView style={styles.header}>
          <ThemedText style={styles.brand}>sarajevo</ThemedText>
          <ThemedText style={styles.title}>Plan a date</ThemedText>
          <ThemedText style={styles.subtitle}>Describe your idea and let others join.</ThemedText>
        </ThemedView>

        <ThemedView style={styles.form}>
          <ThemedView style={styles.fieldGroup}>
            <ThemedText style={styles.label}>What's the plan?</ThemedText>
            <TextInput
              style={styles.input}
              placeholder="e.g. Coffee & walk in the park"
              placeholderTextColor={SarajevoColors.placeholder}
              value={title}
              onChangeText={setTitle}
              autoFocus
            />
            <ThemedView style={styles.fieldLine} />
          </ThemedView>

          <ThemedView style={styles.fieldGroup}>
            <ThemedText style={styles.label}>Where?</ThemedText>
            <TextInput
              style={styles.input}
              placeholder="e.g. West Village, NY"
              placeholderTextColor={SarajevoColors.placeholder}
              value={location}
              onChangeText={setLocation}
            />
            <ThemedView style={styles.fieldLine} />
          </ThemedView>

          <ThemedView style={styles.fieldGroup}>
            <ThemedText style={styles.label}>When? (optional)</ThemedText>
            <TextInput
              style={styles.input}
              placeholder="e.g. 2026-03-28"
              placeholderTextColor={SarajevoColors.placeholder}
              value={dateStr}
              onChangeText={setDateStr}
            />
            <ThemedView style={styles.fieldLine} />
          </ThemedView>

          <ThemedView style={styles.fieldGroup}>
            <ThemedText style={styles.label}>Time? (optional)</ThemedText>
            <TextInput
              style={styles.input}
              placeholder="e.g. 3:00 PM"
              placeholderTextColor={SarajevoColors.placeholder}
              value={timeStr}
              onChangeText={setTimeStr}
            />
            <ThemedView style={styles.fieldLine} />
          </ThemedView>

          <ThemedView style={styles.fieldGroup}>
            <ThemedText style={styles.label}>Max people</ThemedText>
            <ThemedView style={styles.stepperRow}>
              <TouchableOpacity
                style={styles.stepperButton}
                onPress={() => setMaxParticipants(Math.max(2, maxParticipants - 1))}
              >
                <ThemedText style={styles.stepperText}>-</ThemedText>
              </TouchableOpacity>
              <ThemedText style={styles.stepperValue}>{maxParticipants}</ThemedText>
              <TouchableOpacity
                style={styles.stepperButton}
                onPress={() => setMaxParticipants(Math.min(6, maxParticipants + 1))}
              >
                <ThemedText style={styles.stepperText}>+</ThemedText>
              </TouchableOpacity>
            </ThemedView>
          </ThemedView>
        </ThemedView>

        <ThemedView style={styles.actions}>
          <TouchableOpacity
            style={[styles.ctaButton, loading && { opacity: 0.7 }]}
            onPress={handlePost}
            disabled={loading}
          >
            <ThemedText style={styles.ctaText}>
              {loading ? 'Posting...' : 'Post'}
            </ThemedText>
          </TouchableOpacity>
        </ThemedView>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: SarajevoColors.background,
  },
  scrollContent: {
    paddingHorizontal: 32,
    paddingBottom: 40,
    flexGrow: 1,
  },
  header: {
    paddingTop: 64,
    paddingBottom: 32,
    gap: 4,
  },
  brand: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 13,
    letterSpacing: 3,
    color: SarajevoColors.textSecondary,
    marginBottom: 8,
  },
  title: {
    fontFamily: 'PlayfairDisplay_400Regular',
    fontSize: 32,
    color: SarajevoColors.textPrimary,
  },
  subtitle: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 15,
    color: SarajevoColors.textSecondary,
  },
  form: {
    gap: 28,
  },
  fieldGroup: {
    gap: 8,
  },
  label: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 13,
    color: SarajevoColors.textSecondary,
  },
  input: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 16,
    color: SarajevoColors.textPrimary,
    padding: 0,
  },
  fieldLine: {
    height: 1,
    backgroundColor: SarajevoColors.border,
  },
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
    paddingTop: 4,
  },
  stepperButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#F0EEEB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperText: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 20,
    color: SarajevoColors.textPrimary,
  },
  stepperValue: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 20,
    color: SarajevoColors.textPrimary,
    minWidth: 24,
    textAlign: 'center',
  },
  actions: {
    marginTop: 'auto' as any,
    paddingTop: 32,
  },
  ctaButton: {
    backgroundColor: SarajevoColors.ctaBackground,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  ctaText: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 15,
    color: SarajevoColors.ctaText,
  },
});
