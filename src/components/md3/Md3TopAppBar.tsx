import React from "react";
import {Animated, StyleSheet, Text, View} from "react-native";
import {useMd3Scheme} from "@/components/md3/useMd3Scheme.ts";
import {typography} from "@/shared/md3.ts";

/**
 * MD3 顶栏（Large / Medium / Small 三变体，大标题随滚动收缩）
 *
 * 作用：Small 是普通 64 高顶栏；Large/Medium 一开始显示大标题，
 *      页面向上滚动时标题缩小、栏高收缩到 64，做出 MD3 的「大标题折叠」效果。
 *
 * 参数：
 *   title    —— 标题文字
 *   variant  —— "large" | "medium" | "small"，默认 large
 *   scrollY  —— 当前滚动偏移（Animated.Value），用于驱动收缩插值
 *   actions  —— 右侧操作区（按钮等）
 *   expandedHeight —— 可选，覆盖展开态高度
 *
 * 修改注意：
 *   1. scrollY 必须是页面 ScrollView 的同一个 Animated.Value；
 *   2. 本组件是页面内组件，不要和 Stack header 同时用（会重复）。
 */
export interface Md3TopAppBarProps {
    title: string;
    variant?: "large" | "medium" | "small";
    scrollY?: Animated.Value;
    actions?: React.ReactNode;
    expandedHeight?: number;
}

const COLLAPSED = 64;

export function Md3TopAppBar({title, variant = "large", scrollY, actions, expandedHeight}: Md3TopAppBarProps) {
    const scheme = useMd3Scheme();
    const expanded = expandedHeight ?? (variant === "large" ? 148 : variant === "medium" ? 112 : COLLAPSED);

    // 滚动 0 → (expanded-COLLAPSED) 时，栏高从展开收敛到折叠
    const range = Math.max(1, expanded - COLLAPSED);
    const height = scrollY
        ? scrollY.interpolate({inputRange: [0, range], outputRange: [expanded, COLLAPSED], extrapolate: "clamp"})
        : expanded;
    const bigSize = variant === "large" ? typography.headlineLarge.fontSize : typography.headlineMedium.fontSize;
    const titleSize = scrollY
        ? scrollY.interpolate({inputRange: [0, range], outputRange: [bigSize, typography.titleLarge.fontSize], extrapolate: "clamp"})
        : bigSize;
    const bigLine = variant === "large" ? typography.headlineLarge.lineHeight : typography.headlineMedium.lineHeight;
    const titleLine = scrollY
        ? scrollY.interpolate({inputRange: [0, range], outputRange: [bigLine, typography.titleLarge.lineHeight], extrapolate: "clamp"})
        : bigLine;

    return (
        <Animated.View
            style={[
                styles.wrap,
                {height, backgroundColor: scheme.surface, borderBottomColor: scheme.outlineVariant},
            ]}>
            <View style={styles.topRow}>
                <Text style={[styles.smallTitle, {color: scheme.onSurface}]} numberOfLines={1}>
                    {title}
                </Text>
                <View style={styles.actions}>{actions}</View>
            </View>
            {variant !== "small" && (
                <Animated.Text
                    numberOfLines={1}
                    style={[
                        styles.bigTitle,
                        {fontSize: titleSize, lineHeight: titleLine, color: scheme.onSurface},
                    ]}>
                    {title}
                </Animated.Text>
            )}
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    wrap: {
        paddingHorizontal: 16,
        paddingBottom: 10,
        borderBottomWidth: StyleSheet.hairlineWidth,
        justifyContent: "flex-end",
        overflow: "hidden",
    },
    topRow: {flexDirection: "row", alignItems: "center", justifyContent: "space-between", height: 48},
    smallTitle: {fontSize: typography.titleLarge.fontSize, fontWeight: "600", opacity: 0},
    actions: {flexDirection: "row", alignItems: "center", gap: 8},
    bigTitle: {fontWeight: "700", letterSpacing: -0.4, marginTop: 2},
});
