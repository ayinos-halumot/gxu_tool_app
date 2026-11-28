import React from "react";
import {Picker, PickerProps} from "@react-native-picker/picker";
import {useTheme} from "@rneui/themed";

/**
 * 下拉选择器
 *
 * 作用：统一 Picker 的正文色与下拉箭头色，跟随深浅色主题。
 *
 * 修改注意：正文色必须用 theme.colors.grey0（映射为 MD3 onSurface）；
 *          旧实现写死 black，深色模式下不可读。
 */
export function UnPicker<T>(props: PickerProps<T>) {
    const {theme} = useTheme();
    return (
        <Picker
            {...props}
            mode="dropdown"
            dropdownIconColor={theme.colors.grey1}
            style={[{color: theme.colors.grey0}, props.style]}
        />
    );
}
