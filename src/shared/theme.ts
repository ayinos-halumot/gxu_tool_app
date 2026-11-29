import {createTheme, CreateThemeOptions} from "@rneui/themed";

/**
 * 给 @rneui 的 Colors 补上 MD3 的 onPrimary。
 *
 * 原因：RNE 的 Colors 是 Material 2 的字段（没有 onPrimary），
 *      而 MD3 要求「主色底上的文字」必须用 onPrimary 才能保证对比度。
 *      声明合并只是补类型，实际值由 colorsFrom() 提供。
 */
declare module "@rneui/themed" {
    interface Colors {
        onPrimary: string;
    }
}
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
        /*
         * onPrimary：主色底上的文字色。
         * 必须跟随色板——深色模式下 primary 是浅蓝（#82c4f7），
         * 压白色文字只有 1.88:1 完全看不清；onPrimary 在深色下是深色，约 8:1。
         */
        onPrimary: scheme.onPrimary,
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

/**
 * 组件级默认样式（MD3 化）
 *
 * 作用：让项目里所有直接使用 @rneui/themed 自带组件的页面，无需改一行 JSX，
 *      也自动获得 MD3 的圆角、间距、字号、字重。
 *
 * 修改注意：
 *   1. 这里只写「形态」（圆角/间距/字号/字重），不要写死颜色——
 *      components 是深色浅色共用的一份，写死颜色会导致深色模式发白；
 *      颜色统一由 colorsFrom() 的灰色层级映射来。
 *   2. 改间距/字号一律用 spacing / typography token，不要写魔法数字。
 */
const sharedComponents = {
    Divider: {
        style: {marginVertical: spacing.sm},
        color: undefined as string | undefined,
    },
    /**
     * 文字：只设默认颜色，不强制字号
     *
     * 原因：页面里大量使用 rneui 的 <Text h1~h4> 预设标题，
     *      如果这里写死 fontSize，会把标题压成正文大小、丢掉层级。
     *      字号交给各页面自己的 h1~h4 / UnText variant 决定。
     */
    Text: {
        style: {
            color: undefined as string | undefined,
        },
    },
    Button: {
        buttonStyle: {
            borderRadius: radius.full,
            paddingVertical: spacing.sm + 2,
            paddingHorizontal: spacing.lg,
        },
        titleStyle: {
            fontSize: typography.labelLarge.fontSize,
            fontWeight: "600" as const,
            letterSpacing: 0.2,
        },
    },
    Card: {
        containerStyle: {borderRadius: radius.lg},
    },
    Chip: {
        buttonStyle: {borderRadius: radius.full},
        containerStyle: {borderRadius: radius.full},
        titleStyle: {
            fontSize: typography.labelMedium.fontSize,
            fontWeight: "600" as const,
        },
    },
    Dialog: {
        overlayStyle: {borderRadius: radius.xl},
    },
    ListItem: {
        containerStyle: {paddingVertical: spacing.xs + 2},
    },
    SearchBar: {
        containerStyle: {
            borderRadius: radius.full,
            borderWidth: 0,
            borderTopWidth: 0,
            borderBottomWidth: 0,
        },
        inputContainerStyle: {borderRadius: radius.full, borderBottomWidth: 0},
        inputStyle: {fontSize: typography.bodyMedium.fontSize},
    },
    Slider: {
        thumbStyle: {height: 18, width: 18, borderRadius: 9},
        trackStyle: {height: 4, borderRadius: 2},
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
    /*
     * 涟漪颜色 = MD3 的 state layer 取色。
     * MD3 规范：pressed 状态是 onSurface 的 10%；深色模式下 onSurface 是浅色，
     * 所以用中性半透明白/黑，而不是主题主色（主色 50% 会长成一片蓝块）。
     */
    ripple: {
        color: "rgba(128,128,128,0.16)",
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
    const isDark = (colorScheme ?? "light") === "dark";
    const scheme = buildScheme(primaryColor, isDark ? "dark" : "light");
    const colors = colorsFrom(scheme);
    /*
     * 关键：lightColors 与 darkColors 都填当前这一套。
     *
     * 原因：@rneui 的 ThemeProvider 只在挂载时读一次 mode，之后 theme.mode 变化
     *      它不会切色板（实测：深色模式下顶栏是深的、列表文字还是黑的）。
     *      而给 ThemeProvider 加 key 强制重建又会导致冷启动触摸失效。
     *      所以这里让两套色板完全一致——不管它选哪一套，颜色都是对的。
     */
    return {
        mode: isDark ? "dark" : "light",
        lightColors: colors,
        darkColors: colors,
        components: {
            ...sharedComponents,
            /*
             * Text 的默认色必须在这里注入。
             *
             * 原因：全项目大量页面用的是 @rneui/themed 的 <Text>（不是 UnText），
             *      它的默认色是写死的，不跟深浅模式变——这就是「深色下设置页、
             *      工具箱文字还是黑的」的根因。sharedComponents 是深浅共用的一份，
             *      不能写死颜色，所以放到这里按当前深浅算。
             */
            Text: {
                style: {
                    color: colors.grey0,
                },
            },
            Divider: {
                style: {marginVertical: spacing.sm},
                color: scheme.outlineVariant,
            },
        },
    } as CreateThemeOptions;
}
