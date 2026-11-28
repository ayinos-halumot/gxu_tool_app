import React, {useCallback, useEffect, useRef} from "react";
import {Animated, Pressable, StyleSheet, Text, View} from "react-native";
import {useMd3Scheme} from "@/components/md3/useMd3Scheme.ts";
import {motion, radius, spacing, typography} from "@/shared/md3.ts";

/**
 * MD3 Snackbar
 *
 * 作用：底部临时提示条，MD3 用它替代传统 Toast。
 *      默认 4 秒自动消失，可带一个行动按钮。
 *
 * 用法：由父组件控制 visible，本组件只负责动画与样式。
 */
export interface Md3SnackbarProps {
    visible: boolean;
    message: string;
    actionLabel?: string;
    onAction?: () => void;
    onHide?: () => void;
    duration?: number;
}

export function Md3Snackbar({visible, message, actionLabel, onAction, onHide, duration = 4000}: Md3SnackbarProps) {
    const scheme = useMd3Scheme();
    const anim = useRef(new Animated.Value(0)).current;

    const hide = useCallback(() => {
        Animated.timing(anim, {toValue: 0, duration: motion.normal, useNativeDriver: true}).start(() => onHide?.());
    }, [anim, onHide]);

    useEffect(() => {
        if (visible) {
            Animated.timing(anim, {toValue: 1, duration: motion.normal, useNativeDriver: true}).start();
            const t = setTimeout(hide, duration);
            return () => clearTimeout(t);
        }
    }, [visible, duration, anim, hide]);

    if (!visible) return null;

    return (
        <Animated.View
            style={[
                styles.wrap,
                {
                    backgroundColor: scheme.inverseSurface,
                    opacity: anim,
                    transform: [{translateY: anim.interpolate({inputRange: [0, 1], outputRange: [20, 0]})}],
                },
            ]}>
            <Text style={{color: scheme.inverseOnSurface, fontSize: typography.bodyMedium.fontSize, flex: 1}}>
                {message}
            </Text>
            {actionLabel && (
                <Pressable onPress={() => { onAction?.(); hide(); }}>
                    <Text style={{color: scheme.inversePrimary, fontWeight: "600", fontSize: typography.labelLarge.fontSize}}>
                        {actionLabel}
                    </Text>
                </Pressable>
            )}
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    wrap: {
        position: "absolute",
        left: 16,
        right: 16,
        bottom: 100,
        borderRadius: radius.sm,
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.md + 2,
        flexDirection: "row",
        alignItems: "center",
        gap: spacing.md,
        elevation: 6,
    },
});
