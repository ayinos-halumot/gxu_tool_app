import {createTheme, CreateThemeOptions} from "@rneui/themed";
import {IUserConfig, IUserTheme} from "@/type/IUserConfig.ts";
import {ColorSchemeName} from "react-native";
import {buildScheme, Md3Scheme, radius, spacing, typography} from "@/shared/md3.ts";

/**
 * 把 MD3 色板映射到 @rneui/themed 的 colors 结构
 *
 * RNE 的 colors 字段名沿用 Material 2 的叫法，这里做一次翻译，
 * 目的是让项目里所有 rneui 自带组件（Button / Text / Divider / Input…）
 * 不用改一行代码也能跟着变成 MD3 的配色。
 */
function colorsFrom(scheme: Md3Scheme) {
    return {
        primary: scheme.primary,
        secondary: scheme.secondary,
        background: scheme.surface,
        white: "#ffffff",
        black: "#000000",
        // grey0~grey5 按 MD3 的表面层级从深到浅排布，复用给旧组件做次级底色
        grey0: scheme.onSurface,
        grey1: scheme.onSurfaceVariant,
        grey2: scheme.outline,
        grey3: scheme.outlineVariant,
        grey4: scheme.surfaceContainerHigh,
        grey5: scheme.surfaceContainerLow,
        greyOutline: scheme.outlineVariant,
        searchBg: scheme.surfaceContainer,
        success: scheme.success,
        error: scheme.error,
        warning: scheme.warning,
        divider: scheme.outlineVariant,
    };
}

/** 组件级默认样式：统一圆角与文字尺度，避免每个页面各写一套 */
const sharedComponents = {
    Divider: {
        style: {marginVertical: spacing.sm},
        color: undefined as string | undefined,
    },
    Text: {
        style: {
            fontSize: typography.bodyMedium.fontSize,
            color: undefined as string | undefined,
        },
    },
    Button: {
        buttonStyle: {borderRadius: radius.full},
        titleStyle: {fontWeight: "600" as const, letterSpacing: 0.2},
    },
    Card: {
        containerStyle: {borderRadius: radius.lg},
    },
};

const defaultPrimary = "#48A6EF";
const lightScheme = buildScheme(defaultPrimary, "light");
const darkScheme = buildScheme(defaultPrimary, "dark");

/**
 * 全局主题（默认浅色）。
 * App.tsx 直接引用它，并通过 mode 跟随系统深浅色。
 */
export const theme = createTheme({
    lightColors: colorsFrom(lightScheme),
    darkColors: colorsFrom(darkScheme),
    components: sharedComponents,
});

export const DefaultUserTheme: IUserTheme = {
    bgUrl: "",
    bgOpacity: 100,
    ripple: {
        color: "rgba(72,166,239,0.16)",
    },
    primaryColor: defaultPrimary,
};

/**
 * 按用户配置生成主题
 *
 * @param config 用户配置（取 theme.primaryColor）
 * @param colorScheme 系统深浅色
 * @returns 可直接交给 createTheme() 的主题选项
 *
 * 修改注意：primaryColor 允许为空，为空时回落到默认主色；
 *          不要在这里写死 rgba，色板推导统一走 buildScheme。
 */
export function generateUiTheme(config: IUserConfig, colorScheme: ColorSchemeName): CreateThemeOptions {
    const primaryColor = config.theme?.primaryColor || defaultPrimary;
    const light = buildScheme(primaryColor, "light");
    const dark = buildScheme(primaryColor, "dark");
    return {
        mode: colorScheme ?? "light",
        lightColors: colorsFrom(light),
        darkColors: colorsFrom(dark),
        components: {
            ...sharedComponents,
            Divider: {
                style: {marginVertical: spacing.sm},
                color: light.outlineVariant,
            },
        },
    } as CreateThemeOptions;
}
