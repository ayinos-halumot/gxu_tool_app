import {createTheme, CreateThemeOptions} from "@rneui/themed";
import {IUserConfig, IUserTheme} from "@/type/IUserConfig.ts";
import {deepMerge} from "@/utils/objectUtils.ts";
import {ColorSchemeName} from "react-native";

export const theme = createTheme({
    components: {
        Divider: {
            style: {
                marginVertical: 10,
            },
            // 必须给淡色：rneui 的默认分隔线颜色在自定义主题下会变成亮白，出现"大白条"
            color: "#8a94a0",
        },
        Slider: {
            style: {
                flex: 1,
            },
            thumbStyle: {
                height: 20,
                width: 20,
                backgroundColor: "gray",
            },
        },
        Text: {
            style: {
                fontSize: 12,
            },
        },
    },
});

export const DefaultUserTheme: IUserTheme = {
    bgUrl: "",
    bgOpacity: 100,
    ripple: {
        color: "gray",
    },
    primaryColor: "#48A6EF",
};

export function generateUiTheme(config: IUserConfig, colorScheme: ColorSchemeName): CreateThemeOptions {
    const primaryColor = config.theme?.primaryColor ?? "#48A6EF";
    return deepMerge<CreateThemeOptions, CreateThemeOptions>(theme, {
        mode: colorScheme ?? "light",
        lightColors: {
            primary: primaryColor,
            greyOutline: "pink",
        },
        darkColors: {
            primary: primaryColor,
            greyOutline: "pink",
        },
        components: {
            Divider: {
                color: theme.lightColors?.grey3,
            },
        },
    });
}
