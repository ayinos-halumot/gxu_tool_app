/**
 * MD3 设计令牌（单一来源）
 *
 * 作用：把 Material Design 3 的配色、圆角、间距、字体尺度集中在这里，
 *       un-ui 组件与导航只从这里取值，保证全 App 视觉一致。
 *
 * 配色推导：从用户自定义的 primaryColor 出发，按 MD3 的 tone 分层推导出
 *          primaryContainer / surface 各层级 / outline 等，不需要维护 30 个常量。
 *
 * 修改注意：
 *   1. 不要在这里写具体页面的样式，只放全局 token；
 *   2. 深浅色由 buildScheme(primary, "light" | "dark") 分别生成，不要手工切分支；
 *   3. 若改 tone 取值，需要同时检查 un-ui 里对 surfaceContainer 的引用。
 */

// ─────────────────────────── 基础工具 ───────────────────────────

/** 把十六进制/颜色名转成 [h, s, l]，h:0-360 s:0-100 l:0-100 */
function toHsl(input: string): [number, number, number] {
    let hex = input.trim();
    if (!hex.startsWith("#")) {
        hex = "#" + hex;
    }
    if (hex.length === 4) {
        hex = "#" + hex[1] + hex[1] + hex[2] + hex[2] + hex[3] + hex[3];
    }
    const r = parseInt(hex.slice(1, 3), 16) / 255;
    const g = parseInt(hex.slice(3, 5), 16) / 255;
    const b = parseInt(hex.slice(5, 7), 16) / 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const l = (max + min) / 2;
    let h = 0;
    let s = 0;
    if (max !== min) {
        const d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        if (max === r) {
            h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
        } else if (max === g) {
            h = ((b - r) / d + 2) * 60;
        } else {
            h = ((r - g) / d + 4) * 60;
        }
    }
    return [Math.round(h), Math.round(s * 100), Math.round(l * 100)];
}

/**
 * HSL → 十六进制/RGBA 字符串
 *
 * 为什么不用 hsla()：React Native 各版本对 hsla 的解析支持不一致，
 * 且项目里的 Color 工具只认 hex，统一输出 hex 更稳。
 */
function hsl(h: number, s: number, l: number, a = 1): string {
    const hh = ((h % 360) + 360) % 360;
    const ss = Math.max(0, Math.min(100, s)) / 100;
    const ll = Math.max(0, Math.min(100, l)) / 100;

    const c = (1 - Math.abs(2 * ll - 1)) * ss;
    const x = c * (1 - Math.abs(((hh / 60) % 2) - 1));
    const m = ll - c / 2;

    let rgb: [number, number, number];
    if (hh < 60) rgb = [c, x, 0];
    else if (hh < 120) rgb = [x, c, 0];
    else if (hh < 180) rgb = [0, c, x];
    else if (hh < 240) rgb = [0, x, c];
    else if (hh < 300) rgb = [x, 0, c];
    else rgb = [c, 0, x];

    const to255 = (v: number) => Math.round((v + m) * 255);
    const [r, g, b] = rgb.map(to255);

    if (a >= 1) {
        return "#" + [r, g, b].map(v => v.toString(16).padStart(2, "0")).join("");
    }
    return `rgba(${r}, ${g}, ${b}, ${a})`;
}

/** 取主色的色相与饱和度，用于推导同一色系的其他层级 */
function seed(primary: string): {h: number; s: number} {
    const [h, s] = toHsl(primary);
    return {h, s: Math.max(s, 8)};
}

// ─────────────────────────── 色板 ───────────────────────────

export interface Md3Scheme {
    /** 主色，用于选中态、强调文字 */
    primary: string;
    onPrimary: string;
    /** 主色的容器色，用于图标底、选中胶囊 */
    primaryContainer: string;
    onPrimaryContainer: string;

    secondary: string;
    onSecondary: string;
    secondaryContainer: string;
    onSecondaryContainer: string;

    tertiary: string;
    onTertiary: string;
    tertiaryContainer: string;
    onTertiaryContainer: string;

    error: string;
    onError: string;
    errorContainer: string;
    onErrorContainer: string;

    success: string;
    warning: string;

    /** 页面底色 */
    surface: string;
    onSurface: string;
    /** 次要文字/图标 */
    onSurfaceVariant: string;
    /** 卡片层级：Lowest 最亮 → Highest 最暗（深色下相反） */
    surfaceContainerLowest: string;
    surfaceContainerLow: string;
    surfaceContainer: string;
    surfaceContainerHigh: string;
    surfaceContainerHighest: string;

    outline: string;
    outlineVariant: string;

    /** 反色表面，用于 Snackbar */
    inverseSurface: string;
    inverseOnSurface: string;
    inversePrimary: string;

    scrim: string;
    shadow: string;
}

/**
 * 由主色生成一整套 MD3 色板
 * @param primary 用户自定义主色，如 #48A6EF
 * @param mode light | dark
 */
