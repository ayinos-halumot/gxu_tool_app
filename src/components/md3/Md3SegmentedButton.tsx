import React from "react";
import {Pressable, StyleSheet, Text, View} from "react-native";
import {useMd3Scheme} from "@/components/md3/useMd3Scheme.ts";
import {radius, typography} from "@/shared/md3.ts";

/**
 * MD3 分段按钮（Segmented Button）
 *
 * 作用：2~5 个互斥选项横排，选中项用 secondaryContainer 底 + 勾。
 * 适合替代「秋季/春季」这类只有两三个选项的切换。
 */
export interface Md3SegmentedButtonProps {
    options: {label: string; value: string}[];
    value: string;
    onChange: (v: string) => void;
}

export function Md3SegmentedButton({options, value, onChange}: Md3SegmentedButtonProps) {
    const scheme = useMd3Scheme();
    return (
        <View style={[styles.wrap, {borderColor: scheme.outline}]}>
            {options.map((o, i) => {
                const active = o.value === value;
                return (
                    <Pressable
                        key={o.value}
                        onPress={() => onChange(o.value)}
                        style={[
                            styles.seg,
                            i > 0 && {borderLeftWidth: 1, borderLeftColor: scheme.outline},
                            active && {backgroundColor: scheme.secondaryContainer},
                        ]}>
                        {active && <Text style={{color: scheme.onSecondaryContainer, fontSize: 12, marginRight: 4}}>✓</Text>}
                        <Text
                            style={{
                                color: active ? scheme.onSecondaryContainer : scheme.onSurface,
                                fontSize: typography.labelLarge.fontSize,
                                fontWeight: "600",
                            }}>
                            {o.label}
                        </Text>
                    </Pressable>
                );
            })}
        </View>
    );
}

const styles = StyleSheet.create({
    wrap: {flexDirection: "row", borderWidth: 1, borderRadius: radius.full, overflow: "hidden", height: 40},
    seg: {flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center"},
});
