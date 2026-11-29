import {StyleSheet, View, ViewProps} from "react-native";
import {useTheme} from "@rneui/themed";
import {Color} from "@/shared/color.ts";
import {UnText, UnTextProps} from "@/components/un-ui/UnText.tsx";
import {useUserConfig} from "@/hooks/useUserConfig.ts";
import {LiquidGlassView} from "react-native-liquid-glassmorphism";
import {getGlassCapability} from "@/shared/glass.ts";

export interface UnCardProps extends ViewProps {
    color?: "primary" | "success" | "secondary" | "warning" | "error" | string;
    disableOpacityBg?: boolean;

    title?: string;
    titleColor?: string;
    titleStyle?: UnTextProps["style"];
    /** 关掉真玻璃，退回静态半透明（极少数场景用） */
    noGlass?: boolean;
}

/**
 * 卡片
 *
 * 玻璃策略：默认用库的 cardOverMedia 预设（真玻璃：模糊+折射+可读性垫底）。
 * 实测每屏最多 3 张（多数页面 1 张），远低于库作者说明的「同屏 10 个是真玻璃上限」，
 * 所以这里可以放心用真玻璃；超过 10 个的场景（长列表）请改用静态样式，不要开 noGlass。
 */
export function UnCard(props: UnCardProps) {
    const {theme} = useTheme();
    const {store} = useUserConfig();
    const bgOpacity = store(s => s.theme.bgOpacity);
    /** 液态玻璃外观参数（用户可调） */
    const glass = store(s => s.glass);
    const {color, disableOpacityBg, title, titleColor, titleStyle, style: styleProp, children, noGlass, ...rest} = props;

    const mainColor = ["primary", "success", "secondary", "warning", "error", undefined].includes(color)
        ? theme.colors[color ?? "primary"]
        : color;

    const useRealGlass = !noGlass && glass.enabled && getGlassCapability().useRealGlass;

    const style = StyleSheet.create({
        /** 静态兜底：真玻璃不可用或被关掉时用 */
        staticCard: {
            backgroundColor: Color.mix(
                theme.mode === "light" ? "#ffffff" : "#232a33",
                theme.colors.primary,
                0.06,
            ).setAlpha(
                theme.mode === "dark"
                    ? 0.88 + (0.1 * bgOpacity) / 100
                    : 0.5 + (0.34 * bgOpacity) / 100,
            ).rgbaString,
            borderWidth: 1,
            borderColor: theme.mode === "light" ? "rgba(255,255,255,0.66)" : "rgba(255,255,255,0.14)",
            shadowColor: "#0a1520",
            shadowOpacity: theme.mode === "light" ? 0.1 : 0.34,
            shadowRadius: 16,
            shadowOffset: {width: 0, height: 7},
            elevation: 4,
        },
        /** 真玻璃的公共几何（圆角、内边距、裁剪） */
        glassCard: {
            borderRadius: 18,
            overflow: "hidden",
        },
        inner: {
            padding: 12,
        },
        titleContainer: {
            paddingHorizontal: 8,
            marginBottom: 8,
        },
    });

    const content = (
        <>
            {title && (
                <View style={style.titleContainer}>
                    <UnText
                        h4={!titleStyle}
                        color={titleColor ?? Color.mix(mainColor, theme.colors.black, 0.4).rgbaString}
                        style={titleStyle}>
                        {title}
                    </UnText>
                </View>
            )}
            {children}
        </>
    );

    if (useRealGlass) {
        return (
            <LiquidGlassView
                preset="cardOverMedia"
                intensity={glass.intensity}
                legibilityFloor={glass.legibility}
                edgeReflectionStrength={glass.edgeReflection}
                {...rest}
                style={[styleProp, style.glassCard]}>
                <View style={style.inner}>{content}</View>
            </LiquidGlassView>
        );
    }

    return (
        <View {...rest} style={[styleProp, style.staticCard, style.glassCard]}>
            <View style={style.inner}>{content}</View>
        </View>
    );
}
