import {getGlassCapabilities} from "react-native-liquid-glassmorphism";

/**
 * 玻璃设计 token（统一玻璃语言）
 *
 * 作用：把所有原生玻璃视图的参数集中到一处，保证底栏、顶栏、浮层用的是
 *      「同一种玻璃」——厚度、反射强度、圆角一致，不会一块像玻璃一块像塑料。
 *
 * 修改注意：
 *   1. 不要在组件里零散写 intensity/thickness 这类魔法数字，统一走这里；
 *   2. 圆角按用途给：bar（底栏 32）、panel（弹层/卡片 24）、chip（小圆 999）。
 */
export const glassTokens = {
    /** 悬浮底栏 */
    bar: {
        variant: "clear" as const,
        intensity: 55,
        thickness: 1.2,
        edgeReflectionStrength: 1,
        legibilityFloor: 0.12,
        borderRadius: 32,
    },
    /** 浮层面板（Toast / 小卡片） */
    panel: {
        variant: "regular" as const,
        intensity: 60,
        thickness: 1.4,
        edgeReflectionStrength: 1,
        legibilityFloor: 0.18,
        borderRadius: 24,
    },
    /** 顶栏（配合滚动模糊层时用较薄的玻璃） */
    topbar: {
        variant: "clear" as const,
        intensity: 50,
        thickness: 1,
        edgeReflectionStrength: 0.9,
        legibilityFloor: 0.14,
        borderRadius: 0,
    },
} as const;

/** 玻璃能力档位 */
export type GlassTier = "refraction" | "glass" | "blur" | "none";

export interface GlassCapability {
    tier: GlassTier;
    osVersion: number;
    /** 是否值得开启真玻璃（低档位直接退回静态半透明，避免白耗性能） */
    useRealGlass: boolean;
    /** 给用户看的一句话说明 */
    note: string;
}

/**
 * 读取当前设备玻璃能力并给出降级建议
 *
 * 规则（按 Android 版本）：
 *   >= 33  refraction：完整折射
 *   31-32  glass     ：只有模糊+着色
 *   < 31   blur      ：只能靠普通模糊，退化为静态玻璃
 * 另外：如果库报告不支持，一律退化为静态玻璃。
 */
export function getGlassCapability(): GlassCapability {
    const caps = getGlassCapabilities();
    const tier: GlassTier = (caps.tier as GlassTier) ?? "none";
    const useRealGlass = tier === "refraction" || tier === "glass";
    const note =
        tier === "refraction"
            ? "完整液态玻璃（折射 + 边缘反射）"
            : tier === "glass"
              ? "基础玻璃（模糊 + 着色，无折射）"
              : "已降级为静态半透明（设备不支持或系统版本过低）";
    return {tier, osVersion: caps.osVersion ?? 0, useRealGlass, note};
}
