import { useCallback, useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { SarajevoColors } from '@/constants/theme';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/hooks/use-auth';
import { haptics } from '@/hooks/use-haptics';
import { sendPushToUser, createNotification } from '@/lib/push';

type NotificationItem = {
  id: string;
  type: string;
  title: string;
  body: string | null;
  data: {
    event_id?: string;
    requester_id?: string;
    participant_id?: string;
    event_title?: string;
  };
  read: boolean;
  created_at: string;
  requester_name?: string;
  requester_image_url?: string | null;
};

const HOST_COLORS = ['#E8915A', '#7B68EE', '#4CAF50', '#E91E63', '#FF9800', '#00BCD4', '#9C27B0'];
function getHostColor(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return HOST_COLORS[Math.abs(hash) % HOST_COLORS.length];
}

function timeAgo(dateStr: string): string {
  const now = Date.now();
  const then = new Date(dateStr).getTime();
  const diffMin = Math.floor((now - then) / 60000);
  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  return `${diffDay}d ago`;
}

export default function NotificationsScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [acting, setActing] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      fetchNotifications();
    }, [user?.id])
  );

  const fetchNotifications = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (!data) {
      setLoading(false);
      return;
    }

    // Fetch requester profiles for join_request notifications
    const requesterIds = [
      ...new Set(
        data
          .filter((n) => n.data?.requester_id)
          .map((n) => (n.data as { requester_id?: string }).requester_id!)
      ),
    ];

    let profileMap = new Map<string, { name: string; image_path: string | null }>();
    if (requesterIds.length > 0) {
      const { data: profiles } = await supabase
        .from('profiles')
        .select('id, name, image_path')
        .in('id', requesterIds);
      profileMap = new Map(
        profiles?.map((p) => [p.id, { name: p.name, image_path: p.image_path }]) || []
      );
    }

    const enriched: NotificationItem[] = data.map((n) => {
      const requesterId = (n.data as { requester_id?: string })?.requester_id;
      const profile = requesterId ? profileMap.get(requesterId) : null;
      return {
        ...n,
        requester_name: profile?.name || undefined,
        requester_image_url: profile?.image_path
          ? supabase.storage.from('images').getPublicUrl(profile.image_path).data.publicUrl
          : null,
      };
    });

    setNotifications(enriched);
    setLoading(false);

    // Mark all as read
    const unreadIds = data.filter((n) => !n.read).map((n) => n.id);
    if (unreadIds.length > 0) {
      await supabase
        .from('notifications')
        .update({ read: true })
        .in('id', unreadIds);
    }
  };

  const handleAccept = async (notification: NotificationItem) => {
    if (!notification.data.participant_id || !notification.data.requester_id) return;
    setActing(notification.id);
    haptics.success();

    // Update participant status
    await supabase
      .from('date_idea_participants')
      .update({ status: 'accepted' })
      .eq('id', notification.data.participant_id);

    // Get current user's name for the notification
    const { data: myProfile } = await supabase
      .from('profiles')
      .select('name')
      .eq('id', user!.id)
      .single();

    const eventTitle = notification.data.event_title || 'an event';

    // Notify the requester (in-app + push)
    await createNotification(
      notification.data.requester_id,
      'request_accepted',
      'Request Accepted',
      `${myProfile?.name || 'The host'} accepted your request to join ${eventTitle}`,
      { event_id: notification.data.event_id || '' }
    );
    await sendPushToUser(
      notification.data.requester_id,
      'Request Accepted',
      `You've been accepted to ${eventTitle}!`,
      { event_id: notification.data.event_id || '' }
    );

    // Update local state
    setNotifications((prev) =>
      prev.map((n) =>
        n.id === notification.id ? { ...n, type: 'join_request_accepted' } : n
      )
    );
    setActing(null);
  };

  const handleDecline = async (notification: NotificationItem) => {
    if (!notification.data.participant_id || !notification.data.requester_id) return;
    setActing(notification.id);
    haptics.warning();

    // Update participant status
    await supabase
      .from('date_idea_participants')
      .update({ status: 'rejected' })
      .eq('id', notification.data.participant_id);

    const eventTitle = notification.data.event_title || 'an event';

    // Notify the requester
    await createNotification(
      notification.data.requester_id,
      'request_rejected',
      'Request Declined',
      `Your request to join ${eventTitle} was declined`,
      { event_id: notification.data.event_id || '' }
    );
    await sendPushToUser(
      notification.data.requester_id,
      'Request Declined',
      `Your request to join ${eventTitle} was declined`,
      { event_id: notification.data.event_id || '' }
    );

    setNotifications((prev) =>
      prev.map((n) =>
        n.id === notification.id ? { ...n, type: 'join_request_declined' } : n
      )
    );
    setActing(null);
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <ThemedText style={styles.headerTitle}>Notifications</ThemedText>
      </View>

      {loading ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={SarajevoColors.textPrimary} />
        </View>
      ) : notifications.length === 0 ? (
        <View style={styles.centered}>
          <IconSymbol size={40} name="bell" color={SarajevoColors.placeholder} />
          <ThemedText style={styles.emptyText}>No notifications yet</ThemedText>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {notifications.map((n) => (
            <TouchableOpacity
              key={n.id}
              style={[styles.notifRow, !n.read && styles.notifUnread]}
              activeOpacity={0.7}
              onPress={() => {
                if (n.data.event_id) {
                  router.push(`/event/${n.data.event_id}`);
                }
              }}
            >
              {/* Avatar */}
              {n.requester_image_url ? (
                <Image
                  source={{ uri: n.requester_image_url }}
                  style={styles.avatar}
                  contentFit="cover"
                />
              ) : (
                <View
                  style={[
                    styles.avatar,
                    {
                      backgroundColor: getHostColor(
                        n.requester_name || n.title
                      ),
                    },
                  ]}
                >
                  <ThemedText style={styles.avatarText}>
                    {(n.requester_name || n.title)[0]?.toUpperCase()}
                  </ThemedText>
                </View>
              )}

              <View style={styles.notifContent}>
                <ThemedText style={styles.notifBody} numberOfLines={2}>
                  {n.body || n.title}
                </ThemedText>
                <ThemedText style={styles.notifTime}>
                  {timeAgo(n.created_at)}
                </ThemedText>

                {/* Accept/Decline buttons for join requests */}
                {n.type === 'join_request' && (
                  <View style={styles.actionRow}>
                    <TouchableOpacity
                      style={styles.acceptBtn}
                      onPress={() => handleAccept(n)}
                      disabled={acting === n.id}
                      activeOpacity={0.8}
                    >
                      <ThemedText style={styles.acceptBtnText}>Accept</ThemedText>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.declineBtn}
                      onPress={() => handleDecline(n)}
                      disabled={acting === n.id}
                      activeOpacity={0.8}
                    >
                      <ThemedText style={styles.declineBtnText}>Decline</ThemedText>
                    </TouchableOpacity>
                  </View>
                )}

                {n.type === 'join_request_accepted' && (
                  <ThemedText style={styles.resolvedText}>Accepted</ThemedText>
                )}
                {n.type === 'join_request_declined' && (
                  <ThemedText style={[styles.resolvedText, { color: SarajevoColors.textSecondary }]}>
                    Declined
                  </ThemedText>
                )}
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: SarajevoColors.background,
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E8E8ED',
  },
  headerTitle: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 20,
    color: SarajevoColors.textPrimary,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  emptyText: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 15,
    color: SarajevoColors.textSecondary,
  },
  scrollContent: {
    paddingBottom: 40,
  },

  // Notification row
  notifRow: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 14,
    gap: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#F0F0F0',
  },
  notifUnread: {
    backgroundColor: '#F8F8FF',
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 16,
    color: '#fff',
  },
  notifContent: {
    flex: 1,
    gap: 4,
  },
  notifBody: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 15,
    color: SarajevoColors.textPrimary,
    lineHeight: 20,
  },
  notifTime: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 12,
    color: SarajevoColors.textSecondary,
  },

  // Action buttons
  actionRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 8,
  },
  acceptBtn: {
    backgroundColor: SarajevoColors.ctaBackground,
    borderRadius: 8,
    paddingHorizontal: 20,
    paddingVertical: 8,
  },
  acceptBtnText: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 14,
    color: SarajevoColors.ctaText,
  },
  declineBtn: {
    backgroundColor: SarajevoColors.border,
    borderRadius: 8,
    paddingHorizontal: 20,
    paddingVertical: 8,
  },
  declineBtnText: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 14,
    color: SarajevoColors.textSecondary,
  },
  resolvedText: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 13,
    color: SarajevoColors.success,
    marginTop: 4,
  },
});
