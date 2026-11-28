import React from "react";
import {StyleSheet, View, ViewProps} from "react-native";
import {useMd3Scheme} from "@/components/md3/useMd3Scheme.ts";
import {elevation, radius, spacing} from "@/shared/md3.ts";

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

export function Md3Card({variant = "elevated", children, style, ...rest}: Md3CardProps) {
    const scheme = useMd3Scheme();
    const base = StyleSheet.create({
        card: {
            borderRadius: radius.lg,
            padding: spacing.lg,
            backgroundColor:
                variant === "filled"
                    ? scheme.surfaceContainerHighest
                    : variant === "outlined"
                      ? scheme.surface
                      : scheme.surfaceContainerLow,
            borderWidth: variant === "outlined" ? 1 : 0,
            borderColor: scheme.outlineVariant,
            elevation: variant === "elevated" ? elevation.card : 0,
            shadowColor: scheme.shadow,
            shadowOpacity: variant === "elevated" ? 0.16 : 0,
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
