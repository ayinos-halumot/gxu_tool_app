import {RefreshControl, RefreshControlProps} from "react-native";
import {useTheme} from "@rneui/themed";

/**
 * 下拉刷新控件
 *
 * 作用：统一刷新指示器的主色与背景，跟随 MD3 主题色板。
 *
 * 修改注意：颜色一律取自 theme.colors（已由 theme.ts 映射成 MD3 色板），不要写死色值。
 */
export function UnRefreshControl(props: RefreshControlProps) {
    const {theme} = useTheme();
    return (
        <RefreshControl
            colors={[theme.colors.primary]}
            progressBackgroundColor={theme.colors.grey5}
            tintColor={theme.colors.primary}
            {...props}
        />
    );
}
