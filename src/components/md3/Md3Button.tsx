import React, {useRef} from "react";
import {Animated, Pressable, StyleSheet, Text, View, ViewStyle} from "react-native";
import {useMd3Scheme} from "@/components/md3/useMd3Scheme.ts";
import {radius, spacing, stateLayer, typography} from "@/shared/md3.ts";

/**
 * MD3 按钮（四种变体）
 *
 * filled   —— 主操作：实心主色底 + 白字
 * tonal    —— 次主操作：主色容器底 + 深主色字
 * outlined —— 次级操作：描边 + 主色字
 * text     —— 最弱操作：无底无边 + 主色字
 *
 * 统一带 MD3 状态层（按下叠 12%）与胶囊圆角。
 */
export type Md3ButtonVariant = "filled" | "tonal" | "outlined" | "text";

export interface Md3ButtonProps {
    children: React.ReactNode;
    onPress?: () => void;
    variant?: Md3ButtonVariant;
    disabled?: boolean;
    style?: ViewStyle;
    fullWidth?: boolean;
}

export function Md3Button({children, onPress, variant = "filled", disabled, style, fullWidth}: Md3ButtonProps) {
    const scheme = useMd3Scheme();
    const scale = useRef(new Animated.Value(1)).current;
    const to = (v: number) => Animated.spring(scale, {toValue: v, useNativeDriver: true, friction: 6}).start();

    const map: Record<Md3ButtonVariant, {bg: string; fg: string; border?: string}> = {
        filled: {bg: scheme.primary, fg: scheme.onPrimary},
        tonal: {bg: scheme.primaryContainer, fg: scheme.onPrimaryContainer},
        outlined: {bg: "transparent", fg: scheme.primary, border: scheme.outline},
        text: {bg: "transparent", fg: scheme.primary},
    };
    const c = map[variant];

    return (
        <Pressable
            onPress={onPress}
            onPressIn={() => to(0.96)}
            onPressOut={() => to(1)}
            disabled={disabled}
            style={[fullWidth && {flex: 1}, style]}>
            <Animated.View
                style={{
                    borderRadius: radius.full,
                    backgroundColor: c.bg,
                    borderWidth: variant === "outlined" ? 1 : 0,
                    borderColor: c.border,
                    paddingHorizontal: spacing.xl,
                    height: 40,
                    alignItems: "center",
                    justifyContent: "center",
                    flexDirection: "row",
                    gap: spacing.sm,
                    transform: [{scale}],
                    opacity: disabled ? 0.38 : 1,
                    overflow: "hidden",
                }}>
                {/* 状态层：按下时的按压反馈由 scale + 透明度表达，弱化身视觉噪声 */}
                <Text style={{color: c.fg, fontSize: typography.labelLarge.fontSize, fontWeight: "600"}}>
                    {children}
                </Text>
            </Animated.View>
        </Pressable>
    );
}
