import {useTheme} from "react-native-paper";
import type {Md3Scheme} from "@/shared/md3.ts";

/**
 * 从 Paper 的 MD3 主题拿到色板
 *
 * 作用：md3 组件统一从这里取色，保证与 Paper 官方组件用的是**同一套** MD3 色板，
 *      颜色完全一致（以前是自己 buildScheme 从 rneui 主色推导，会与 Paper 有色差）。
 * 修改注意：不要在这里做缓存或派生状态，直接读主题即可。
 */
export function useMd3Scheme(): Md3Scheme {
    const {colors} = useTheme();
    const elev = colors.elevation;
    return {
        primary: colors.primary,
        onPrimary: colors.onPrimary,
        primaryContainer: colors.primaryContainer,
        onPrimaryContainer: colors.onPrimaryContainer,

        secondary: colors.secondary,
        onSecondary: colors.onSecondary,
        secondaryContainer: colors.secondaryContainer,
        onSecondaryContainer: colors.onSecondaryContainer,

        tertiary: colors.tertiary,
        onTertiary: colors.onTertiary,
        tertiaryContainer: colors.tertiaryContainer,
        onTertiaryContainer: colors.onTertiaryContainer,

        error: colors.error,
        onError: colors.onError,
        errorContainer: colors.errorContainer,
        onErrorContainer: colors.onErrorContainer,

        // MD3 没有语义的「成功 / 警告」，这里固定用 Material 的绿与橙
        success: "#4CAF50",
        warning: "#FF9800",

        surface: colors.surface,
        onSurface: colors.onSurface,
        onSurfaceVariant: colors.onSurfaceVariant,
        surfaceContainerLowest: elev.level0,
        surfaceContainerLow: elev.level1,
        surfaceContainer: elev.level2,
        surfaceContainerHigh: elev.level3,
        surfaceContainerHighest: elev.level4,

        outline: colors.outline,
        outlineVariant: colors.outlineVariant,

        inverseSurface: colors.inverseSurface,
        inverseOnSurface: colors.inverseOnSurface,
        inversePrimary: colors.inversePrimary,

        scrim: colors.scrim,
        shadow: colors.shadow,
    };
}
