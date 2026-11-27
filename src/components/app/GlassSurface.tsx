import React from "react";
import {StyleSheet, View, ViewStyle} from "react-native";
import {BlurView} from "@react-native-community/blur";
import {getEffectsLevel} from "@/shared/effects.ts";

/**
 * 是否启用真正的模糊。
 * 背景：@react-native-community/blur 在 RN 0.84 新架构下未经验证，
 *      如果构建后出现红屏或崩溃，把这里改成 false 即可整体退回静态材质。
 */
export const USE_REAL_BLUR = true;

export interface GlassSurfaceProps {
    children?: React.ReactNode;
    /** 模糊强度 0-25（Android 上限 25） */
    intensity?: number;
    /** 叠加的色调，浅色主题传白色低透明度 */
    tintColor?: string;
    style?: ViewStyle | ViewStyle[];
}

/**
 * 毛玻璃容器
 *
 * 作用：把「按系统版本决定是否真模糊」这件事收在一处，
 *      调用方只需要给强度和底色，不用自己判断版本。
 *
 * 修改注意：
 *   1. 容器必须有 overflow:hidden 与 borderRadius，否则模糊会溢出圆角；
 *   2. 低版本（effectsLevel !== "high"）时只渲染半透明底色，视觉上仍算"磨砂"；
 *   3. 只用于小面积容器（底栏/顶栏/浮层），不要包列表。
 */
export function GlassSurface({children, intensity = 20, tintColor = "rgba(255,255,255,0.72)", style}: GlassSurfaceProps) {
    const level = getEffectsLevel();
    const withBlur = USE_REAL_BLUR && level === "high";

    return (
        <View style={[styles.container, style]}>
            {withBlur && (
                <BlurView
                    style={StyleSheet.absoluteFill}
                    blurType="light"
                    blurAmount={Math.min(intensity, 25)}
                    reducedTransparencyFallbackColor="rgba(255,255,255,0.9)"
                />
            )}
            <View style={[StyleSheet.absoluteFill, {backgroundColor: tintColor}]} />
            {children}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        overflow: "hidden",
    },
});
