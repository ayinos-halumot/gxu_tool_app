import {Platform} from "react-native";

/**
 * 特效分级：按 Android 系统版本决定能开哪些"贵"的效果
 *
 * 背景：真模糊（BlurView）在 Android 上依赖 RenderEffect，API 33+ 才有硬件加速实现；
 *      更低版本会退化成 CPU 位图模糊，掉帧严重。所以统一在这里判定，
 *      组件只问 getEffectsLevel()，不自己判断版本。
 *
 * 已知设备分布（用户反馈）：常用机 Android 17，最低 Android 13（API 33）。
 */

export type EffectsLevel = "high" | "medium" | "low";

/** 当前 Android API level；非 Android 返回 0 */
export function getAndroidApiLevel(): number {
    if (Platform.OS !== "android") {
        return 0;
    }
    const v = Platform.Version;
    return typeof v === "number" ? v : parseInt(String(v), 10) || 0;
}

/**
 * 特效等级
 * - high：API 33+，允许底栏/顶栏真模糊
 * - medium：API 30-32，半透明但不模糊
 * - low：更低或非 Android，纯色不透明
 */
export function getEffectsLevel(): EffectsLevel {
    const api = getAndroidApiLevel();
    if (!api) {
        // iOS 或无法判定：走中等，避免半透明叠加出现串色
        return "medium";
    }
    if (api >= 33) {
        return "high";
    }
    if (api >= 30) {
        return "medium";
    }
    return "low";
}

/** 底栏/顶栏这类小面积容器才允许的模糊参数 */
export const blurPreset = {
    /** 悬浮底栏 */
    dock: {intensity: 22, tint: "light" as const},
    /** 顶部栏 */
    appBar: {intensity: 16, tint: "light" as const},
    /** 浮层 / 弹窗 */
    overlay: {intensity: 28, tint: "light" as const},
};
