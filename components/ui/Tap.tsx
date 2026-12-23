import React from 'react';
import { Pressable, PressableProps, StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { C, M, R, S } from '@/constants/design';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

type TapProps = Omit<PressableProps, 'style'> & {
  style?: StyleProp<ViewStyle>;
  haptic?: boolean;
  /** How far the control sinks on press. */
  depth?: number;
};

/** Every pressable in the app: sinks under the finger with a spring, optional light haptic. */
export function Tap({ style, haptic = false, depth = 0.97, onPressIn, onPressOut, disabled, ...rest }: TapProps) {
  const scale = useSharedValue(1);
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <AnimatedPressable
      accessibilityRole="button"
      disabled={disabled}
      onPressIn={(e) => {
        scale.set(withSpring(depth, M.press));
        if (haptic && process.env.EXPO_OS === 'ios') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        scale.set(withSpring(1, M.press));
        onPressOut?.(e);
      }}
      style={[style, animated, disabled && { opacity: 0.45 }]}
      {...rest}
    />
  );
}

type ButtonProps = Omit<TapProps, 'children'> & {
  label: string;
  icon?: keyof typeof Ionicons.glyphMap;
  variant?: 'primary' | 'secondary' | 'ink';
};

/** The app's one button recipe: 52px, 10px radius. Primary is green; secondary is clear on a rim. */
export function Button({ label, icon, variant = 'primary', style, ...rest }: ButtonProps) {
  const fg = variant === 'secondary' ? C.ink : variant === 'ink' ? C.onInk : C.onAccent;
  return (
    <Tap haptic style={[styles.btn, styles[variant], style]} accessibilityLabel={label} {...rest}>
      {icon && <Ionicons name={icon} size={18} color={fg} />}
      <Text style={[styles.btnText, { color: fg }]} numberOfLines={1}>
        {label}
      </Text>
    </Tap>
  );
}

/** Square icon control with a 44pt hit target; the label is for VoiceOver. */
export function IconButton({
  icon,
  label,
  active,
  style,
  ...rest
}: Omit<TapProps, 'children'> & { icon: keyof typeof Ionicons.glyphMap; label: string; active?: boolean }) {
  return (
    <Tap
      haptic
      accessibilityLabel={label}
      accessibilityState={{ selected: !!active }}
      hitSlop={6}
      style={[styles.icon, active && styles.iconActive, style]}
      {...rest}
    >
      <View>
        <Ionicons name={icon} size={20} color={active ? C.accentDeep : C.ink} />
      </View>
    </Tap>
  );
}

const styles = StyleSheet.create({
  btn: {
    height: 52,
    borderRadius: R.control,
    paddingHorizontal: S.xl,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: S.sm,
  },
  primary: { backgroundColor: C.accent, borderBottomWidth: 3, borderBottomColor: C.accentDeep },
  secondary: {
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.ruleStrong,
    borderBottomWidth: 3,
  },
  ink: { backgroundColor: C.ink },
  btnText: { fontSize: 16, fontWeight: '600' },
  icon: {
    width: 52,
    height: 52,
    borderRadius: R.control,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.ruleStrong,
    borderBottomWidth: 3,
  },
  iconActive: { backgroundColor: C.mint, borderColor: C.mintStrong },
});
