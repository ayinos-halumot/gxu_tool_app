import {StyleSheet, View, ViewProps} from "react-native";
import {useTheme} from "@rneui/themed";
import {Color} from "@/shared/color.ts";
import {UnText, UnTextProps} from "@/components/un-ui/UnText.tsx";
import {useUserConfig} from "@/hooks/useUserConfig.ts";

export interface UnCardProps extends ViewProps {
    color?: "primary" | "success" | "secondary" | "warning" | "error" | string;
    disableOpacityBg?: boolean;

    title?: string;
    titleColor?: string;
    titleStyle?: UnTextProps["style"];
}
export function UnCard(props: UnCardProps) {
    const {theme} = useTheme();
    const {store} = useUserConfig();
    const bgOpacity = store(s => s.theme.bgOpacity);

    const mainColor = ["primary", "success", "secondary", "warning", "error", undefined].includes(props.color)
        ? theme.colors[props.color ?? "primary"]
        : props.color;
    const style = StyleSheet.create({
        /**
         * 静态玻璃卡片
         *
         * 按主题分两种策略：
         *   浅色 → 半透明（壁纸明亮，透出来好看）
         *   深色 → 接近不透明（深色壁纸 + 半透明会层层叠暗，内容看不清）
         * 玻璃感由顶部亮边和投影交代，不走真玻璃（每帧截屏会掉帧）。
         */
        card: {
            backgroundColor: Color.mix(
                theme.mode === "light" ? "#ffffff" : "#232a33",
                theme.colors.primary,
                0.06,
            ).setAlpha(
                theme.mode === "dark"
                    ? 0.88 + (0.1 * bgOpacity) / 100 // 深色：几乎不透，保证字看得清
                    : 0.5 + (0.34 * bgOpacity) / 100, // 浅色：半透明，透出壁纸
            ).rgbaString,
            borderRadius: 18,
            padding: 12,
            borderWidth: 1,
            borderColor: theme.mode === "light" ? "rgba(255,255,255,0.66)" : "rgba(255,255,255,0.14)",
            borderTopColor: theme.mode === "light" ? "rgba(255,255,255,0.95)" : "rgba(255,255,255,0.26)",
            shadowColor: "#0a1520",
            shadowOpacity: theme.mode === "light" ? 0.10 : 0.34,
            shadowRadius: 16,
            shadowOffset: {width: 0, height: 7},
            elevation: 4,
            overflow: "hidden",
        },
        titleContainer: {
            paddingHorizontal: 8,
            marginBottom: 8,
        },
    });

    return (
        <View {...props} style={[props.style, style.card]}>
            {props.title && (
                <View style={style.titleContainer}>
                    <UnText
                        h4={!props.titleStyle}
                        color={props.titleColor ?? Color.mix(mainColor, theme.colors.black, 0.4).rgbaString}
                        style={props.titleStyle}>
                        {props.title}
                    </UnText>
                </View>
            )}
            {props.children}
        </View>
    );
}
