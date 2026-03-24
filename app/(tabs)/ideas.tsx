import { useCallback, useState } from 'react';
import {
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { ThemedView } from '@/components/themed-view';
import { ThemedText } from '@/components/themed-text';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/hooks/use-auth';
import { SarajevoColors } from '@/constants/theme';

type DateIdea = {
  id: string;
  creator_id: string;
  title: string;
  location: string | null;
  date_time: string | null;
  max_participants: number;
  created_at: string | null;
  participant_count: number;
  has_joined: boolean;
  creator_email: string | null;
};

function formatDate(dateStr: string) {
  const d = new Date(dateStr);
  const now = new Date();
  const diffDays = Math.floor((d.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

  const timeStr = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

  if (diffDays === 0) return `Today, ${timeStr}`;
  if (diffDays === 1) return `Tomorrow, ${timeStr}`;
  if (diffDays < 7) {
    return `${d.toLocaleDateString([], { weekday: 'long' })}, ${timeStr}`;
  }
  return `${d.toLocaleDateString([], { month: 'short', day: 'numeric' })}, ${timeStr}`;
}

export default function Ideas() {
  const { user } = useAuth();
  const [ideas, setIdeas] = useState<DateIdea[]>([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      fetchIdeas();
    }, [user?.id])
  );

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

    // Get participant counts and join status
    const ideaIds = ideasData.map((i) => i.id);
    const { data: participants } = await supabase
      .from('date_idea_participants')
      .select('date_idea_id, user_id')
      .in('date_idea_id', ideaIds);

    const enriched: DateIdea[] = ideasData.map((idea) => {
      const ideaParticipants = participants?.filter((p) => p.date_idea_id === idea.id) || [];
      return {
        ...idea,
        participant_count: ideaParticipants.length,
        has_joined: ideaParticipants.some((p) => p.user_id === user.id),
        creator_email: null,
      };
    });

    setIdeas(enriched);
    setLoading(false);
  };

  const handleJoin = async (ideaId: string) => {
    if (!user) return;
    const { error } = await supabase
      .from('date_idea_participants')
      .insert({ date_idea_id: ideaId, user_id: user.id });

    if (error) {
      Alert.alert('Error', error.message);
    } else {
      fetchIdeas();
    }
  };

  const handleLeave = async (ideaId: string) => {
    if (!user) return;
    const { error } = await supabase
      .from('date_idea_participants')
      .delete()
      .eq('date_idea_id', ideaId)
      .eq('user_id', user.id);

    if (error) {
      Alert.alert('Error', error.message);
    } else {
      fetchIdeas();
    }
  };

  if (loading) {
    return (
      <ThemedView style={styles.centered}>
        <ActivityIndicator size="large" color={SarajevoColors.textPrimary} />
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <ThemedView style={styles.header}>
          <ThemedText style={styles.brand}>sarajevo</ThemedText>
          <ThemedText style={styles.title}>Date Ideas</ThemedText>
          <ThemedText style={styles.subtitle}>Happening near you</ThemedText>
        </ThemedView>

        {ideas.length === 0 ? (
          <ThemedView style={styles.emptyState}>
            <ThemedText style={styles.emptyTitle}>No ideas yet</ThemedText>
            <ThemedText style={styles.emptySubtitle}>Be the first to post a date idea!</ThemedText>
          </ThemedView>
        ) : (
          <ThemedView style={styles.list}>
            {ideas.map((idea) => {
              const isFull = idea.participant_count >= idea.max_participants;
              const isCreator = idea.creator_id === user?.id;

              return (
                <ThemedView key={idea.id} style={styles.card}>
                  <ThemedText style={styles.cardTitle}>{idea.title}</ThemedText>

                  {idea.date_time && (
                    <ThemedText style={styles.cardDetail}>{formatDate(idea.date_time)}</ThemedText>
                  )}
                  {idea.location && (
                    <ThemedText style={styles.cardDetail}>{idea.location}</ThemedText>
                  )}

                  <ThemedView style={styles.cardFooter}>
                    <ThemedText style={styles.cardSpots}>
                      {idea.participant_count}/{idea.max_participants} going
                    </ThemedText>

                    {isCreator ? (
                      <ThemedText style={styles.creatorBadge}>Your idea</ThemedText>
                    ) : idea.has_joined ? (
                      <TouchableOpacity
                        style={styles.leaveButton}
                        onPress={() => handleLeave(idea.id)}
                      >
                        <ThemedText style={styles.leaveText}>Leave</ThemedText>
                      </TouchableOpacity>
                    ) : (
                      <TouchableOpacity
                        style={[styles.joinButton, isFull && { opacity: 0.4 }]}
                        onPress={() => handleJoin(idea.id)}
                        disabled={isFull}
                      >
                        <ThemedText style={styles.joinText}>{isFull ? 'Full' : "I'm in"}</ThemedText>
                      </TouchableOpacity>
                    )}
                  </ThemedView>
                </ThemedView>
              );
            })}
          </ThemedView>
        )}
      </ScrollView>
    </ThemedView>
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
    paddingHorizontal: 16,
    paddingBottom: 32,
  },
  header: {
    paddingTop: 64,
    paddingBottom: 24,
    paddingHorizontal: 4,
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
  emptyState: {
    paddingTop: 80,
    alignItems: 'center',
    gap: 8,
  },
  emptyTitle: {
    fontFamily: 'PlayfairDisplay_400Regular',
    fontSize: 24,
    color: SarajevoColors.textPrimary,
  },
  emptySubtitle: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 15,
    color: SarajevoColors.textSecondary,
  },
  list: {
    gap: 12,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    gap: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  cardTitle: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 18,
    color: SarajevoColors.textPrimary,
    marginBottom: 4,
  },
  cardDetail: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 14,
    color: SarajevoColors.textSecondary,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
  },
  cardSpots: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 13,
    color: SarajevoColors.textSecondary,
  },
  joinButton: {
    backgroundColor: SarajevoColors.ctaBackground,
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 20,
  },
  joinText: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 13,
    color: SarajevoColors.ctaText,
  },
  leaveButton: {
    borderRadius: 10,
    borderWidth: 1,
    borderColor: SarajevoColors.border,
    paddingVertical: 8,
    paddingHorizontal: 20,
  },
  leaveText: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 13,
    color: SarajevoColors.textSecondary,
  },
  creatorBadge: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 13,
    color: SarajevoColors.placeholder,
  },
});
