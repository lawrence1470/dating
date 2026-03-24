import { supabase } from '@/lib/supabase';

export async function sendPushToUser(
  userId: string,
  title: string,
  body: string,
  data?: Record<string, string>
) {
  // Get user's push tokens
  const { data: tokens } = await supabase
    .from('push_tokens')
    .select('token')
    .eq('user_id', userId);

  if (!tokens || tokens.length === 0) return;

  const messages = tokens.map((t) => ({
    to: t.token,
    sound: 'default' as const,
    title,
    body,
    data: data || {},
  }));

  try {
    await fetch('https://exp.host/--/api/v2/push/send', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(messages),
    });
  } catch {
    // Silent fail — push is best-effort
  }
}

export async function createNotification(
  userId: string,
  type: string,
  title: string,
  body: string,
  data: Record<string, string> = {}
) {
  await supabase.from('notifications').insert({
    user_id: userId,
    type,
    title,
    body,
    data,
  });
}