export function buildScheme(primary: string, mode: "light" | "dark"): Md3Scheme {
    const {h, s} = seed(primary);
    const isLight = mode === "light";

    // surface 用极低饱和的同色相，形成"带一点点主色倾向"的中性表面
    const surfSat = Math.min(s * 0.22, 22);

    return {
        // 主色不换：浅色模式直接用用户设置的颜色；深色模式提亮以保证可读
        primary: isLight ? (primary.startsWith("#") ? primary : hsl(h, s, 55)) : hsl(h, Math.min(s + 4, 90), 74),
        onPrimary: isLight ? "#ffffff" : hsl(h, s, 18),
        primaryContainer: isLight ? hsl(h, Math.min(s, 60), 90) : hsl(h, Math.min(s, 55), 30),
        onPrimaryContainer: isLight ? hsl(h, Math.min(s + 6, 85), 24) : hsl(h, Math.min(s, 60), 92),

        secondary: isLight ? hsl(h, s * 0.45, 46) : hsl(h, s * 0.4, 72),
        onSecondary: isLight ? "#ffffff" : hsl(h, 20, 18),
        secondaryContainer: isLight ? hsl(h, s * 0.4, 90) : hsl(h, s * 0.35, 30),
        onSecondaryContainer: isLight ? hsl(h, s * 0.5, 24) : hsl(h, s * 0.4, 92),

        tertiary: isLight ? hsl((h + 300) % 360, s * 0.4, 46) : hsl((h + 300) % 360, s * 0.4, 76),
        onTertiary: isLight ? "#ffffff" : hsl((h + 300) % 360, 20, 18),
        tertiaryContainer: isLight ? hsl((h + 300) % 360, s * 0.35, 91) : hsl((h + 300) % 360, s * 0.3, 30),
        onTertiaryContainer: isLight ? hsl((h + 300) % 360, s * 0.4, 24) : hsl((h + 300) % 360, s * 0.3, 92),

        error: isLight ? hsl(4, 72, 44) : hsl(4, 78, 76),
        onError: isLight ? "#ffffff" : hsl(4, 60, 16),
        errorContainer: isLight ? hsl(4, 80, 92) : hsl(4, 55, 30),
        onErrorContainer: isLight ? hsl(4, 70, 26) : hsl(4, 80, 92),

        success: isLight ? hsl(150, 52, 34) : hsl(150, 45, 70),
        warning: isLight ? hsl(38, 82, 42) : hsl(38, 80, 72),

        surface: isLight ? hsl(h, surfSat, 98) : hsl(h, surfSat * 0.6, 7),
        onSurface: isLight ? hsl(h, 12, 11) : hsl(h, 10, 92),
        onSurfaceVariant: isLight ? hsl(h, 10, 34) : hsl(h, 10, 78),

        surfaceContainerLowest: isLight ? "#ffffff" : hsl(h, surfSat * 0.6, 4),
        surfaceContainerLow: isLight ? hsl(h, surfSat, 96) : hsl(h, surfSat * 0.6, 10),
        surfaceContainer: isLight ? hsl(h, surfSat, 93) : hsl(h, surfSat * 0.6, 13),
        surfaceContainerHigh: isLight ? hsl(h, surfSat, 90) : hsl(h, surfSat * 0.6, 17),
        surfaceContainerHighest: isLight ? hsl(h, surfSat, 87) : hsl(h, surfSat * 0.6, 21),

        outline: isLight ? hsl(h, 8, 50) : hsl(h, 8, 62),
        outlineVariant: isLight ? hsl(h, 10, 82) : hsl(h, 10, 30),

        inverseSurface: isLight ? hsl(h, 10, 20) : hsl(h, 12, 90),
        inverseOnSurface: isLight ? hsl(h, 10, 95) : hsl(h, 12, 16),
        inversePrimary: isLight ? hsl(h, Math.min(s, 70), 80) : hsl(h, s, 40),

        scrim: "rgba(0, 0, 0, 0.42)",
        shadow: "#000000",
    };
}

// ─────────────────────────── 形状 / 间距 / 字体 ───────────────────────────

/** 圆角：MD3 标准档位 */
export const radius = {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    xxl: 28,
    full: 999,
} as const;

/** 间距（4 的倍数） */
export const spacing = {
    xxs: 2,
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    xxl: 32,
} as const;

export type TextVariant =
    | "displaySmall"
    | "headlineSmall"
    | "titleLarge"
    | "titleMedium"
    | "bodyLarge"
    | "bodyMedium"
    | "bodySmall"
    | "labelLarge"
    | "labelMedium"
    | "labelSmall";

/** MD3 字体尺度（sp），行高按 1.45 倍 */
export const typography: Record<TextVariant, {fontSize: number; lineHeight: number; fontWeight: "400" | "500" | "600" | "700"; letterSpacing: number}> = {
    displaySmall: {fontSize: 34, lineHeight: 44, fontWeight: "400", letterSpacing: 0},
    headlineSmall: {fontSize: 23, lineHeight: 30, fontWeight: "700", letterSpacing: -0.3},
    titleLarge: {fontSize: 19, lineHeight: 26, fontWeight: "600", letterSpacing: 0},
    titleMedium: {fontSize: 15, lineHeight: 22, fontWeight: "600", letterSpacing: 0.1},
    bodyLarge: {fontSize: 15, lineHeight: 22, fontWeight: "400", letterSpacing: 0.2},
    bodyMedium: {fontSize: 13, lineHeight: 19, fontWeight: "400", letterSpacing: 0.2},
    bodySmall: {fontSize: 12, lineHeight: 17, fontWeight: "400", letterSpacing: 0.2},
    labelLarge: {fontSize: 13, lineHeight: 18, fontWeight: "600", letterSpacing: 0.1},
    labelMedium: {fontSize: 11.5, lineHeight: 16, fontWeight: "600", letterSpacing: 0.3},
    labelSmall: {fontSize: 10.5, lineHeight: 14, fontWeight: "600", letterSpacing: 0.6},
};

/** 列表行标准高度（MD3 单行列表） */
export const listRowHeight = 56;

/** 动效时长（毫秒） */
export const motion = {
    fast: 120,
    normal: 200,
    slow: 320,
} as const;

/** 阴影：用原生 elevation，不用多层 View 叠加 */
export const elevation = {
    /** 卡片（filled 不带阴影，elevated 用 1） */
    card: 1,
    /** 悬浮底栏 */
    dock: 8,
    /** 弹层 */
    overlay: 12,
} as const;
