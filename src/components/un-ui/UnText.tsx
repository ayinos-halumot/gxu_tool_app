import React from "react";
import {TextProps} from "@rneui/base";
import {Text, useTheme} from "@rneui/themed";
import {TextStyle} from "react-native";
import {TextVariant, typography} from "@/shared/md3.ts";

interface Props {
    size?: TextStyle["fontSize"];
    color?: TextStyle["color"];
    weight?: TextStyle["fontWeight"];
    align?: TextStyle["textAlign"];
    lineHeight?: TextStyle["lineHeight"];
    bold?: boolean;
    /** MD3 字体尺度；不传则沿用调用方自己给的 size/weight */
    variant?: TextVariant;
}

export type UnTextProps = Props & TextProps;

/**
 * 统一文字组件
 *
 * @param variant 传了就用 MD3 字体尺度，否则保持原有 size/weight 行为（兼容旧页面）
 *
 * 修改注意：默认色从纯黑改为 MD3 的 onSurface，深色模式下才不会瞎。
 */
export function UnText(props: UnTextProps) {
    const {theme} = useTheme();
    const {size, color, weight, align, lineHeight, bold, variant, style, ...rest} = props;
    const scale = variant ? typography[variant] : undefined;

    return (
        <Text
            {...rest}
            style={[
                {
                    fontSize: scale ? scale.fontSize : size,
                    lineHeight: scale ? scale.lineHeight : lineHeight,
                    letterSpacing: scale ? scale.letterSpacing : undefined,
                    color: color ?? theme.colors.grey0,
                    fontWeight: bold ? "bold" : scale ? scale.fontWeight : weight,
                    textAlign: align,
                },
                style,
            ]}
        />
    );
}
