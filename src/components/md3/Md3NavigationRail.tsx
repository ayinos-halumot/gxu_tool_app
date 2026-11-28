import React from "react";
import {Pressable, StyleSheet, Text, View} from "react-native";
import {useMd3Scheme} from "@/components/md3/useMd3Scheme.ts";
import {radius, spacing, typography} from "@/shared/md3.ts";

/**
 * MD3 侧边导航栏（NavigationRail）
 *
 * 作用：平板 / 横屏 / 折叠屏等宽屏下，把底部导航移到左侧竖排，
 *      避免宽屏上底部导航按钮拉得过宽。
 *
 * 用法：宽屏（宽度 ≥ 600dp）时用它替换 FloatingTabBar，内容区并排右侧。
 */
export interface Md3NavigationRailProps {
    items: {key: string; label: string; icon: (active: boolean) => React.ReactNode}[];
    activeKey: string;
    onSelect: (key: string) => void;
}

export function Md3NavigationRail({items, activeKey, onSelect}: Md3NavigationRailProps) {
    const scheme = useMd3Scheme();
    return (
        <View style={[styles.rail, {backgroundColor: scheme.surface, borderRightColor: scheme.outlineVariant}]}>
            {items.map(it => {
                const active = it.key === activeKey;
                return (
                    <Pressable key={it.key} onPress={() => onSelect(it.key)} style={styles.item}>
                        <View
                            style={[
                                styles.indicator,
                                {backgroundColor: active ? scheme.secondaryContainer : "transparent"},
                            ]}>
                            {it.icon(active)}
                        </View>
                        <Text
                            numberOfLines={1}
                            style={{
                                fontSize: typography.labelMedium.fontSize,
                                fontWeight: "600",
                                color: active ? scheme.onSurface : scheme.onSurfaceVariant,
                                marginTop: 4,
                            }}>
                            {it.label}
                        </Text>
                    </Pressable>
                );
            })}
        </View>
    );
}

const styles = StyleSheet.create({
    rail: {
        width: 88,
        paddingTop: spacing.xl,
        paddingBottom: spacing.lg,
        borderRightWidth: StyleSheet.hairlineWidth,
        alignItems: "center",
        gap: spacing.sm,
    },
    item: {alignItems: "center", width: "100%", paddingVertical: spacing.sm},
    indicator: {
        width: 56,
        height: 32,
        borderRadius: radius.lg,
        alignItems: "center",
        justifyContent: "center",
    },
});
