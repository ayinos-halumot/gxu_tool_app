import React, {useCallback, useRef} from "react";
import {Animated, Pressable, PressableProps} from "react-native";
import {useUserConfig} from "@/hooks/useUserConfig";
import {useMd3Scheme} from "@/components/md3/useMd3Scheme.ts";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export interface UnPressableProps extends PressableProps {
    /** 按下时做弹性缩放。默认 true（全局开启）；不需要动画的元素显式传 false */
    spring?: boolean;
    /** 自定义缩放比例，默认 0.96 */
    springScale?: number;
    /**
     * 是否把水波纹裁剪到元素形状内（默认 true）
     *
     * MD3 规范要求涟漪跟随组件 shape；RN 的 android_ripple 只在
     * 容器有 overflow:hidden + borderRadius 时才被裁成圆角，
     * 否则就是一块方角色块。
     * 需要子元素溢出的容器（如带阴影的卡片）显式传 false。
     */
    clipRipple?: boolean;
}

/**
 * 可按下容器
 *
 * 作用：包住 RN 的 Pressable，统一水波纹，并可选MD3 的按下弹性形变。
 *
 * @param spring 默认 true：按下轻微缩放、松手回弹（原生驱动，不占 JS 线程）。
 *
 * 修改注意：开启 spring 后会换成 Animated.Pressable，
 *          此时 style 不能再传函数形式（Pressable 的 style callback 与 Animated 冲突），
 *          需要传静态样式。
 */
/**
 * 注意：返回类型显式标 any。
 * 原因：Animated.createAnimatedComponent(Pressable) 在 RN 0.84 下类型推成 never，
 * 会让所有使用方（如 UnSectionList）的 JSX 重载解析失败（TS2769）。
 * 这是 RN 的类型声明缺陷，不是逻辑问题。
 */
export function UnPressable(props: UnPressableProps): any {
    const scheme = useMd3Scheme();
    /*
     * 涟漪颜色 = MD3 的 state layer 取色，不再读用户配置。
     * 原因：旧配置存的是主色 50%（rgba(72,166,239,0.5)），按住时会糊成一大块蓝；
     *      MD3 规范要求按下态是 onSurface 的 10%（深色下用浅色 onSurface → 变亮）。
     */
    const ripple = {color: toRgba(scheme.onSurface, 0.1)};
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

    const {spring = true, springScale = 0.96, clipRipple = true, ...rest} = props;
    /*
     * borderless 必须 false：否则 Android 会画一块超出元素边界的方矩形，
     * 看起来就是「方块 + 涟漪」两套反馈。
     */
    const android_ripple =
        rest.android_ripple !== undefined ? rest.android_ripple : {...(ripple as any), borderless: false};
    // 圆角裁剪：让涟漪跟着形状走，而不是方角色块
    const clipStyle = clipRipple ? {overflow: "hidden" as const} : undefined;
    /*
     * 函数式 style 必须先求值再拼数组。
     * RN 的 flattenStyle 会把非对象条目（函数）静默丢弃——
     * 直接 [rest.style, clipStyle] 会让 `style={({pressed}) => ...}` 的调用方整段样式丢失
     * （实测事故：MapPickerHost 的选项行变成上下堆叠）。
     */
    const resolveStyle = (state: any) => {
        const base = typeof rest.style === "function" ? (rest.style as any)(state) : rest.style;
        return clipStyle ? [base, clipStyle] : base;
    };

    /*
     * 函数式 style 走普通 Pressable 分支。
     * 原因：Animated.createAnimatedComponent 的样式处理不可靠，
     *      函数式 style 容易被丢掉（实测会让样式整段消失）。
     *      这些调用方本来也不需要缩放动画，放弃 spring 保住样式更划算。
     */
    if (!spring || typeof rest.style === "function") {
        return <Pressable {...rest} style={resolveStyle as any} android_ripple={android_ripple} />;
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
            style={[resolveStyle(undefined), {transform: [{scale}]}] as any}
        />
    );
}

/**
 * 把 #RRGGBB 或 rgb(...) 转成带透明度的 rgba 字符串
 *
 * 用途：MD3 的 state layer 需要 onSurface 的 10%，
 *      RN 的 android_ripple.color 只接受 rgba 字符串。
 */
function toRgba(color: string, alpha: number): string {
    if (!color) return "rgba(128,128,128," + alpha + ")";
    if (color.startsWith("rgb")) {
        const m = color.match(/\d+/g) || [];
        return "rgba(" + (m[0] ?? 128) + "," + (m[1] ?? 128) + "," + (m[2] ?? 128) + "," + alpha + ")";
    }
    const h = color.startsWith("#") ? color.slice(1) : color;
    if (h.length < 6) return "rgba(128,128,128," + alpha + ")";
    const r = parseInt(h.slice(0, 2), 16);
    const g = parseInt(h.slice(2, 4), 16);
    const b = parseInt(h.slice(4, 6), 16);
    return "rgba(" + r + "," + g + "," + b + "," + alpha + ")";
}
