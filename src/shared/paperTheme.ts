import {MD3DarkTheme, MD3LightTheme, MD3Theme} from "react-native-paper";
import {
    argbFromHex,
    hexFromArgb,
    Hct,
    SchemeExpressive,
    SchemeFidelity,
    SchemeMonochrome,
    SchemeNeutral,
    SchemeTonalSpot,
    SchemeVibrant,
} from "@material/material-color-utilities";
import type {Md3Contrast, Md3SchemeName} from "@/type/IUserConfig.ts";

/**
 * 六种 MD3 配色方案与 Material Color Utilities 的 scheme 实现一一对应。
 * 名字与 MD3 官方文档 / Material Theme Builder 保持一致。
 */
const SCHEME_CTORS: Record<Md3SchemeName, any> = {
    tonalSpot: SchemeTonalSpot,
    fidelity: SchemeFidelity,
    vibrant: SchemeVibrant,
    expressive: SchemeExpressive,
    neutral: SchemeNeutral,
    monochrome: SchemeMonochrome,
};

/** 对比度等级映射到 MD3 contrast level（-1 ~ 1） */
const CONTRAST_LEVEL: Record<Md3Contrast, number> = {
    standard: 0,
    medium: 0.5,
    high: 1,
};

/**
 * 由用户主题色生成 Paper 的 MD3 主题
 *
 * @param primaryHex  种子色（用户自选，默认 #48A6EF）
 * @param dark        是否深色
 * @param schemeName  配色方案（默认 tonalSpot，即 MD3 官方默认）
 * @param contrast    对比度等级（默认 standard）
 *
 * 说明：颜色全部来自 Material Color Utilities 的 dynamic scheme，
 *      即 MD3 规范的 dynamic color —— 从一个 source color 推导整套 tonal 色板。
 *      失败时回退到 Paper 官方主题，不让 App 挂掉。
 */
export function buildPaperTheme(
    primaryHex: string,
    dark: boolean,
    schemeName: Md3SchemeName = "tonalSpot",
    contrast: Md3Contrast = "standard",
): MD3Theme {
    const base = dark ? MD3DarkTheme : MD3LightTheme;
    try {
        const Ctor = SCHEME_CTORS[schemeName] ?? SchemeTonalSpot;
        const scheme = new Ctor(Hct.fromInt(argbFromHex(primaryHex)), dark, CONTRAST_LEVEL[contrast] ?? 0);
        const h = (v: number) => hexFromArgb(v);
        return {
            ...base,
            colors: {
                ...base.colors,
                primary: h(scheme.primary),
                onPrimary: h(scheme.onPrimary),
                primaryContainer: h(scheme.primaryContainer),
                onPrimaryContainer: h(scheme.onPrimaryContainer),
                secondary: h(scheme.secondary),
                onSecondary: h(scheme.onSecondary),
                secondaryContainer: h(scheme.secondaryContainer),
                onSecondaryContainer: h(scheme.onSecondaryContainer),
                tertiary: h(scheme.tertiary),
                onTertiary: h(scheme.onTertiary),
                tertiaryContainer: h(scheme.tertiaryContainer),
                onTertiaryContainer: h(scheme.onTertiaryContainer),
                background: h(scheme.background),
                onBackground: h(scheme.onBackground),
                surface: h(scheme.surface),
                onSurface: h(scheme.onSurface),
                surfaceVariant: h(scheme.surfaceVariant),
                onSurfaceVariant: h(scheme.onSurfaceVariant),
                outline: h(scheme.outline),
                outlineVariant: h(scheme.outlineVariant),
                error: h(scheme.error),
                onError: h(scheme.onError),
                errorContainer: h(scheme.errorContainer),
                onErrorContainer: h(scheme.onErrorContainer),
                inverseSurface: h(scheme.inverseSurface),
                inverseOnSurface: h(scheme.inverseOnSurface),
                inversePrimary: h(scheme.inversePrimary),
                shadow: h(scheme.shadow),
                scrim: h(scheme.scrim),
            },
        };
    } catch (e) {
        console.warn("buildPaperTheme failed, fallback to default:", e);
        return base;
    }
}
