import React from "react";
import {StyleProp, View, ViewStyle} from "react-native";
import {BottomSheet, BottomSheetProps, useTheme} from "@rneui/themed";
import {buildScheme, radius, spacing} from "@/shared/md3.ts";

export interface UnBottomSheetProps extends Omit<BottomSheetProps, "containerStyle"> {
    containerStyle?: StyleProp<ViewStyle>;
    useDefaultContainer?: boolean;
    sheetStyle?: BottomSheetProps["containerStyle"];
}

/**
 * 底部弹层
 *
 * 作用：统一弹层容器的圆角、底色与内边距，跟随 MD3 表面层级。
 *
 * 修改注意：
 *   1. 底色用 surfaceContainerLow（MD3 弹层用低层表面）；
 *   2. 顶部圆角走 radius.xl（24），是 MD3 弹层规范值。
 */
export function UnBottomSheet(props: React.PropsWithChildren<UnBottomSheetProps>) {
    const {containerStyle, sheetStyle, useDefaultContainer = true, children, ...rest} = props;
    const {theme} = useTheme();
    const scheme = buildScheme(theme.colors.primary, theme.mode === "dark" ? "dark" : "light");

    const defaultContainerStyle = {
        backgroundColor: scheme.surfaceContainerLow,
        borderTopLeftRadius: radius.xl,
        borderTopRightRadius: radius.xl,
        padding: spacing.md,
    };

    return (
        <BottomSheet {...rest} containerStyle={sheetStyle}>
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
