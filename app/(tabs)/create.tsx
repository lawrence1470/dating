import { useState, useEffect } from 'react';
import {
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  View,
  Image,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { SarajevoColors } from '@/constants/theme';
import { useAuth } from '@/hooks/use-auth';
import { supabase } from '@/lib/supabase';

export default function CreateEvent() {
  const { user } = useAuth();
  const [eventName, setEventName] = useState('');
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    supabase
      .from('profiles')
      .select('image_path')
      .eq('id', user.id)
      .single()
      .then(({ data }) => {
        if (data?.image_path) {
          const { data: urlData } = supabase.storage.from('images').getPublicUrl(data.image_path);
          setAvatarUrl(urlData.publicUrl);
        }
      });
  }, [user?.id]);

  return (
    <LinearGradient
      colors={['#C8C8CE', '#A8A8B0', '#B0B0B8']}
      locations={[0, 0.5, 1]}
      style={styles.container}
    >
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          bounces={false}
        >
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.avatarContainer}>
              {avatarUrl ? (
                <Image source={{ uri: avatarUrl }} style={styles.avatar} />
              ) : (
                <View style={[styles.avatar, { backgroundColor: '#3C3C3E' }]} />
              )}
              <View style={styles.onlineDot} />
            </View>
            <ThemedText style={styles.headerTitle}>Create Event</ThemedText>
            <View style={{ width: 36 }} />
          </View>

          {/* Image Upload */}
          <TouchableOpacity style={styles.imageUpload} activeOpacity={0.7}>
            <View style={styles.imagePlaceholder}>
              <IconSymbol name="camera.fill" size={40} color="#B0B0B8" />
            </View>
            <View style={styles.editBadge}>
              <IconSymbol name="pencil" size={14} color="#FFFFFF" />
            </View>
          </TouchableOpacity>

          {/* Event Name + Date/Time Card */}
          <View style={styles.card}>
            <View style={styles.cardRow}>
              <TextInput
                style={styles.eventNameInput}
                placeholder="Event Name"
                placeholderTextColor="#8E8E93"
                value={eventName}
                onChangeText={setEventName}
              />
            </View>

            <View style={styles.separator} />

            <View style={styles.cardRow}>
              <View style={[styles.dot, { backgroundColor: '#34C759' }]} />
              <ThemedText style={styles.rowLabel}>Start</ThemedText>
              <ThemedText style={styles.rowValue}>Thu, Jun 26 at 6:00 AM</ThemedText>
            </View>

            <View style={styles.separator} />

            <View style={styles.cardRow}>
              <View style={[styles.dot, { backgroundColor: '#FF3B30' }]} />
              <ThemedText style={styles.rowLabel}>End</ThemedText>
              <ThemedText style={styles.rowValue}>7:00 AM</ThemedText>
            </View>
          </View>

          {/* Location + Description Card */}
          <View style={styles.card}>
            <TouchableOpacity style={styles.cardRow} activeOpacity={0.6}>
              <IconSymbol name="location.fill" size={18} color="#8E8E93" />
              <ThemedText style={styles.rowLabelIcon}>Choose Location</ThemedText>
            </TouchableOpacity>

            <View style={styles.separator} />

            <TouchableOpacity style={styles.cardRow} activeOpacity={0.6}>
              <IconSymbol name="text.alignleft" size={18} color="#8E8E93" />
              <ThemedText style={styles.rowLabelIcon}>Add Description</ThemedText>
            </TouchableOpacity>
          </View>

          {/* Options Section */}
          <ThemedText style={styles.sectionHeader}>Options</ThemedText>

          <View style={styles.card}>
            <TouchableOpacity style={styles.cardRow} activeOpacity={0.6}>
              <IconSymbol name="eye.fill" size={18} color="#8E8E93" />
              <ThemedText style={styles.rowLabelIcon}>Visibility</ThemedText>
              <View style={styles.rowRight}>
                <ThemedText style={styles.rowValue}>Public</ThemedText>
                <IconSymbol name="chevron.down" size={14} color="#8E8E93" />
              </View>
            </TouchableOpacity>

            <View style={styles.separator} />

            <TouchableOpacity style={styles.cardRow} activeOpacity={0.6}>
              <IconSymbol name="person.2.fill" size={18} color="#8E8E93" />
              <ThemedText style={styles.rowLabelIcon}>Capacity</ThemedText>
              <View style={styles.rowRight}>
                <ThemedText style={styles.rowValue}>Unlimited</ThemedText>
                <IconSymbol name="chevron.down" size={14} color="#8E8E93" />
              </View>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 60,
    paddingBottom: 16,
  },
  avatarContainer: {
    width: 36,
    height: 36,
    position: 'relative',
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
  },
  onlineDot: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#34C759',
    borderWidth: 2,
    borderColor: '#C8C8CE',
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: '#1C1C1E',
  },
  imageUpload: {
    width: '100%',
    height: 200,
    borderRadius: 16,
    marginBottom: 16,
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  imagePlaceholder: {
    flex: 1,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  editBadge: {
    position: 'absolute',
    bottom: -4,
    right: -4,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#3C3C3E',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#C8C8CE',
  },
  card: {
    backgroundColor: 'rgba(255, 255, 255, 0.75)',
    borderRadius: 14,
    marginBottom: 12,
    overflow: 'hidden',
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 13,
  },
  separator: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: 'rgba(0, 0, 0, 0.12)',
    marginLeft: 16,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 12,
  },
  eventNameInput: {
    flex: 1,
    fontSize: 20,
    fontWeight: '600',
    color: '#1C1C1E',
    padding: 0,
  },
  rowLabel: {
    fontSize: 15,
    color: '#1C1C1E',
    flex: 1,
  },
  rowLabelIcon: {
    fontSize: 15,
    color: '#8E8E93',
    marginLeft: 10,
    flex: 1,
  },
  rowValue: {
    fontSize: 15,
    color: '#8E8E93',
  },
  rowRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  sectionHeader: {
    fontSize: 13,
    fontWeight: '500',
    color: 'rgba(60, 60, 67, 0.6)',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
    marginLeft: 16,
  },
});
