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
         * 用「接近不透明的中性底 + 顶部亮边 + 柔和投影」模拟液态玻璃。
         * 不走真玻璃（每帧截屏），也刻意不透：卡片太透会被深色壁纸染成灰蓝、字看不清，
         * 玻璃感改由顶部亮边和投影交代。
         */
        card: {
            backgroundColor: Color.mix(
                theme.mode === "light" ? "#ffffff" : "#1b1f24",
                theme.colors.primary,
                0.03,
            ).setAlpha(0.86 + (0.12 * bgOpacity) / 100).rgbaString,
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
