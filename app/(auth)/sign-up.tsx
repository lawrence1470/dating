import { useRef, useState } from 'react';
import {
  TouchableOpacity,
  StyleSheet,
  Animated,
  Dimensions,
  Pressable,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Link, router } from 'expo-router';
import { ThemedView } from '@/components/themed-view';
import { ThemedText } from '@/components/themed-text';
import { SarajevoColors } from '@/constants/theme';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');
const SHEET_HEIGHT = 340;

export default function SignUp() {
  const [sheetVisible, setSheetVisible] = useState(false);
  const sheetAnim = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
  const backdropAnim = useRef(new Animated.Value(0)).current;

  const openSheet = () => {
    setSheetVisible(true);
    Animated.parallel([
      Animated.spring(sheetAnim, {
        toValue: SCREEN_HEIGHT - SHEET_HEIGHT,
        useNativeDriver: true,
        damping: 25,
        stiffness: 200,
      }),
      Animated.timing(backdropAnim, {
        toValue: 1,
        duration: 250,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const closeSheet = () => {
    Animated.parallel([
      Animated.spring(sheetAnim, {
        toValue: SCREEN_HEIGHT,
        useNativeDriver: true,
        damping: 25,
        stiffness: 200,
      }),
      Animated.timing(backdropAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setSheetVisible(false);
    });
  };

  return (
    <ThemedView style={styles.container}>
      {/* Hero area with gradient */}
      <ThemedView style={styles.heroArea}>
        <LinearGradient
          colors={['#F5E6F0', '#E8DFF5', '#FAEBD7', '#FAF8F5']}
          start={{ x: 0.2, y: 0 }}
          end={{ x: 0.8, y: 1 }}
          style={styles.gradient}
        />

      </ThemedView>

      {/* Bottom content */}
      <ThemedView style={styles.bottomContent}>
        <ThemedText style={styles.brand}>sarajevo</ThemedText>
        <ThemedView style={styles.headlineRow}>
          <ThemedText style={styles.headline}>Real People,{'\n'}</ThemedText>
          <ThemedText style={[styles.headline, styles.headlineAccent]}>Real Dates.</ThemedText>
        </ThemedView>

        <TouchableOpacity style={styles.ctaButton} onPress={() => openSheet()}>
          <ThemedText style={styles.ctaText}>Get Started</ThemedText>
        </TouchableOpacity>

        <ThemedView style={styles.signInRow}>
          <ThemedText style={styles.signInText}>Already have an account? </ThemedText>
          <Link href="/(auth)/sign-in" asChild>
            <TouchableOpacity>
              <ThemedText style={styles.signInLink}>Sign in</ThemedText>
            </TouchableOpacity>
          </Link>
        </ThemedView>
      </ThemedView>

      {/* Bottom sheet overlay */}
      {sheetVisible && (
        <>
          <Animated.View
            style={[styles.backdrop, { opacity: backdropAnim.interpolate({ inputRange: [0, 1], outputRange: [0, 0.3] }) }]}
          >
            <Pressable style={StyleSheet.absoluteFill} onPress={closeSheet} />
          </Animated.View>

          <Animated.View
            style={[
              styles.sheet,
              { transform: [{ translateY: sheetAnim }] },
            ]}
          >
            {/* Sheet header */}
            <ThemedView style={styles.sheetHeader}>
              <ThemedText style={styles.sheetIcon}>✦</ThemedText>
              <TouchableOpacity onPress={closeSheet} style={styles.closeButton}>
                <Ionicons name="close" size={20} color={SarajevoColors.textSecondary} />
              </TouchableOpacity>
            </ThemedView>

            <ThemedView style={styles.sheetBody}>
              <ThemedText style={styles.sheetTitle}>Get Started</ThemedText>
              <ThemedText style={styles.sheetDesc}>
                Create your profile, find people nearby, and start something real.
              </ThemedText>

              <ThemedView style={styles.sheetActions}>
                <TouchableOpacity
                  style={styles.sheetCta}
                  onPress={() => {
                    closeSheet();
                    router.push('/(auth)/email-sign-up');
                  }}
                >
                  <ThemedText style={styles.sheetCtaText}>Continue with Email</ThemedText>
                </TouchableOpacity>

                <ThemedView style={styles.socialRow}>
                  <TouchableOpacity style={styles.socialButton}>
                    <Ionicons name="logo-apple" size={20} color={SarajevoColors.textPrimary} />
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.socialButton}>
                    <ThemedText style={styles.googleG}>G</ThemedText>
                  </TouchableOpacity>
                </ThemedView>
              </ThemedView>
            </ThemedView>
          </Animated.View>
        </>
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: SarajevoColors.background,
  },
  heroArea: {
    flex: 1,
    overflow: 'hidden',
  },
  gradient: {
    ...StyleSheet.absoluteFillObject,
  },
  bottomContent: {
    paddingHorizontal: 32,
    paddingBottom: 48,
    paddingTop: 24,
    alignItems: 'center',
    gap: 20,
  },
  brand: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 13,
    letterSpacing: 3,
    color: SarajevoColors.textSecondary,
  },
  headlineRow: {
    alignItems: 'center',
  },
  headline: {
    fontFamily: 'PlayfairDisplay_400Regular',
    fontSize: 36,
    letterSpacing: -0.5,
    lineHeight: 40,
    color: SarajevoColors.textPrimary,
    textAlign: 'center',
  },
  headlineAccent: {
    color: '#C17E5A',
  },
  ctaButton: {
    backgroundColor: SarajevoColors.ctaBackground,
    borderRadius: 14,
    paddingVertical: 18,
    width: '100%',
    alignItems: 'center',
    marginTop: 4,
  },
  ctaText: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 16,
    color: SarajevoColors.ctaText,
  },
  signInRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  signInText: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 13,
    color: SarajevoColors.textSecondary,
  },
  signInLink: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 13,
    color: SarajevoColors.textPrimary,
  },

  // Backdrop
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#000',
  },

  // Bottom sheet
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: SHEET_HEIGHT + 40,
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 28,
    paddingTop: 20,
    paddingBottom: 40,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 8,
  },
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sheetIcon: {
    fontSize: 22,
    color: SarajevoColors.textPrimary,
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F3F3F3',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetBody: {
    gap: 14,
  },
  sheetTitle: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 22,
    color: SarajevoColors.textPrimary,
  },
  sheetDesc: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 14,
    lineHeight: 20,
    color: SarajevoColors.textSecondary,
  },
  sheetActions: {
    gap: 14,
    marginTop: 6,
  },
  sheetCta: {
    backgroundColor: SarajevoColors.ctaBackground,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  sheetCtaText: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 15,
    color: SarajevoColors.ctaText,
  },
  socialRow: {
    flexDirection: 'row',
    gap: 12,
  },
  socialButton: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: SarajevoColors.border,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  googleG: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 18,
    color: SarajevoColors.textPrimary,
  },
});
