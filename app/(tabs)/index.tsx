import { useEffect, useState } from 'react';
import {
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  FlatList,
  Dimensions,
} from 'react-native';
import { Image } from 'expo-image';
import { ThemedView } from '@/components/themed-view';
import { ThemedText } from '@/components/themed-text';
import { supabase } from '@/lib/supabase';
import { SarajevoColors } from '@/constants/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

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

export default function HomeScreen() {
  const [profiles, setProfiles] = useState<Profile[]>([]);

  useEffect(() => {
    fetchProfiles();
  }, []);

  const fetchProfiles = async () => {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: true });

    if (data) setProfiles(data);
  };

  // Split: first 5 for horizontal row, rest for list
  const featured = profiles.slice(0, 5);
  const rest = profiles.slice(5);

  return (
    <ThemedView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <ThemedView style={styles.header}>
          <ThemedText style={styles.title}>Discover</ThemedText>
        </ThemedView>

        {/* Horizontal scroll section */}
        <ThemedText style={styles.sectionTitle}>New around you</ThemedText>
        <FlatList
          data={featured}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.horizontalList}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.hCard} activeOpacity={0.9}>
              {item.image_path && (
                <Image
                  source={{ uri: getImageUrl(item.image_path) }}
                  style={styles.hCardImage}
                  contentFit="cover"
                />
              )}
              <ThemedView style={styles.hCardInfo}>
                <ThemedText style={styles.hCardName} numberOfLines={1}>{item.name}, {item.age}</ThemedText>
                {item.location && (
                  <ThemedText style={styles.hCardLocation} numberOfLines={1}>
                    {item.location.split(',')[0]}
                  </ThemedText>
                )}
              </ThemedView>
            </TouchableOpacity>
          )}
        />

        {/* Vertical list section */}
        <ThemedText style={[styles.sectionTitle, { marginTop: 28 }]}>People you might like</ThemedText>
        <ThemedView style={styles.verticalList}>
          {rest.map((profile) => (
            <TouchableOpacity key={profile.id} style={styles.listRow} activeOpacity={0.8}>
              <ThemedView style={styles.listImageWrap}>
                {profile.image_path && (
                  <Image
                    source={{ uri: getImageUrl(profile.image_path) }}
                    style={styles.listImage}
                    contentFit="cover"
                  />
                )}
              </ThemedView>
              <ThemedView style={styles.listInfo}>
                <ThemedText style={styles.listName}>{profile.name}, {profile.age}</ThemedText>
                {profile.bio && (
                  <ThemedText style={styles.listBio} numberOfLines={2}>{profile.bio}</ThemedText>
                )}
                {profile.location && (
                  <ThemedText style={styles.listLocation}>{profile.location}</ThemedText>
                )}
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
  scrollContent: {
    paddingBottom: 32,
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
  sectionTitle: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 17,
    color: SarajevoColors.textPrimary,
    paddingHorizontal: 20,
    marginBottom: 14,
  },

  // Horizontal cards
  horizontalList: {
    paddingHorizontal: 20,
    gap: 12,
  },
  hCard: {
    width: 130,
  },
  hCardImage: {
    width: 130,
    height: 170,
    borderRadius: 12,
    backgroundColor: '#E8E5E1',
  },
  hCardInfo: {
    marginTop: 8,
    gap: 2,
  },
  hCardName: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 14,
    color: SarajevoColors.textPrimary,
  },
  hCardLocation: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 12,
    color: SarajevoColors.textSecondary,
  },

  // Vertical list
  verticalList: {
    paddingHorizontal: 20,
    gap: 4,
  },
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    gap: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: SarajevoColors.border,
  },
  listImageWrap: {
    width: 100,
    height: 70,
    borderRadius: 10,
    overflow: 'hidden',
    backgroundColor: '#E8E5E1',
  },
  listImage: {
    width: '100%',
    height: '100%',
  },
  listInfo: {
    flex: 1,
    gap: 3,
  },
  listName: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 16,
    color: SarajevoColors.textPrimary,
  },
  listBio: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 13,
    lineHeight: 18,
    color: SarajevoColors.textSecondary,
  },
  listLocation: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 12,
    color: SarajevoColors.placeholder,
  },

});
