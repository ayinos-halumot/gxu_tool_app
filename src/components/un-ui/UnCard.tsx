import {StyleSheet, View, ViewProps} from "react-native";
import {useTheme} from "@rneui/themed";
import {Color} from "@/shared/color.ts";
import {UnText, UnTextProps} from "@/components/un-ui/UnText.tsx";
import {LiquidGlassView} from "react-native-liquid-glassmorphism";
import {glassProps, useGlassParams} from "@/hooks/useGlassParams.ts";

export interface UnCardProps extends ViewProps {
    color?: "primary" | "success" | "secondary" | "warning" | "error" | string;
    disableOpacityBg?: boolean;

    title?: string;
    titleColor?: string;
    titleStyle?: UnTextProps["style"];
}

/**
 * 卡片
 *
 * 完全使用库的玻璃：variant="regular" + borderRadius，不传 tintColor、不调强度。
 * 布局（padding / 圆角）沿用原始版的值，只把背景换成玻璃。
 */
export function UnCard(props: UnCardProps) {
    const {theme} = useTheme();
    const glass = glassProps(useGlassParams("card"));
    const {color, disableOpacityBg, title, titleColor, titleStyle, style: styleProp, children, ...rest} = props;

    const mainColor = ["primary", "success", "secondary", "warning", "error", undefined].includes(color)
        ? (theme.colors as any)[color ?? "primary"]
        : color;

    const styles = StyleSheet.create({
        glass: {
            /* 用库为「照片上的卡片」调好的预设：clear 变体，比 regular 通透得多 */
            padding: 8,
            overflow: "hidden",
        },
        titleContainer: {
            paddingHorizontal: 8,
            marginBottom: 8,
        },
    });

    return (
        <LiquidGlassView {...glass} {...rest} style={[styleProp, styles.glass]}>
            {title && (
                <View style={styles.titleContainer}>
                    <UnText
                        h4={!titleStyle}
                        color={titleColor ?? Color.mix(mainColor, theme.colors.black, 0.4).rgbaString}
                        style={titleStyle}>
                        {title}
                    </UnText>
                </View>
            )}
            {children}
        </LiquidGlassView>
    );
}
