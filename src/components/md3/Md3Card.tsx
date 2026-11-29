import React from "react";
import {StyleSheet, View, ViewProps} from "react-native";
import {useMd3Scheme} from "@/components/md3/useMd3Scheme.ts";
import {elevation, radius, spacing} from "@/shared/md3.ts";
import {useUserConfig} from "@/hooks/useUserConfig.ts";

/**
 * MD3 卡片（三种变体）
 *
 * filled   —— 无阴影、用 surfaceContainerHighest 底色（最素，适合密集列表）
 * elevated —— surfaceContainerLow 底 + 1 级阴影（默认，最常用）
 * outlined —— 无阴影、surface 底 + outline 描边（适合强调边界）
 */
export type Md3CardVariant = "filled" | "elevated" | "outlined";

export interface Md3CardProps extends ViewProps {
    variant?: Md3CardVariant;
}

export function Md3Card({variant, children, style, ...rest}: Md3CardProps) {
    const scheme = useMd3Scheme();
    /*
     * 卡片风格与圆角档位都可以在「设置 → 主题 → 主题与外观」里调：
     *   variant 未显式传时，取用户设置（默认 elevated）
     *   borderRadius 按用户选的圆角档位等比缩放（并限制在下限，避免被压成直角）
     */
    const store = useUserConfig().store;
    const userCardStyle = store(s => s.theme.cardStyle) ?? "elevated";
    const radiusScale = store(s => s.theme.radiusScale) ?? 1;
    const v: Md3CardVariant = variant ?? userCardStyle;
    const base = StyleSheet.create({
        card: {
            borderRadius: Math.max(2, Math.round(radius.lg * radiusScale)),
            padding: spacing.lg,
            backgroundColor:
                v === "filled"
                    ? scheme.surfaceContainerHighest
                    : v === "outlined"
                      ? scheme.surface
                      : scheme.surfaceContainerLow,
            borderWidth: v === "outlined" ? 1 : 0,
            borderColor: scheme.outlineVariant,
            elevation: v === "elevated" ? elevation.card : 0,
            shadowColor: scheme.shadow,
            shadowOpacity: v === "elevated" ? 0.16 : 0,
            shadowRadius: 6,
            shadowOffset: {width: 0, height: 2},
        },
    });
    return (
        <View {...rest} style={[base.card, style]}>
            {children}
        </View>
    );
}
