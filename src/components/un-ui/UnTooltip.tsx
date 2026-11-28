import {TooltipProps} from "@rneui/base";
import React, {useState} from "react";
import {Tooltip, useTheme} from "@rneui/themed";
import {UnPressable} from "@/components/un-ui";
import {buildScheme, radius, spacing} from "@/shared/md3.ts";

/**
 * 气泡提示
 *
 * 作用：统一 Tooltip 的底色、强调色与圆角，跟随 MD3 色板。
 *
 * 修改注意：
 *   1. 底色用 inverseSurface（MD3 规范中 Tooltip 即反色表面）；
 *   2. 圆角走 radius.sm，不要写死数字。
 */
export function UnTooltip(props: React.PropsWithChildren<TooltipProps>) {
    const [open, setOpen] = useState(props.visible ?? false);
    const {theme} = useTheme();
    const scheme = buildScheme(theme.colors.primary, theme.mode === "dark" ? "dark" : "light");

    return (
        <Tooltip
            highlightColor={scheme.outlineVariant}
            backgroundColor={scheme.inverseSurface}
            visible={open}
            withPointer={false}
            withOverlay={false}
            containerStyle={{borderRadius: radius.sm, paddingHorizontal: spacing.md}}
            {...props}
            onClose={() => {
                setOpen(false);
                props.onClose?.();
            }}
            onOpen={() => {
                setOpen(true);
                props.onOpen?.();
            }}>
            <UnPressable onPress={() => setOpen(!open)}>{props.children}</UnPressable>
        </Tooltip>
    );
}
