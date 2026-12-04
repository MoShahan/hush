import { Image, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

type BrandLogoProps = {
  size?: number;
  style?: StyleProp<ViewStyle>;
};

/** Hush mark - headphones forming an H with quiet sound arcs. */
export function BrandLogo({ size = 28, style }: BrandLogoProps) {
  return (
    <View style={[styles.wrap, { width: size, height: size }, style]} accessibilityElementsHidden>
      <Image
        source={require('../../assets/images/icon.png')}
        style={{ width: size, height: size, borderRadius: size * 0.22 }}
        accessibilityIgnoresInvertColors
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    overflow: 'hidden',
  },
});
