import React, {useState} from "react";
import {Text, useTheme} from "@rneui/themed";
import {StyleSheet, TouchableOpacity, View, ViewProps} from "react-native";
import {buildScheme, radius, spacing, typography} from "@/shared/md3.ts";

interface Props {
    options: Option[];
    label: string;
    /** 传入时由调用方控制选中项；-1 表示无选中项。 */
    selectedIndex?: number;
    onSelect?: (index: number) => void;
}

interface Option {
    label: string;
    key: string;
    checked: boolean;
}

/**
 * 单选组（横向胶囊）
 *
 * 作用：把一组互斥选项渲染成等宽胶囊，跟随 MD3 的容器色与描边色。
 *
 * 修改注意：
 *   1. 未选中用 surfaceContainerLow + outlineVariant 描边，选中用 primaryContainer；
 *   2. 圆角走 radius.md，不要写死数字。
 */
export function UnOption(props: Props & ViewProps) {
    const {options, label, onSelect, selectedIndex, ...viewProps} = props;
    const {theme} = useTheme();
    const scheme = buildScheme(theme.colors.primary, theme.mode === "dark" ? "dark" : "light");
    const [selectIdx, setSelectIdx] = useState<number>(-1);

    const styles = StyleSheet.create({
        item: {marginBottom: spacing.lg},
        itemTitle: {
            fontSize: typography.bodyMedium.fontSize,
            lineHeight: typography.bodyMedium.lineHeight,
            color: scheme.onSurface,
            marginBottom: spacing.md,
        },
        radioRow: {
            flexDirection: "row",
            justifyContent: "space-between",
            gap: spacing.xs + 2,
        },
        radioWrap: {
            flex: 1,
            alignItems: "center",
            justifyContent: "center",
            paddingVertical: spacing.sm + 2,
            borderRadius: radius.md,
            borderWidth: 1,
            borderColor: scheme.outlineVariant,
            backgroundColor: scheme.surfaceContainerLow,
        },
        radioDot: {
            width: 8,
            height: 8,
            borderRadius: radius.xs,
            backgroundColor: scheme.outline,
            marginBottom: spacing.xs + 2,
        },
        radioText: {
            fontSize: typography.labelMedium.fontSize,
            color: scheme.onSurfaceVariant,
            textAlign: "center",
        },
    });

    const isActive = (opt: Option, optIdx: number) =>
        selectedIndex !== undefined
            ? selectedIndex === optIdx
            : (opt.checked && selectIdx === -1) || selectIdx === optIdx;

    return (
        <View style={styles.item} {...viewProps}>
            <Text style={styles.itemTitle}>{label}</Text>
            <View style={styles.radioRow}>
                {options.map((opt, optIdx) => {
                    const active = isActive(opt, optIdx);
                    return (
                        <TouchableOpacity
                            key={opt.key}
                            activeOpacity={0.7}
                            style={[
                                styles.radioWrap,
                                active && {
                                    borderColor: scheme.primary,
                                    backgroundColor: scheme.primaryContainer,
                                },
                            ]}
                            onPress={() => {
                                onSelect?.(optIdx);
                                if (selectedIndex === undefined) setSelectIdx(optIdx);
                            }}>
                            <View style={[styles.radioDot, active && {backgroundColor: scheme.primary}]} />
                            <Text
                                style={[
                                    styles.radioText,
                                    active && {color: scheme.onPrimaryContainer, fontWeight: "600"},
                                ]}>
                                {opt.label}
                            </Text>
                        </TouchableOpacity>
                    );
                })}
            </View>
        </View>
    );
}
