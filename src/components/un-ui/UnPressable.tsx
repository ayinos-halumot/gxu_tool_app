import React, {useCallback, useRef} from "react";
import {Animated, Pressable, PressableProps} from "react-native";
import {useUserConfig} from "@/hooks/useUserConfig";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export interface UnPressableProps extends PressableProps {
    /** 按下时做弹性缩放（0.94）。默认关闭，只有显式传 true 才启用，避免全局性能影响 */
    spring?: boolean;
    /** 自定义缩放比例，默认 0.94 */
    springScale?: number;
}

/**
 * 可按下容器
 *
 * 作用：包住 RN 的 Pressable，统一水波纹，并可选MD3 的按下弹性形变。
 *
 * @param spring 传 true 时按下缩放，动画走原生驱动（useNativeDriver），
 *               不占 JS 线程；只在需要"手感"的按钮上开，列表行不要开。
 *
 * 修改注意：开启 spring 后会换成 Animated.Pressable，
 *          此时 style 不能再传函数形式（Pressable 的 style callback 与 Animated 冲突），
 *          需要传静态样式。
 */
export function UnPressable(props: UnPressableProps) {
    const store = useUserConfig().store;
    const ripple = store(s => s.theme.ripple);
    const scale = useRef(new Animated.Value(1)).current;

    const animate = useCallback(
        (to: number) => {
            Animated.spring(scale, {
                toValue: to,
                useNativeDriver: true,
                speed: 40,
                bounciness: 6,
            }).start();
        },
        [scale],
    );

    const {spring, springScale = 0.94, ...rest} = props;
    const android_ripple = rest.android_ripple !== undefined ? rest.android_ripple : ripple;

    if (!spring) {
        return <Pressable {...rest} android_ripple={android_ripple} />;
    }

    return (
        <AnimatedPressable
            {...rest}
            android_ripple={android_ripple}
            onPressIn={e => {
                animate(springScale);
                rest.onPressIn?.(e);
            }}
            onPressOut={e => {
                animate(1);
                rest.onPressOut?.(e);
            }}
            style={[rest.style as any, {transform: [{scale}]}]}
        />
    );
}
