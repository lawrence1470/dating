import { useCallback, useState } from 'react';
import {
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect, useRouter } from 'expo-router';
import { ThemedText } from '@/components/themed-text';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/hooks/use-auth';
import { haptics } from '@/hooks/use-haptics';

type RegisteredEvent = {
  id: string;
  title: string;
  date_time: string | null;
  location: string | null;
};

const COVER_IMAGES: { keywords: string[]; uri: string }[] = [
  { keywords: ['coffee', 'cafe', 'latte', 'espresso', 'sketch'], uri: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=200&h=200&fit=crop' },
  { keywords: ['wine', 'bar', 'drinks', 'cocktail', 'happy hour', 'vinyl'], uri: 'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?w=200&h=200&fit=crop' },
  { keywords: ['park', 'walk', 'hike', 'outdoor', 'nature', 'picnic', 'trail', 'run'], uri: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=200&h=200&fit=crop' },
  { keywords: ['art', 'gallery', 'museum', 'paint', 'creative', 'clay', 'pottery'], uri: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=200&h=200&fit=crop' },
  { keywords: ['dinner', 'restaurant', 'food', 'eat', 'cook', 'kitchen', 'pasta', 'ramen', 'deep dish', 'baking', 'sourdough'], uri: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=200&h=200&fit=crop' },
  { keywords: ['movie', 'film', 'cinema', 'watch'], uri: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=200&h=200&fit=crop' },
  { keywords: ['music', 'concert', 'live', 'karaoke', 'sing', 'jazz', 'open mic', 'poetry'], uri: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=200&h=200&fit=crop' },
  { keywords: ['yoga', 'fitness', 'gym', 'sport', 'active'], uri: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=200&h=200&fit=crop' },
  { keywords: ['beach', 'ocean', 'surf', 'swim', 'water', 'bonfire'], uri: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=200&h=200&fit=crop' },
  { keywords: ['book', 'read', 'library', 'study'], uri: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=200&h=200&fit=crop' },
  { keywords: ['photo', 'golden hour', 'camera'], uri: 'https://images.unsplash.com/photo-1452587925148-ce544e77e70d?w=200&h=200&fit=crop' },
  { keywords: ['thrift', 'shop', 'vintage', 'market'], uri: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=200&h=200&fit=crop' },
];

const FALLBACK_IMAGES = [
  'https://images.unsplash.com/photo-1529333166437-7750a6dd5a70?w=200&h=200&fit=crop',
  'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=200&h=200&fit=crop',
  'https://images.unsplash.com/photo-1543007630-9710e4a00a20?w=200&h=200&fit=crop',
  'https://images.unsplash.com/photo-1528605248644-14dd04022da1?w=200&h=200&fit=crop',
];

function getCoverImage(title: string, index: number): string {
  const lower = title.toLowerCase();
  for (const entry of COVER_IMAGES) {
    if (entry.keywords.some((kw) => lower.includes(kw))) {
      return entry.uri;
    }
  }
  return FALLBACK_IMAGES[index % FALLBACK_IMAGES.length];
}

function formatDateTime(dateStr: string): string {
  const d = new Date(dateStr);
  const weekday = d.toLocaleDateString([], { weekday: 'long' });
  const hours = d.getHours();
  const minutes = d.getMinutes();
  const h = hours % 12 || 12;
  const m = minutes > 0 ? `.${String(minutes).padStart(2, '0')}` : '.00';
  const ampm = hours < 12 ? 'AM' : 'PM';
  return `${weekday}, ${h}${m} ${ampm}`;
}

export default function Registration() {
  const { user } = useAuth();
  const router = useRouter();
  const [events, setEvents] = useState<RegisteredEvent[]>([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      fetchRegistered();
    }, [user?.id])
  );

  const fetchRegistered = async () => {
    if (!user) return;
    setLoading(true);

    const { data: participantRows } = await supabase
      .from('date_idea_participants')
      .select('date_idea_id')
      .eq('user_id', user.id)
      .eq('status', 'accepted');

    if (!participantRows || participantRows.length === 0) {
      setEvents([]);
      setLoading(false);
      return;
    }

    const ideaIds = participantRows.map((r) => r.date_idea_id);
    const { data: ideasData } = await supabase
      .from('date_ideas')
      .select('id, title, date_time, location')
      .in('id', ideaIds)
      .order('date_time', { ascending: true });

    setEvents(ideasData || []);
    setLoading(false);
  };

  return (
    <LinearGradient
      colors={['#2C1B3C', '#1C1228', '#0F0A1A']}
      locations={[0, 0.5, 1]}
      style={styles.container}
    >
      {/* Header */}
      <View style={styles.header}>
        <ThemedText style={styles.title}>Registration</ThemedText>
      </View>

      {loading ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color="rgba(255,255,255,0.5)" />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {events.length === 0 ? (
            <View style={styles.emptyState}>
              <ThemedText style={styles.emptyText}>No registrations yet</ThemedText>
              <ThemedText style={styles.emptySubtext}>Join events from the Explore tab</ThemedText>
            </View>
          ) : (
            events.map((event, index) => (
              <View key={event.id} style={styles.row}>
                <Image
                  source={{ uri: getCoverImage(event.title, index) }}
                  style={styles.thumbnail}
                  contentFit="cover"
                />
                <View style={styles.rowText}>
                  <ThemedText style={styles.eventTitle}>{event.title}</ThemedText>
                  {event.date_time && (
                    <ThemedText style={styles.eventDate}>
                      {formatDateTime(event.date_time)}
                    </ThemedText>
                  )}
                </View>
              </View>
            ))
          )}
        </ScrollView>
      )}

      {/* Register button */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.registerButton}
          activeOpacity={0.85}
          onPress={() => { haptics.medium(); router.push('/(tabs)'); }}
        >
          <ThemedText style={styles.registerButtonText}>Register</ThemedText>
        </TouchableOpacity>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingTop: 64,
    paddingBottom: 20,
    alignItems: 'center',
  },
  title: {
    fontSize: 18,
    fontFamily: 'DMSans_600SemiBold',
    color: '#FFFFFF',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    gap: 14,
  },
  thumbnail: {
    width: 60,
    height: 60,
    borderRadius: 10,
  },
  rowText: {
    flex: 1,
    gap: 4,
  },
  eventTitle: {
    fontSize: 16,
    fontFamily: 'DMSans_600SemiBold',
    color: '#FFFFFF',
  },
  eventDate: {
    fontSize: 13,
    fontFamily: 'DMSans_400Regular',
    color: 'rgba(255,255,255,0.5)',
  },
  emptyState: {
    paddingTop: 60,
    alignItems: 'center',
    gap: 6,
  },
  emptyText: {
    fontSize: 17,
    fontFamily: 'DMSans_600SemiBold',
    color: '#FFFFFF',
  },
  emptySubtext: {
    fontSize: 14,
    fontFamily: 'DMSans_400Regular',
    color: 'rgba(255,255,255,0.45)',
  },
  footer: {
    paddingHorizontal: 20,
    paddingBottom: 36,
    paddingTop: 12,
  },
  registerButton: {
    backgroundColor: '#FFFFFF',
    borderRadius: 50,
    paddingVertical: 16,
    alignItems: 'center',
  },
  registerButtonText: {
    fontSize: 16,
    fontFamily: 'DMSans_600SemiBold',
    color: '#1A1A1A',
  },
});
