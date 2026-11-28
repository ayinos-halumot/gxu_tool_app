import React, {useEffect, useRef} from "react";
import {Animated, Easing, Pressable, StyleSheet, View} from "react-native";
import {LiquidGlassView} from "react-native-liquid-glassmorphism";
import {getGlassCapability} from "@/shared/glass.ts";

/**
 * 真玻璃浮层（GlassSheet）
 *
 * 作用：替代 React Native 的 Modal 做弹层。
 *
 * 为什么要另写一个：
 *   RN 的 Modal 跑在独立窗口里，LiquidGlassView 截不到它背后的主窗口画面，
 *   会退化成一块实心板。只有把它做成「页面内绝对定位浮层」，
 *   玻璃才截得到下面的内容、才有折射。
 *
 * 用法：放在页面根 View 的最后（和页面内容同级），用 visible 控制显隐。
 *      它自带半透明遮罩，点遮罩关闭。
 *
 * 修改注意：必须在页面根容器里渲染（不能放进 Modal 或独立导航屏）。
 */
export interface GlassSheetProps {
    visible: boolean;
    onClose: () => void;
    children: React.ReactNode;
    /** 最大高度占比，默认 0.8 */
    maxHeightRatio?: number;
}

export function GlassSheet({visible, onClose, children, maxHeightRatio = 0.8}: GlassSheetProps) {
    const anim = useRef(new Animated.Value(0)).current;
    const realGlass = getGlassCapability().useRealGlass;

    useEffect(() => {
        Animated.timing(anim, {
            toValue: visible ? 1 : 0,
            duration: 260,
            easing: Easing.bezier(0.2, 0, 0, 1),
            useNativeDriver: true,
        }).start();
    }, [visible, anim]);

    // 不可见时直接不渲染，省性能
    if (!visible) return null;

    const translateY = anim.interpolate({inputRange: [0, 1], outputRange: [60, 0]});

    return (
        <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
            <Animated.View style={[StyleSheet.absoluteFill, {opacity: anim}]}>
                <Pressable style={[StyleSheet.absoluteFill, {backgroundColor: "rgba(6,12,20,0.38)"}]} onPress={onClose} />
            </Animated.View>

            <Animated.View
                style={[
                    styles.wrap,
                    {maxHeight: `${maxHeightRatio * 100}%`, transform: [{translateY}], opacity: anim},
                ]}>
                {/* 真玻璃用库的 frosted 预设（重磨砂，可读性优先） */}
                {realGlass ? (
                    <LiquidGlassView preset="frosted" style={styles.sheet}>
                        {children}
                    </LiquidGlassView>
                ) : (
                    <View style={[styles.sheet, styles.staticGlass]}>{children}</View>
                )}
            </Animated.View>
        </View>
    );
}

const styles = StyleSheet.create({
    wrap: {
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 0,
    },
    sheet: {
        borderTopLeftRadius: 28,
        borderTopRightRadius: 28,
        padding: 18,
        overflow: "hidden",
    },
    staticGlass: {
        backgroundColor: "rgba(28,34,42,0.92)",
    },
});
