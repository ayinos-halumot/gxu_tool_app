import {useTheme} from "@rneui/themed";
import {buildScheme, Md3Scheme} from "@/shared/md3.ts";

/**
 * 从当前 rneui 主题拿到 MD3 色板
 *
 * 作用：md3 组件统一从这里取色，保证跟随用户在设置里选的主色。
 * 修改注意：不要在这里做缓存或派生状态，buildScheme 是纯函数。
 */
export function useMd3Scheme(): Md3Scheme {
    const {theme} = useTheme();
    return buildScheme(theme.colors.primary, theme.mode === "dark" ? "dark" : "light");
}
