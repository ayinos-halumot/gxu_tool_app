import React from "react";
import {StyleProp, StyleSheet, View, ViewStyle} from "react-native";
import {BottomSheet, BottomSheetProps, useTheme} from "@rneui/themed";
import {Color} from "@/shared/color";
import {LiquidGlassView} from "react-native-liquid-glassmorphism";
import {getGlassCapability} from "@/shared/glass.ts";

export interface UnBottomSheetProps extends Omit<BottomSheetProps, "containerStyle"> {
    containerStyle?: StyleProp<ViewStyle>;
    useDefaultContainer?: boolean;
    sheetStyle?: BottomSheetProps["containerStyle"];
}

const styles = StyleSheet.create({
    glassSheet: {
        borderTopLeftRadius: 28,
        borderTopRightRadius: 28,
        overflow: "hidden",
        padding: 14,
    },
});

export function UnBottomSheet(props: React.PropsWithChildren<UnBottomSheetProps>) {
    const {containerStyle, sheetStyle, useDefaultContainer = true, children, ...rest} = props;
    const {theme} = useTheme();

    /**
     * 弹层容器：静态玻璃
     *
     * 说明：这里不能用真玻璃（LiquidGlassView）——弹层跑在 RN 的 Modal 独立窗口里，
     * 截不到它背后主窗口的画面，会退化成一块实心板。所以用「半透明 + 顶部亮边 + 投影」近似。
     */
    const defaultContainerStyle = {
        backgroundColor:
            theme.mode === "light" ? "rgba(255,255,255,0.86)" : "rgba(20,26,34,0.90)",
        borderTopLeftRadius: 26,
        borderTopRightRadius: 26,
        borderTopWidth: 1,
        borderColor: theme.mode === "light" ? "rgba(255,255,255,0.95)" : "rgba(255,255,255,0.18)",
        padding: "2.5%",
        shadowColor: "#050b12",
        shadowOpacity: 0.28,
        shadowRadius: 24,
        shadowOffset: {width: 0, height: -6},
        elevation: 16,
    };

    return (
        <BottomSheet {...rest} containerStyle={sheetStyle}>
            {/*
              弹层**不用**真玻璃：
              它跑在 RN 的 Modal 独立窗口里，LiquidGlassView 截不到主窗口画面，
              只会退化成一块泥灰板 —— 灰底 + 灰字 = 完全看不清。
              所以固定用白色半透明容器，保证文字可读。
            */}
            <View
                style={
                    useDefaultContainer
                        ? ([defaultContainerStyle, containerStyle] as StyleProp<ViewStyle>)
                        : containerStyle
                }>
                {children}
            </View>
        </BottomSheet>
    );
}
