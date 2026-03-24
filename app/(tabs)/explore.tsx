import { useEffect, useState } from 'react';
import {
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import { Image } from 'expo-image';
import { ThemedView } from '@/components/themed-view';
import { ThemedText } from '@/components/themed-text';
import { supabase } from '@/lib/supabase';
import { SarajevoColors } from '@/constants/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const GRID_GAP = 10;
const HALF_WIDTH = (SCREEN_WIDTH - 32 - GRID_GAP) / 2;

type Profile = {
  id: string;
  name: string;
  age: number;
  bio: string | null;
  location: string | null;
  image_path: string | null;
};

const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL!;

function getImageUrl(imagePath: string) {
  return `${SUPABASE_URL}/storage/v1/object/public/images/${imagePath}`;
}

type Category = {
  title: string;
  subtitle?: string;
  tint: string;
  profiles: Profile[];
  size: 'full' | 'half';
};

export default function Explore() {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProfiles();
  }, []);

  const fetchProfiles = async () => {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: true });

    if (data) setProfiles(data);
    setLoading(false);
  };

  if (loading) {
    return (
      <ThemedView style={styles.centered}>
        <ActivityIndicator size="large" color={SarajevoColors.textPrimary} />
      </ThemedView>
    );
  }

  // Build categories from profiles
  const categories: Category[] = [
    {
      title: 'New people',
      tint: '#C4953A',
      profiles: profiles.slice(0, 5),
      size: 'full',
    },
    {
      title: 'Coffee\ndates',
      tint: '#B85C38',
      profiles: profiles.slice(2, 5),
      size: 'half',
    },
    {
      title: 'Active\n& outdoors',
      tint: '#8B5E83',
      profiles: profiles.slice(4, 7),
      size: 'half',
    },
    {
      title: 'Night\nowls',
      tint: '#4A6670',
      profiles: profiles.slice(6, 9),
      size: 'half',
    },
    {
      title: 'Creative\nsouls',
      tint: '#7B6B4E',
      profiles: profiles.slice(1, 4),
      size: 'half',
    },
  ];

  return (
    <ThemedView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <ThemedView style={styles.header}>
          <ThemedText style={styles.title}>Explore</ThemedText>
        </ThemedView>

        {/* Featured card (full width) */}
        {categories[0] && (
          <TouchableOpacity style={styles.featuredCard} activeOpacity={0.9}>
            {categories[0].profiles[0]?.image_path && (
              <Image
                source={{ uri: getImageUrl(categories[0].profiles[0].image_path) }}
                style={styles.featuredImage}
                contentFit="cover"
              />
            )}
            <ThemedView style={[styles.tintOverlay, { backgroundColor: categories[0].tint }]} />
            <ThemedView style={styles.cardBadge}>
              <ThemedText style={styles.badgeText}>{categories[0].profiles.length}</ThemedText>
            </ThemedView>
            <ThemedView style={styles.featuredInfo}>
              <ThemedText style={styles.featuredTitle}>{categories[0].title}</ThemedText>
            </ThemedView>

            {/* Avatar row */}
            <ThemedView style={styles.avatarRow}>
              {categories[0].profiles.slice(0, 5).map((p, i) => (
                p.image_path && (
                  <ThemedView key={p.id} style={[styles.avatar, { marginLeft: i > 0 ? -10 : 0, zIndex: 5 - i }]}>
                    <Image
                      source={{ uri: getImageUrl(p.image_path) }}
                      style={styles.avatarImage}
                      contentFit="cover"
                    />
                  </ThemedView>
                )
              ))}
            </ThemedView>
          </TouchableOpacity>
        )}

        {/* Section label */}
        <ThemedView style={styles.sectionHeader}>
          <ThemedText style={styles.sectionTitle}>Browse by vibe</ThemedText>
          <ThemedText style={styles.sectionSubtitle}>Find people with similar energy</ThemedText>
        </ThemedView>

        {/* Grid of category cards */}
        <ThemedView style={styles.grid}>
          {categories.slice(1).map((cat, index) => (
            <TouchableOpacity key={index} style={styles.gridCard} activeOpacity={0.9}>
              {cat.profiles[0]?.image_path && (
                <Image
                  source={{ uri: getImageUrl(cat.profiles[0].image_path) }}
                  style={styles.gridImage}
                  contentFit="cover"
                />
              )}
              <ThemedView style={[styles.tintOverlay, { backgroundColor: cat.tint }]} />
              <ThemedView style={styles.cardBadge}>
                <ThemedText style={styles.badgeText}>{cat.profiles.length}</ThemedText>
              </ThemedView>
              <ThemedView style={styles.gridInfo}>
                <ThemedText style={styles.gridTitle}>{cat.title}</ThemedText>
              </ThemedView>
            </TouchableOpacity>
          ))}
        </ThemedView>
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
    paddingTop: 60,
    paddingBottom: 20,
    paddingHorizontal: 4,
  },
  title: {
    fontFamily: 'PlayfairDisplay_400Regular',
    fontSize: 32,
    color: SarajevoColors.textPrimary,
  },

  // Featured card
  featuredCard: {
    width: '100%',
    height: 200,
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 8,
  },
  featuredImage: {
    ...StyleSheet.absoluteFillObject,
  },
  tintOverlay: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.55,
  },
  featuredInfo: {
    position: 'absolute',
    bottom: 16,
    left: 16,
  },
  featuredTitle: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 22,
    color: '#fff',
  },
  avatarRow: {
    position: 'absolute',
    bottom: 16,
    right: 16,
    flexDirection: 'row',
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#fff',
    overflow: 'hidden',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  cardBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: 'rgba(0,0,0,0.35)',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  badgeText: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 12,
    color: '#fff',
  },

  // Section
  sectionHeader: {
    paddingHorizontal: 4,
    paddingTop: 20,
    paddingBottom: 14,
    gap: 2,
  },
  sectionTitle: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 17,
    color: SarajevoColors.textPrimary,
  },
  sectionSubtitle: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 14,
    color: SarajevoColors.textSecondary,
  },

  // Grid
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: GRID_GAP,
  },
  gridCard: {
    width: HALF_WIDTH,
    height: HALF_WIDTH * 1.15,
    borderRadius: 14,
    overflow: 'hidden',
  },
  gridImage: {
    ...StyleSheet.absoluteFillObject,
  },
  gridInfo: {
    position: 'absolute',
    bottom: 14,
    left: 14,
  },
  gridTitle: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 18,
    color: '#fff',
    lineHeight: 22,
  },
});
