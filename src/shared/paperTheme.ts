import {MD3DarkTheme, MD3LightTheme, MD3Theme} from "react-native-paper";
import {argbFromHex, hexFromArgb, themeFromSourceColor} from "@material/material-color-utilities";

/**
 * 由用户主题色生成 Paper 的 MD3 主题
 *
 * 做法：用 Material Color Utilities 的 themeFromSourceColor 从种子色推导整套 tonal 色板
 * （对应 MD3 规范里的 dynamic color：从 source color 生成 primary/secondary/tertiary/neutral 各 tone 阶梯），
 * 再覆盖到 Paper 官方的 MD3LightTheme / MD3DarkTheme 上。
 *
 * 注意：
 *   1. 只覆盖颜色，不动 elevation / fonts / roundness，保持 Paper 官方默认；
 *   2. 生成失败时回退到 Paper 官方主题，不让 App 挂掉。
 */
export function buildPaperTheme(primaryHex: string, dark: boolean): MD3Theme {
    const base = dark ? MD3DarkTheme : MD3LightTheme;
    try {
        const scheme = themeFromSourceColor(argbFromHex(primaryHex)).schemes[dark ? "dark" : "light"];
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
