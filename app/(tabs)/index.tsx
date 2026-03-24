import { useCallback, useState } from 'react';
import {
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  View,
} from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { ThemedText } from '@/components/themed-text';
import { EventCard, type EventCardData } from '@/components/event-card';
import { CoverImage } from '@/components/cover-image';
import { CityInfo } from '@/components/city-info';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/hooks/use-auth';
import { SarajevoColors } from '@/constants/theme';
import { CITIES, DEFAULT_CITY_ID } from '@/constants/cities';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { haptics } from '@/hooks/use-haptics';

type DateIdea = EventCardData & {
  creator_id: string;
  created_at: string | null;
  has_joined: boolean;
  is_creator: boolean;
};

/** Returns "Today / Wednesday", "Tomorrow / Thursday", "Friday", etc. */
function getDayLabel(dateStr: string): string {
  const d = new Date(dateStr);
  const now = new Date();
  const eventDay = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffDays = Math.round((eventDay.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  const weekday = d.toLocaleDateString([], { weekday: 'long' });

  if (diffDays === 0) return `Today / ${weekday}`;
  if (diffDays === 1) return `Tomorrow / ${weekday}`;
  if (diffDays > 1 && diffDays < 7) return weekday;

  const dateLabel = d.toLocaleDateString([], { month: 'short', day: 'numeric' });
  return `${dateLabel} / ${weekday}`;
}

function getDateKey(dateStr: string): string {
  const d = new Date(dateStr);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

type DayGroup = { key: string; label: string; ideas: DateIdea[] };

function groupByDay(ideas: DateIdea[]): DayGroup[] {
  const groups = new Map<string, { label: string; ideas: DateIdea[] }>();

  for (const idea of ideas) {
    if (!idea.date_time) continue;
    const key = getDateKey(idea.date_time);
    if (!groups.has(key)) {
      groups.set(key, { label: getDayLabel(idea.date_time), ideas: [] });
    }
    groups.get(key)!.ideas.push(idea);
  }

  const noDate = ideas.filter((i) => !i.date_time);
  const sorted = [...groups.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, { label, ideas: dayIdeas }]) => ({ key, label, ideas: dayIdeas }));

  if (noDate.length > 0) {
    sorted.push({ key: 'no-date', label: 'Upcoming', ideas: noDate });
  }
  return sorted;
}

export default function Explore() {
  const { user } = useAuth();
  const router = useRouter();
  const [ideas, setIdeas] = useState<DateIdea[]>([]);
  const [loading, setLoading] = useState(true);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [selectedCityId, setSelectedCityId] = useState(DEFAULT_CITY_ID);
  const selectedCity = CITIES.find((c) => c.id === selectedCityId) || CITIES[0];

  useFocusEffect(
    useCallback(() => {
      fetchIdeas();
      fetchAvatar();
    }, [user?.id])
  );

  const fetchAvatar = async () => {
    if (!user) return;
    const { data: profile } = await supabase
      .from('profiles')
      .select('image_path')
      .eq('id', user.id)
      .single();

    if (profile?.image_path) {
      const { data } = supabase.storage.from('images').getPublicUrl(profile.image_path);
      setAvatarUrl(data.publicUrl);
    }
  };

  const fetchIdeas = async () => {
    if (!user) return;

    const { data: ideasData } = await supabase
      .from('date_ideas')
      .select('*')
      .order('date_time', { ascending: true });

    if (!ideasData) {
      setLoading(false);
      return;
    }

    const ideaIds = ideasData.map((i) => i.id);
    const { data: participants } = await supabase
      .from('date_idea_participants')
      .select('date_idea_id, user_id, status')
      .in('date_idea_id', ideaIds);

    const creatorIds = [...new Set(ideasData.map((i) => i.creator_id))];
    const { data: profiles } = await supabase
      .from('profiles')
      .select('id, name, image_path')
      .in('id', creatorIds);

    const profileMap = new Map(profiles?.map((p) => [p.id, { name: p.name, image_path: p.image_path }]) || []);

    const enriched: DateIdea[] = ideasData.map((idea) => {
      const ideaParticipants = participants?.filter((p) => p.date_idea_id === idea.id) || [];
      const acceptedCount = ideaParticipants.filter((p) => (p as any).status === 'accepted').length;
      return {
        ...idea,
        participant_count: acceptedCount,
        has_joined: ideaParticipants.some((p) => p.user_id === user.id),
        is_creator: idea.creator_id === user.id,
        creator_name: profileMap.get(idea.creator_id)?.name || null,
        creator_image_url: profileMap.get(idea.creator_id)?.image_path
          ? supabase.storage.from('images').getPublicUrl(profileMap.get(idea.creator_id)!.image_path!).data.publicUrl
          : null,
      };
    });

    setIdeas(enriched);
    setLoading(false);
  };

  const dayGroups = groupByDay(ideas);

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={SarajevoColors.textPrimary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* City Cover */}
        <CoverImage
          imageUrl={selectedCity.imageUrl}
          onSearchPress={() => {}}
          onMorePress={() => router.push('/(tabs)/settings')}
        />
        <CityInfo city={selectedCity} />

        {/* City Selector */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.citySelector}
        >
          {CITIES.map((city) => {
            const isSelected = city.id === selectedCityId;
            return (
              <TouchableOpacity
                key={city.id}
                style={[
                  styles.cityPill,
                  isSelected && styles.cityPillSelected,
                ]}
                onPress={() => { haptics.selection(); setSelectedCityId(city.id); }}
                activeOpacity={0.7}
              >
                <ThemedText
                  style={[
                    styles.cityPillText,
                    isSelected && styles.cityPillTextSelected,
                  ]}
                >
                  {city.name}
                </ThemedText>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Timeline sections */}
        {dayGroups.length === 0 ? (
          <View style={styles.emptyState}>
            <ThemedText style={styles.emptyTitle}>No dates yet</ThemedText>
            <ThemedText style={styles.emptySubtitle}>
              Be the first to post a date idea!
            </ThemedText>
          </View>
        ) : (
          dayGroups.map((group) => (
            <View key={group.key}>
              <View style={styles.daySectionHeader}>
                <ThemedText style={styles.daySectionTitle}>
                  {group.label}
                </ThemedText>
              </View>
              <View style={styles.cardList}>
                {group.ideas.map((idea, i) => (
                  <EventCard key={idea.id} event={idea} index={i} />
                ))}
              </View>
            </View>
          ))
        )}
      </ScrollView>

      {/* FAB */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => { haptics.medium(); router.push('/(tabs)/create-event'); }}
        activeOpacity={0.85}
      >
        <IconSymbol size={26} name="plus" color="#fff" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: SarajevoColors.background,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: SarajevoColors.background,
  },
  scrollContent: {
    paddingBottom: 100,
  },

  // City selector pills
  citySelector: {
    paddingHorizontal: 20,
    paddingBottom: 8,
    gap: 8,
  },
  cityPill: {
    backgroundColor: SarajevoColors.border,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  cityPillSelected: {
    backgroundColor: SarajevoColors.ctaBackground,
  },
  cityPillText: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 14,
    color: SarajevoColors.textSecondary,
  },
  cityPillTextSelected: {
    color: SarajevoColors.ctaText,
  },

  // Day section header
  daySectionHeader: {
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E8E8ED',
  },
  daySectionTitle: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 14,
    color: SarajevoColors.textSecondary,
    letterSpacing: 0.2,
  },

  // Card list
  cardList: {
    paddingHorizontal: 20,
  },

  // Empty state
  emptyState: {
    paddingTop: 60,
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 20,
  },
  emptyTitle: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 18,
    color: SarajevoColors.textPrimary,
  },
  emptySubtitle: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 14,
    color: SarajevoColors.textSecondary,
  },

  // FAB
  fab: {
    position: 'absolute',
    bottom: 32,
    right: 24,
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: SarajevoColors.ctaBackground,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
});
