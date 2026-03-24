import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { SarajevoColors } from '@/constants/theme';
import { haptics } from '@/hooks/use-haptics';

export type EventCardData = {
  id: string;
  title: string;
  location: string | null;
  date_time: string | null;
  max_participants: number;
  participant_count: number;
  creator_name: string | null;
  creator_image_url?: string | null;
};

// Keyword-matched cover images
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

// Stable color per host name
const HOST_COLORS = ['#E8915A', '#7B68EE', '#4CAF50', '#E91E63', '#FF9800', '#00BCD4', '#9C27B0'];
function getHostColor(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return HOST_COLORS[Math.abs(hash) % HOST_COLORS.length];
}

function formatTime(dateStr: string) {
  const d = new Date(dateStr);
  return d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

export function EventCard({
  event,
  index = 0,
}: {
  event: EventCardData;
  index?: number;
}) {
  const router = useRouter();
  const hostName = event.creator_name || 'Someone';
  const hostColor = getHostColor(hostName);
  const spotsLeft = event.max_participants - event.participant_count;
  const coverUri = getCoverImage(event.title, index);

  return (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.7}
      onPress={() => { haptics.light(); router.push(`/event/${event.id}`); }}
    >
      {/* Square thumbnail */}
      <Image
        source={{ uri: coverUri }}
        style={styles.thumbnail}
        contentFit="cover"
        transition={200}
      />

      {/* Right content */}
      <View style={styles.body}>
        {/* Host row: avatar + name (left), spots tag (right) */}
        <View style={styles.hostRow}>
          <View style={styles.hostLeft}>
            {event.creator_image_url ? (
              <Image
                source={{ uri: event.creator_image_url }}
                style={styles.hostDot}
                contentFit="cover"
              />
            ) : (
              <View style={[styles.hostDot, { backgroundColor: hostColor }]}>
                <ThemedText style={styles.hostDotText}>
                  {hostName[0]?.toLowerCase()}
                </ThemedText>
              </View>
            )}
            <ThemedText style={styles.hostName} numberOfLines={1}>
              {hostName}
            </ThemedText>
          </View>
          {spotsLeft > 0 && (
            <View style={styles.spotsTag}>
              <IconSymbol size={11} name="link" color="#34C759" />
              <ThemedText style={styles.spotsTagText}>
                {spotsLeft} {spotsLeft === 1 ? 'spot' : 'spots'}
              </ThemedText>
            </View>
          )}
        </View>

        {/* Title */}
        <ThemedText style={styles.title} numberOfLines={2}>
          {event.title}
        </ThemedText>

        {/* Meta row: time + location inline */}
        <View style={styles.metaRow}>
          {event.date_time && (
            <>
              <IconSymbol size={13} name="clock" color={SarajevoColors.placeholder} />
              <ThemedText style={styles.metaText}>
                {formatTime(event.date_time)}
              </ThemedText>
            </>
          )}
          {event.date_time && event.location && (
            <View style={styles.metaSep} />
          )}
          {event.location && (
            <>
              <IconSymbol size={13} name="mappin" color={SarajevoColors.placeholder} />
              <ThemedText style={styles.metaText} numberOfLines={1}>
                {event.location}
              </ThemedText>
            </>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 12,
    gap: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#F0F0F0',
  },

  // Square thumbnail with rounded corners
  thumbnail: {
    width: 80,
    height: 80,
    borderRadius: 10,
    backgroundColor: '#F2F2F7',
  },

  // Right side content
  body: {
    flex: 1,
    justifyContent: 'center',
    gap: 3,
  },

  // Host row: small avatar dot + name on left, spots on right
  hostRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  hostLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  hostDot: {
    width: 18,
    height: 18,
    borderRadius: 9,
    justifyContent: 'center',
    alignItems: 'center',
  },
  hostDotText: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 9,
    color: '#fff',
  },
  hostName: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 13,
    color: SarajevoColors.textSecondary,
  },
  spotsTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  spotsTagText: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 12,
    color: '#34C759',
  },

  // Title
  title: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 16,
    color: SarajevoColors.textPrimary,
    lineHeight: 22,
  },

  // Meta row: time + location on one line
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  metaSep: {
    width: 8,
  },
  metaText: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 13,
    color: SarajevoColors.textSecondary,
  },
});
