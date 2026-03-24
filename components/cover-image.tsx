import { View, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { haptics } from '@/hooks/use-haptics';

const COVER_HEIGHT = Dimensions.get('window').height * 0.38;

type CoverImageProps = {
  imageUrl: string;
  onBackPress?: () => void;
  onSearchPress?: () => void;
  onMorePress?: () => void;
};

export function CoverImage({
  imageUrl,
  onBackPress,
  onSearchPress,
  onMorePress,
}: CoverImageProps) {
  return (
    <View style={styles.container}>
      <Image
        source={{ uri: imageUrl }}
        style={StyleSheet.absoluteFillObject}
        contentFit="cover"
        transition={300}
      />
      <LinearGradient
        colors={['transparent', 'rgba(0,0,0,0.55)']}
        locations={[0.3, 1]}
        style={StyleSheet.absoluteFillObject}
      />
      <View style={styles.header}>
        {onBackPress ? (
          <TouchableOpacity
            style={styles.iconButton}
            onPress={() => { haptics.light(); onBackPress?.(); }}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          >
            <IconSymbol size={22} name="chevron.left" color="#FFFFFF" />
          </TouchableOpacity>
        ) : (
          <View style={styles.iconButton} />
        )}
        <View style={styles.headerRight}>
          {onSearchPress && (
            <TouchableOpacity
              style={styles.iconButton}
              onPress={() => { haptics.light(); onSearchPress?.(); }}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            >
              <IconSymbol size={20} name="magnifyingglass" color="#FFFFFF" />
            </TouchableOpacity>
          )}
          {onMorePress && (
            <TouchableOpacity
              style={styles.iconButton}
              onPress={() => { haptics.light(); onMorePress?.(); }}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            >
              <IconSymbol size={22} name="ellipsis" color="#FFFFFF" />
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: COVER_HEIGHT,
    width: '100%',
    overflow: 'hidden',
  },
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 56,
    paddingHorizontal: 16,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
