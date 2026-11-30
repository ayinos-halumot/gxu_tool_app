import React, {useMemo} from "react";
import {StyleSheet, View, ViewProps} from "react-native";
import {useTheme} from "@rneui/themed";
import {UnText, UnTextProps} from "@/components/un-ui/UnText.tsx";
import {radius, spacing} from "@/shared/md3.ts";
import {useMd3Scheme} from "@/components/md3/useMd3Scheme.ts";
import {useUserConfig} from "@/hooks/useUserConfig.ts";

export type UnCardVariant = "filled" | "elevated" | "outlined";

export interface UnCardProps extends ViewProps {
    /** 强调色：决定标题色与底色倾向 */
    color?: "primary" | "success" | "secondary" | "warning" | "error" | string;
    /** 不铺底色（用于 Toast 这类外面还有壳的场景） */
    disableOpacityBg?: boolean;
    /** MD3 卡片形态，默认 filled */
    variant?: UnCardVariant;

    title?: string;
    titleColor?: string;
    titleStyle?: UnTextProps["style"];
}

/**
 * MD3 卡片
 *
 * 作用：统一全 App 的卡片外观——圆角 16、表面层级色、可选三形态。
 *
 * @param variant filled=填充底色（默认）｜elevated=带投影｜outlined=描边透明
 * @param color 传调色板名称或色值时，底色会带一点该色倾向
 *
 * 修改注意：
 *   1. 样式表已提到模块级，不要在渲染里再 StyleSheet.create；
 *   2. 底色取自 MD3 的 surfaceContainer 层级，不要写死 rgba；
 *   3. 内部行组件自带 padding，所以这里只留 6 的内边距。
 */
export function UnCard(props: UnCardProps) {
    const {theme} = useTheme();
    // 与 Paper 共用一个色板（useMd3Scheme 直接读 Paper 主题）
    const scheme = useMd3Scheme();
    /*
     * 外观设置接入：
     *   cardStyle   —— 未显式传 variant 时跟「主题与外观 → 卡片风格」走
     *   radiusScale —— 「主题与外观 → 圆角档位」，等比缩放
     */
    const store = useUserConfig().store;
    const userCardStyle = store(s => s.theme.cardStyle) ?? "filled";
    const radiusScale = store(s => s.theme.radiusScale) ?? 1;

    const named = ["primary", "success", "secondary", "warning", "error"];
    const isNamed = props.color === undefined || named.includes(props.color as string);
    const accent = isNamed ? ((theme.colors as any)[(props.color as any) ?? "primary"] as string) : (props.color as string);

    const containerStyle = useMemo(() => {
        const variant = props.variant ?? userCardStyle;
        const base = {
            borderRadius: Math.max(2, Math.round(radius.lg * radiusScale)),
            padding: 6,
        } as const;

        if (props.disableOpacityBg) {
            return {...base, backgroundColor: "transparent"};
        }
        if (variant === "outlined") {
            return {...base, backgroundColor: "transparent", borderWidth: 1, borderColor: scheme.outlineVariant};
        }
        if (variant === "elevated") {
            return {
                ...base,
                /*
                 * MD3 Elevated card = surfaceContainerLow + 投影。
                 *
                 * 为什么不用 elevation：
                 *   Android 的 elevation 阴影轮廓来自 view 的 outline，
                 *   而 RN 在 borderRadius + elevation 同时存在时，
                 *   阴影常常按矩形绘制 → 圆角卡片上会露出一圈直角阴影（实测反馈）。
                 *
                 * 改用 overflow:hidden + shadow*：
                 *   overflow:hidden 会让 Android 用圆角作为 outline，
                 *   阴影随之变成圆角；同时不影响 elevation 阴影在 view 外绘制。
                 * 底色仍保持 surfaceContainerLow，与 filled(surfaceContainerHighest) 区分。
                 */
                backgroundColor: scheme.surfaceContainerLow,
                overflow: "hidden" as const,
                elevation: 2,
                shadowColor: scheme.shadow,
                shadowOpacity: 0.14,
                shadowRadius: 10,
                shadowOffset: {width: 0, height: 3},
            };
        }
        // filled：默认用 Low 层，带强调色时混入 8% 让分区可辨
        /*
         * MD3 Filled card 应当用 surfaceContainerHighest。
         * 以前这里和 elevated 都用 Low，两者底色完全相同，
         * 用户切「卡片风格」时看不出任何区别（实测反馈）。
         */
        return {
            ...base,
            backgroundColor: props.color
                ? withTint(scheme.surfaceContainerHighest, accent, 0.08)
                : scheme.surfaceContainerHighest,
        };
    }, [props.variant, props.color, props.disableOpacityBg, scheme, accent, userCardStyle, radiusScale]);

    const titleColor = props.titleColor ?? scheme.onSurfaceVariant;

    return (
        <View {...props} style={[containerStyle, props.style]}>
            {props.title && (
                <View style={styles.titleContainer}>
                    <UnText
                        variant={props.titleStyle ? undefined : "labelLarge"}
                        color={titleColor}
                        style={props.titleStyle}>
                        {props.title}
                    </UnText>
                </View>
            )}
            {props.children}
        </View>
    );
}

/** 在底色上叠一层强调色，返回 rgb 字符串 */
function withTint(base: string, tint: string, ratio: number): string {
    const toRgb = (v: string): [number, number, number] => {
        if (v.startsWith("rgb")) {
            const m = v.match(/\d+/g) || [];
            return [Number(m[0] ?? 0), Number(m[1] ?? 0), Number(m[2] ?? 0)];
        }
        const h = v.startsWith("#") ? v : "#" + v;
        return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
    };
    try {
        const [r1, g1, b1] = toRgb(base);
        const [r2, g2, b2] = toRgb(tint);
        const mix = (a: number, b: number) => Math.round(a * (1 - ratio) + b * ratio);
        return `rgb(${mix(r1, r2)}, ${mix(g1, g2)}, ${mix(b1, b2)})`;
    } catch {
        return base;
    }
}

const styles = StyleSheet.create({
    titleContainer: {
        paddingHorizontal: spacing.sm,
        paddingTop: spacing.xs,
        paddingBottom: spacing.xs,
    },
});
