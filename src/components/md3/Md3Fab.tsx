import React, {useRef} from "react";
import {Animated, Pressable, StyleSheet, Text, View} from "react-native";
import {useMd3Scheme} from "@/components/md3/useMd3Scheme.ts";
import {elevation, radius, spacing, typography} from "@/shared/md3.ts";

/**
 * MD3 FAB（普通 / 扩展两种）
 *
 * 普通：56×56 圆角方块，只放图标
 * 扩展：加 label 变成胶囊，用于主行动
 */
export interface Md3FabProps {
    icon: React.ReactNode;
    label?: string;
    onPress?: () => void;
    style?: any;
}

export function Md3Fab({icon, label, onPress, style}: Md3FabProps) {
    const scheme = useMd3Scheme();
    const scale = useRef(new Animated.Value(1)).current;
    const to = (v: number) => Animated.spring(scale, {toValue: v, useNativeDriver: true, friction: 6}).start();
    const extended = !!label;

    return (
        <Pressable onPress={onPress} onPressIn={() => to(0.92)} onPressOut={() => to(1)} style={style}>
            <Animated.View
                style={[
                    styles.fab,
                    {
                        backgroundColor: scheme.primaryContainer,
                        borderRadius: extended ? radius.lg : radius.lg,
                        paddingHorizontal: extended ? spacing.lg : 0,
                        width: extended ? undefined : 56,
                        transform: [{scale}],
                    },
                ]}>
                {icon}
                {extended && (
                    <Text style={{color: scheme.onPrimaryContainer, fontWeight: "600", fontSize: typography.labelLarge.fontSize, marginLeft: spacing.sm}}>
                        {label}
                    </Text>
                )}
            </Animated.View>
        </Pressable>
    );
}

const styles = StyleSheet.create({
    fab: {
        height: 56,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        elevation: elevation.dock,
        shadowColor: "#000",
        shadowOpacity: 0.2,
        shadowRadius: 8,
        shadowOffset: {width: 0, height: 4},
    },
});
