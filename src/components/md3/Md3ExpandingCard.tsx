import React, {useRef, useState} from "react";
import {Animated, Easing, Pressable, StyleSheet, View, ViewProps} from "react-native";
import {useMd3Scheme} from "@/components/md3/useMd3Scheme.ts";
import {motion, radius} from "@/shared/md3.ts";

/**
 * MD3 容器变换卡片（Container Transform 的纯 JS 近似）
 *
 * 作用：卡片被点击时轻微放大 + 圆角收紧 + 投影加深，做出「这张卡要展开成详情」的
 *      前导反馈。真正的共享元素转场（卡片原位长大覆盖整页）需要 reanimated 的
 *      shared element，纯 JS 无法跨页面共享布局，所以这里只做「按下-展开」的态感。
 *
 * 用法：作为可点击卡片的容器；onPress 里照常做页面跳转。
 */
export interface Md3ExpandingCardProps extends ViewProps {
    onPress?: () => void;
    children: React.ReactNode;
}

export function Md3ExpandingCard({onPress, children, style, ...rest}: Md3ExpandingCardProps) {
    const scheme = useMd3Scheme();
    const anim = useRef(new Animated.Value(0)).current;

    const pressIn = () =>
        Animated.timing(anim, {
            toValue: 1,
            duration: motion.fast,
            easing: Easing.bezier(...motion.easing.emphasized),
            useNativeDriver: true,
        }).start();
    const pressOut = () =>
        Animated.timing(anim, {
            toValue: 0,
            duration: motion.slow,
            easing: Easing.bezier(...motion.easing.spring),
            useNativeDriver: true,
        }).start();

    const scale = anim.interpolate({inputRange: [0, 1], outputRange: [1, 1.03]});
    const shadow = anim.interpolate({inputRange: [0, 1], outputRange: [2, 10]});

    return (
        <Pressable onPressIn={pressIn} onPressOut={pressOut} onPress={onPress}>
            <Animated.View
                {...rest}
                style={[
                    styles.card,
                    style,
                    {
                        backgroundColor: scheme.surfaceContainerLow,
                        transform: [{scale}],
                        elevation: shadow as any,
                        shadowColor: scheme.shadow,
                        shadowOpacity: 0.2,
                        shadowRadius: 8,
                        shadowOffset: {width: 0, height: 4},
                    },
                ]}>
                {children}
            </Animated.View>
        </Pressable>
    );
}

const styles = StyleSheet.create({
    card: {borderRadius: radius.lg, padding: 16, overflow: "hidden"},
});
