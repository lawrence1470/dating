import { useEffect, useState } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Linking,
  Platform,
  Dimensions,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { SarajevoColors } from '@/constants/theme';
import { supabase } from '@/lib/supabase';
import { LinearGradient } from 'expo-linear-gradient';
import { haptics } from '@/hooks/use-haptics';
import { useAuth } from '@/hooks/use-auth';
import { sendPushToUser, createNotification } from '@/lib/push';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const COVER_HEIGHT = SCREEN_WIDTH * 0.85;

// Keyword-matched cover images (same as event-card, but larger)
const COVER_IMAGES: { keywords: string[]; uri: string }[] = [
  { keywords: ['coffee', 'cafe', 'latte', 'espresso', 'sketch'], uri: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=800&h=800&fit=crop' },
  { keywords: ['wine', 'bar', 'drinks', 'cocktail', 'happy hour', 'vinyl'], uri: 'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?w=800&h=800&fit=crop' },
  { keywords: ['park', 'walk', 'hike', 'outdoor', 'nature', 'picnic', 'trail', 'run'], uri: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800&h=800&fit=crop' },
  { keywords: ['art', 'gallery', 'museum', 'paint', 'creative', 'clay', 'pottery'], uri: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=800&h=800&fit=crop' },
  { keywords: ['dinner', 'restaurant', 'food', 'eat', 'cook', 'kitchen', 'pasta', 'ramen', 'deep dish', 'baking', 'sourdough'], uri: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800&h=800&fit=crop' },
  { keywords: ['movie', 'film', 'cinema', 'watch'], uri: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=800&h=800&fit=crop' },
  { keywords: ['music', 'concert', 'live', 'karaoke', 'sing', 'jazz', 'open mic', 'poetry'], uri: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=800&h=800&fit=crop' },
  { keywords: ['yoga', 'fitness', 'gym', 'sport', 'active'], uri: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=800&h=800&fit=crop' },
  { keywords: ['beach', 'ocean', 'surf', 'swim', 'water', 'bonfire'], uri: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&h=800&fit=crop' },
  { keywords: ['book', 'read', 'library', 'study'], uri: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=800&h=800&fit=crop' },
  { keywords: ['photo', 'golden hour', 'camera'], uri: 'https://images.unsplash.com/photo-1452587925148-ce544e77e70d?w=800&h=800&fit=crop' },
  { keywords: ['thrift', 'shop', 'vintage', 'market'], uri: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800&h=800&fit=crop' },
];

const FALLBACK_IMAGES = [
  'https://images.unsplash.com/photo-1529333166437-7750a6dd5a70?w=800&h=800&fit=crop',
  'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=800&h=800&fit=crop',
  'https://images.unsplash.com/photo-1543007630-9710e4a00a20?w=800&h=800&fit=crop',
  'https://images.unsplash.com/photo-1528605248644-14dd04022da1?w=800&h=800&fit=crop',
];

function getCoverImage(title: string): string {
  const lower = title.toLowerCase();
  for (const entry of COVER_IMAGES) {
    if (entry.keywords.some((kw) => lower.includes(kw))) {
      return entry.uri;
    }
  }
  let hash = 0;
  for (let i = 0; i < title.length; i++) {
    hash = title.charCodeAt(i) + ((hash << 5) - hash);
  }
  return FALLBACK_IMAGES[Math.abs(hash) % FALLBACK_IMAGES.length];
}

const HOST_COLORS = ['#E8915A', '#7B68EE', '#4CAF50', '#E91E63', '#FF9800', '#00BCD4', '#9C27B0'];
function getHostColor(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return HOST_COLORS[Math.abs(hash) % HOST_COLORS.length];
}

function formatDateTime(dateStr: string) {
  const d = new Date(dateStr);
  const now = new Date();
  const eventDay = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffDays = Math.round((eventDay.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

  let dayLabel: string;
  if (diffDays === 0) dayLabel = 'Today';
  else if (diffDays === 1) dayLabel = 'Tomorrow';
  else dayLabel = d.toLocaleDateString([], { weekday: 'long', month: 'short', day: 'numeric' });

  const time = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  return `${dayLabel}, ${time}`;
}

type EventDetail = {
  id: string;
  title: string;
  description: string | null;
  location: string | null;
  date_time: string | null;
  max_participants: number;
  creator_id: string;
  creator_name: string | null;
  creator_image_url: string | null;
  participant_count: number;
};

type JoinStatus = 'none' | 'pending' | 'accepted' | 'rejected';

export default function EventDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [event, setEvent] = useState<EventDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [joinStatus, setJoinStatus] = useState<JoinStatus>('none');
  const [registering, setRegistering] = useState(false);
  const [isCreator, setIsCreator] = useState(false);

  useEffect(() => {
    fetchEvent();
  }, [id, user]);

  const fetchEvent = async () => {
    if (!id || !user) return;

    const { data: eventData } = await supabase
      .from('date_ideas')
      .select('*')
      .eq('id', id)
      .single();

    if (!eventData) {
      setLoading(false);
      return;
    }

    setIsCreator(eventData.creator_id === user.id);

    // Fetch creator profile
    const { data: profile } = await supabase
      .from('profiles')
      .select('name, image_path')
      .eq('id', eventData.creator_id)
      .single();

    // Fetch accepted participant count
    const { count } = await supabase
      .from('date_idea_participants')
      .select('*', { count: 'exact', head: true })
      .eq('date_idea_id', id)
      .eq('status', 'accepted');

    // Check current user's join status
    const { data: myParticipation } = await supabase
      .from('date_idea_participants')
      .select('status')
      .eq('date_idea_id', id)
      .eq('user_id', user.id)
      .maybeSingle();

    if (myParticipation) {
      setJoinStatus(myParticipation.status as JoinStatus);
    }

    const creatorImageUrl = profile?.image_path
      ? supabase.storage.from('images').getPublicUrl(profile.image_path).data.publicUrl
      : null;

    setEvent({
      ...eventData,
      description: (eventData as any).description || null,
      creator_name: profile?.name || null,
      creator_image_url: creatorImageUrl,
      participant_count: count || 0,
    });
    setLoading(false);
  };

  const handleRegister = async () => {
    if (!event || !user || registering) return;
    setRegistering(true);
    haptics.medium();

    // Get current user's profile name
    const { data: myProfile } = await supabase
      .from('profiles')
      .select('name')
      .eq('id', user.id)
      .single();

    // Insert participant with pending status
    const { data: participant } = await supabase
      .from('date_idea_participants')
      .insert({
        date_idea_id: event.id,
        user_id: user.id,
        status: 'pending',
      })
      .select('id')
      .single();

    if (participant) {
      const myName = myProfile?.name || 'Someone';

      // Create in-app notification for creator
      await createNotification(
        event.creator_id,
        'join_request',
        'New Join Request',
        `${myName} wants to join ${event.title}`,
        {
          event_id: event.id,
          requester_id: user.id,
          participant_id: participant.id,
          event_title: event.title,
        }
      );

      // Send push notification to creator
      await sendPushToUser(
        event.creator_id,
        'New Join Request',
        `${myName} wants to join ${event.title}`,
        { event_id: event.id }
      );

      setJoinStatus('pending');
    }

    setRegistering(false);
  };

  const openMaps = () => {
    if (!event?.location) return;
    const encoded = encodeURIComponent(event.location);
    const url = Platform.select({
      ios: `maps:0,0?q=${encoded}`,
      android: `geo:0,0?q=${encoded}`,
      default: `https://maps.google.com/?q=${encoded}`,
    });
    Linking.openURL(url!);
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={SarajevoColors.textPrimary} />
      </View>
    );
  }

  if (!event) {
    return (
      <View style={styles.centered}>
        <ThemedText style={styles.errorText}>Event not found</ThemedText>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ThemedText style={styles.backButtonText}>Go back</ThemedText>
        </TouchableOpacity>
      </View>
    );
  }

  const hostName = event.creator_name || 'Someone';
  const hostColor = getHostColor(hostName);
  const coverUri = getCoverImage(event.title);
  const spotsLeft = event.max_participants - event.participant_count;

  // Determine CTA button state
  const getCtaConfig = () => {
    if (isCreator) return { label: 'Your Event', style: styles.ctaButtonDisabled, disabled: true };
    switch (joinStatus) {
      case 'pending':
        return { label: 'Pending', style: styles.ctaButtonPending, disabled: true };
      case 'accepted':
        return { label: 'Going', style: styles.ctaButtonGoing, disabled: true };
      case 'rejected':
        return { label: 'Rejected', style: styles.ctaButtonDisabled, disabled: true };
      case 'none':
      default:
        return { label: 'Register', style: styles.ctaButton, disabled: registering || spotsLeft <= 0 };
    }
  };
  const cta = getCtaConfig();

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: insets.bottom + 80 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Cover Image */}
        <View style={styles.coverContainer}>
          <Image
            source={{ uri: coverUri }}
            style={styles.coverImage}
            contentFit="cover"
            transition={300}
          />
          <LinearGradient
            colors={['rgba(0,0,0,0.4)', 'transparent', 'rgba(0,0,0,0.6)']}
            locations={[0, 0.4, 1]}
            style={StyleSheet.absoluteFill}
          />

          {/* Back button */}
          <TouchableOpacity
            style={[styles.headerButton, { top: insets.top + 8, left: 16 }]}
            onPress={() => { haptics.light(); router.back(); }}
            activeOpacity={0.7}
          >
            <IconSymbol size={20} name="chevron.left" color="#fff" />
          </TouchableOpacity>
        </View>

        {/* Content */}
        <View style={styles.content}>
          {/* Title */}
          <ThemedText style={styles.title}>{event.title}</ThemedText>

          {/* Date/Time */}
          {event.date_time && (
            <ThemedText style={styles.dateTime}>
              {formatDateTime(event.date_time)}
            </ThemedText>
          )}

          {/* Host Row */}
          <View style={styles.hostRow}>
            {event.creator_image_url ? (
              <Image
                source={{ uri: event.creator_image_url }}
                style={styles.hostAvatar}
                contentFit="cover"
              />
            ) : (
              <View style={[styles.hostAvatar, { backgroundColor: hostColor }]}>
                <ThemedText style={styles.hostAvatarText}>
                  {hostName[0]?.toUpperCase()}
                </ThemedText>
              </View>
            )}
            <View style={styles.hostInfo}>
              <ThemedText style={styles.hostName}>{hostName}</ThemedText>
              <ThemedText style={styles.hostSubtitle}>Host</ThemedText>
            </View>
          </View>

          {/* Spots Info */}
          {spotsLeft > 0 && (
            <View style={styles.spotsRow}>
              <IconSymbol size={14} name="person.2" color={SarajevoColors.success} />
              <ThemedText style={styles.spotsText}>
                {spotsLeft} {spotsLeft === 1 ? 'spot' : 'spots'} left · {event.participant_count} going
              </ThemedText>
            </View>
          )}

          {/* Divider */}
          <View style={styles.divider} />

          {/* Location */}
          {event.location && (
            <>
              <ThemedText style={styles.sectionLabel}>Location</ThemedText>
              <TouchableOpacity style={styles.locationRow} onPress={() => { haptics.light(); openMaps(); }} activeOpacity={0.7}>
                <IconSymbol size={18} name="mappin.circle.fill" color={SarajevoColors.accent} />
                <ThemedText style={styles.locationText}>{event.location}</ThemedText>
                <IconSymbol size={14} name="arrow.up.right" color={SarajevoColors.textSecondary} />
              </TouchableOpacity>
              <View style={styles.divider} />
            </>
          )}

          {/* About */}
          {event.description && (
            <>
              <ThemedText style={styles.sectionLabel}>About Event</ThemedText>
              <ThemedText style={styles.descriptionText}>{event.description}</ThemedText>
            </>
          )}
        </View>
      </ScrollView>

      {/* Bottom CTA */}
      <View style={[styles.bottomBar, { paddingBottom: insets.bottom + 12 }]}>
        <TouchableOpacity
          style={cta.style}
          activeOpacity={0.85}
          disabled={cta.disabled}
          onPress={handleRegister}
        >
          {registering ? (
            <ActivityIndicator size="small" color={SarajevoColors.ctaText} />
          ) : (
            <ThemedText style={
              joinStatus === 'accepted' ? styles.ctaButtonTextGoing :
              joinStatus === 'pending' ? styles.ctaButtonTextPending :
              styles.ctaButtonText
            }>
              {cta.label}
            </ThemedText>
          )}
        </TouchableOpacity>
      </View>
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
    gap: 16,
  },
  errorText: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 16,
    color: SarajevoColors.textSecondary,
  },
  backButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  backButtonText: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 15,
    color: SarajevoColors.accent,
  },

  // Cover
  coverContainer: {
    width: SCREEN_WIDTH,
    height: COVER_HEIGHT,
  },
  coverImage: {
    width: '100%',
    height: '100%',
  },
  headerButton: {
    position: 'absolute',
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'center',
    alignItems: 'center',
  },

  // Content
  content: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  title: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 28,
    color: SarajevoColors.textPrimary,
    lineHeight: 34,
  },
  dateTime: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 15,
    color: SarajevoColors.textSecondary,
    marginTop: 6,
  },

  // Host
  hostRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 20,
    gap: 12,
  },
  hostAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  hostAvatarText: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 16,
    color: '#fff',
  },
  hostInfo: {
    flex: 1,
    gap: 2,
  },
  hostName: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 16,
    color: SarajevoColors.textPrimary,
  },
  hostSubtitle: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 13,
    color: SarajevoColors.textSecondary,
  },

  // Spots
  spotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 16,
  },
  spotsText: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 14,
    color: SarajevoColors.success,
  },

  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: '#E8E8ED',
    marginVertical: 20,
  },

  // Location
  sectionLabel: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 13,
    color: SarajevoColors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 10,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  locationText: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 16,
    color: SarajevoColors.textPrimary,
    flex: 1,
  },

  // Description
  descriptionText: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 16,
    color: SarajevoColors.textPrimary,
    lineHeight: 24,
  },

  // Bottom CTA
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 20,
    paddingTop: 12,
    backgroundColor: SarajevoColors.background,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#E8E8ED',
  },
  ctaButton: {
    backgroundColor: SarajevoColors.ctaBackground,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  ctaButtonPending: {
    backgroundColor: SarajevoColors.border,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  ctaButtonGoing: {
    backgroundColor: '#E8F5E9',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  ctaButtonDisabled: {
    backgroundColor: SarajevoColors.border,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  ctaButtonText: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 17,
    color: SarajevoColors.ctaText,
  },
  ctaButtonTextPending: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 17,
    color: SarajevoColors.textSecondary,
  },
  ctaButtonTextGoing: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 17,
    color: SarajevoColors.success,
  },
});
