import React from "react";
import {Pressable, StyleSheet, Text, View} from "react-native";
import {useMd3Scheme} from "@/components/md3/useMd3Scheme.ts";
import {radius, spacing, typography} from "@/shared/md3.ts";

/**
 * MD3 Chip（四种变体）
 *
 * assist     —— 辅助操作，带描边
 * filter     —— 筛选，选中时用 secondaryContainer 底 + 勾
 * input      —— 输入型（如已选标签），用 surfaceContainerHigh
 * suggestion —— 建议，无描边
 */
export type Md3ChipVariant = "assist" | "filter" | "input" | "suggestion";

export interface Md3ChipProps {
    label: string;
    variant?: Md3ChipVariant;
    selected?: boolean;
    onPress?: () => void;
    leading?: React.ReactNode;
}

export function Md3Chip({label, variant = "assist", selected, onPress, leading}: Md3ChipProps) {
    const scheme = useMd3Scheme();
    const cfg = (() => {
        switch (variant) {
            case "filter":
                return {
                    bg: selected ? scheme.secondaryContainer : "transparent",
                    fg: selected ? scheme.onSecondaryContainer : scheme.onSurfaceVariant,
                    border: selected ? "transparent" : scheme.outline,
                };
            case "input":
                return {bg: scheme.surfaceContainerHigh, fg: scheme.onSurfaceVariant, border: "transparent"};
            case "suggestion":
                return {bg: scheme.surfaceContainerLow, fg: scheme.onSurfaceVariant, border: "transparent"};
            default:
                return {bg: "transparent", fg: scheme.onSurfaceVariant, border: scheme.outline};
        }
    })();

    return (
        <Pressable onPress={onPress}>
            <View
                style={[
                    styles.chip,
                    {
                        backgroundColor: cfg.bg,
                        borderColor: cfg.border,
                        borderWidth: cfg.border === "transparent" ? 0 : 1,
                    },
                ]}>
                {leading}
                <Text style={{color: cfg.fg, fontSize: typography.labelMedium.fontSize, fontWeight: "600"}}>
                    {label}
                </Text>
            </View>
        </Pressable>
    );
}

const styles = StyleSheet.create({
    chip: {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        height: 32,
        paddingHorizontal: spacing.md,
        borderRadius: radius.sm,
    },
});
