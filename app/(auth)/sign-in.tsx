import { useRef, useState } from 'react';
import {
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Link, router } from 'expo-router';
import { ThemedView } from '@/components/themed-view';
import { ThemedText } from '@/components/themed-text';
import { useAuth } from '@/hooks/use-auth';
import { SarajevoColors } from '@/constants/theme';
import { haptics } from '@/hooks/use-haptics';

export default function SignIn() {
  const { sendOtp, verifyOtp } = useAuth();
  const [email, setEmail] = useState('');
  const [code, setCode] = useState(['', '', '', '', '', '']);
  const [step, setStep] = useState<'email' | 'code'>('email');
  const [loading, setLoading] = useState(false);

  const codeInputs = useRef<(TextInput | null)[]>([]);

  const handleSendOtp = async () => {
    if (!email) {
      Alert.alert('Error', 'Please enter your email');
      return;
    }
    setLoading(true);
    const { error } = await sendOtp(email);
    setLoading(false);
    if (error) {
      Alert.alert('Error', error.message);
    } else {
      setStep('code');
      setTimeout(() => codeInputs.current[0]?.focus(), 100);
    }
  };

  const handleCodeChange = (text: string, index: number) => {
    const newCode = [...code];

    if (text.length > 1) {
      const digits = text.replace(/\D/g, '').slice(0, 6).split('');
      digits.forEach((d, i) => {
        if (i < 6) newCode[i] = d;
      });
      setCode(newCode);
      const lastFilledIndex = Math.min(digits.length - 1, 5);
      codeInputs.current[lastFilledIndex]?.focus();
      if (digits.length === 6) {
        handleVerifyOtp(newCode.join(''));
      }
      return;
    }

    newCode[index] = text;
    setCode(newCode);

    if (text && index < 5) {
      codeInputs.current[index + 1]?.focus();
    }

    if (text && index === 5) {
      const fullCode = newCode.join('');
      if (fullCode.length === 6) {
        handleVerifyOtp(fullCode);
      }
    }
  };

  const handleCodeKeyPress = (key: string, index: number) => {
    if (key === 'Backspace' && !code[index] && index > 0) {
      codeInputs.current[index - 1]?.focus();
      const newCode = [...code];
      newCode[index - 1] = '';
      setCode(newCode);
    }
  };

  const handleVerifyOtp = async (fullCode?: string) => {
    const codeStr = fullCode || code.join('');
    if (codeStr.length !== 6) {
      Alert.alert('Error', 'Please enter the full 6-digit code');
      return;
    }
    setLoading(true);
    const { error } = await verifyOtp(email, codeStr);
    setLoading(false);
    if (error) {
      Alert.alert('Error', error.message);
      setCode(['', '', '', '', '', '']);
      codeInputs.current[0]?.focus();
    } else {
      router.replace('/(tabs)');
    }
  };

  const handleResend = async () => {
    setLoading(true);
    const { error } = await sendOtp(email);
    setLoading(false);
    if (error) {
      Alert.alert('Error', error.message);
    } else {
      Alert.alert('Sent', 'A new code has been sent to your email');
      setCode(['', '', '', '', '', '']);
      codeInputs.current[0]?.focus();
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <ThemedView style={styles.spacer} />

        <ThemedView style={styles.content}>
          {step === 'email' ? (
            <>
              <ThemedView style={styles.hero}>
                <ThemedText style={styles.brand}>sarajevo</ThemedText>
                <ThemedText style={styles.headline}>{'Welcome\nback.'}</ThemedText>
                <ThemedText style={styles.subline}>
                  Enter your email and we'll send you a code to sign in.
                </ThemedText>
              </ThemedView>

              <ThemedView style={styles.fieldGroup}>
                <ThemedText style={styles.label}>Email</ThemedText>
                <TextInput
                  style={styles.input}
                  placeholder="you@example.com"
                  placeholderTextColor={SarajevoColors.placeholder}
                  value={email}
                  onChangeText={setEmail}
                  autoCapitalize="none"
                  keyboardType="email-address"
                  autoComplete="email"
                  onSubmitEditing={handleSendOtp}
                  returnKeyType="go"
                />
                <ThemedView style={styles.fieldLine} />
              </ThemedView>

              <ThemedView style={styles.actions}>
                <TouchableOpacity
                  style={[styles.ctaButton, loading && { opacity: 0.7 }]}
                  onPress={() => { haptics.medium(); handleSendOtp(); }}
                  disabled={loading}
                >
                  <ThemedText style={styles.ctaText}>
                    {loading ? 'Sending...' : 'Continue'}
                  </ThemedText>
                </TouchableOpacity>

                <ThemedView style={styles.bottomRow}>
                  <ThemedText style={styles.bottomText}>New here? </ThemedText>
                  <Link href="/(auth)/sign-up" asChild>
                    <TouchableOpacity>
                      <ThemedText style={styles.bottomLink}>Create account</ThemedText>
                    </TouchableOpacity>
                  </Link>
                </ThemedView>
              </ThemedView>
            </>
          ) : (
            <>
              <ThemedView style={styles.hero}>
                <ThemedText style={styles.brand}>sarajevo</ThemedText>
                <ThemedText style={styles.headline}>{'Check your\nemail.'}</ThemedText>
                <ThemedText style={styles.subline}>
                  We sent a 6-digit code to{' '}
                  <ThemedText style={styles.emailHighlight}>{email}</ThemedText>
                </ThemedText>
              </ThemedView>

              <ThemedView style={styles.codeContainer}>
                {code.map((digit, index) => (
                  <TextInput
                    key={index}
                    ref={(ref) => { codeInputs.current[index] = ref; }}
                    style={[
                      styles.codeInput,
                      digit ? styles.codeInputFilled : null,
                    ]}
                    value={digit}
                    onChangeText={(text) => handleCodeChange(text, index)}
                    onKeyPress={({ nativeEvent }) => handleCodeKeyPress(nativeEvent.key, index)}
                    keyboardType="number-pad"
                    maxLength={index === 0 ? 6 : 1}
                    selectTextOnFocus
                  />
                ))}
              </ThemedView>

              <ThemedView style={styles.actions}>
                <TouchableOpacity
                  style={[styles.ctaButton, loading && { opacity: 0.7 }]}
                  onPress={() => { haptics.medium(); handleVerifyOtp(); }}
                  disabled={loading}
                >
                  <ThemedText style={styles.ctaText}>
                    {loading ? 'Verifying...' : 'Verify'}
                  </ThemedText>
                </TouchableOpacity>

                <ThemedView style={styles.resendRow}>
                  <TouchableOpacity onPress={handleResend} disabled={loading}>
                    <ThemedText style={styles.resendText}>
                      Didn't get a code? <ThemedText style={styles.resendLink}>Resend</ThemedText>
                    </ThemedText>
                  </TouchableOpacity>
                </ThemedView>

                <TouchableOpacity onPress={() => { setStep('email'); setCode(['', '', '', '', '', '']); }}>
                  <ThemedText style={styles.changeEmailText}>Use a different email</ThemedText>
                </TouchableOpacity>
              </ThemedView>
            </>
          )}
        </ThemedView>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: SarajevoColors.background,
  },
  scrollContent: {
    flexGrow: 1,
  },
  spacer: {
    height: 120,
  },
  content: {
    flex: 1,
    paddingHorizontal: 32,
    paddingBottom: 40,
    gap: 40,
  },
  hero: {
    gap: 12,
  },
  brand: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 13,
    letterSpacing: 3,
    color: SarajevoColors.textSecondary,
  },
  headline: {
    fontFamily: 'PlayfairDisplay_400Regular',
    fontSize: 48,
    letterSpacing: -1,
    lineHeight: 48 * 1.05,
    color: SarajevoColors.textPrimary,
  },
  subline: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 15,
    lineHeight: 22,
    color: SarajevoColors.textSecondary,
  },
  emailHighlight: {
    fontFamily: 'DMSans_600SemiBold',
    color: SarajevoColors.textPrimary,
  },
  fieldGroup: {
    gap: 8,
  },
  label: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 13,
    color: SarajevoColors.textSecondary,
  },
  input: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 16,
    color: SarajevoColors.textPrimary,
    padding: 0,
  },
  fieldLine: {
    height: 1,
    backgroundColor: SarajevoColors.border,
  },
  codeContainer: {
    flexDirection: 'row',
    gap: 10,
    justifyContent: 'center',
  },
  codeInput: {
    width: 48,
    height: 56,
    borderRadius: 12,
    backgroundColor: '#F0EEEB',
    textAlign: 'center',
    fontSize: 22,
    fontFamily: 'DMSans_600SemiBold',
    color: SarajevoColors.textPrimary,
  },
  codeInputFilled: {
    backgroundColor: '#E8E5E1',
  },
  actions: {
    gap: 20,
  },
  ctaButton: {
    backgroundColor: SarajevoColors.ctaBackground,
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaText: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 15,
    color: SarajevoColors.ctaText,
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  bottomText: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 13,
    color: SarajevoColors.textSecondary,
  },
  bottomLink: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 13,
    color: SarajevoColors.textPrimary,
  },
  resendRow: {
    alignItems: 'center',
  },
  resendText: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 13,
    color: SarajevoColors.textSecondary,
  },
  resendLink: {
    fontFamily: 'DMSans_600SemiBold',
    color: SarajevoColors.textPrimary,
  },
  changeEmailText: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 13,
    color: SarajevoColors.textSecondary,
    textAlign: 'center',
  },
});
