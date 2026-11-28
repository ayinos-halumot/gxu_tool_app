import {getGlassCapabilities} from "react-native-liquid-glassmorphism";

/**
 * 玻璃材质配置
 *
 * 原则：**优先用库的现成预设（preset），不手调参数**。
 * 库提供了六个调好的材质：navigationBar / floatingTabBar / cardOverMedia /
 * compactControl / frosted / crystal，直接用它们，效果才是库作者调出来的样子。
 *
 * 修改注意：要改观感先看能不能换预设，不要一上手就加 intensity/thickness 这类手调值。
 */
export const glassPreset = {
    /** 顶栏：内容从下面滚过 */
    topbar: "navigationBar",
    /** 悬浮底栏 */
    tabbar: "floatingTabBar",
    /** 图片/壁纸上的卡片 */
    card: "cardOverMedia",
    /** 小控件（玻璃滴、chip） */
    control: "compactControl",
    /** 重磨砂（弹层背景） */
    sheet: "frosted",
} as const;

/** 玻璃能力档位 */
export type GlassTier = "glass" | "refraction" | "blur" | "tint" | "none";

export interface GlassCapability {
    tier: GlassTier;
    osVersion: number;
    supportsRefraction: boolean;
    /** 是否值得开启真玻璃 */
    useRealGlass: boolean;
    note: string;
}

/**
 * 读取当前设备玻璃能力并给出降级建议
 *
 * 库的 getGlassCapabilities() 是纯 Platform 运算，不调原生，挂载前也能用。
 * refraction = Android 33+ 有 AGSL 折射；blur = 只有模糊；tint = 仅着色。
 */
export function getGlassCapability(): GlassCapability {
    const caps = getGlassCapabilities();
    const tier = (caps.tier as GlassTier) ?? "none";
    const supportsRefraction = !!(caps as any).supportsRefraction;
    const useRealGlass = tier === "refraction" || tier === "glass" || tier === "blur";
    const note =
        tier === "refraction"
            ? "AGSL 折射（完整液态玻璃）"
            : tier === "glass"
              ? "系统原生玻璃"
              : tier === "blur"
                ? "仅模糊（无折射）"
                : "已降级为纯色";
    return {tier, osVersion: caps.osVersion ?? 0, supportsRefraction, useRealGlass, note};
}
