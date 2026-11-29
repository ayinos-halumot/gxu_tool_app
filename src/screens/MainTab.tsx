import {createBottomTabNavigator} from "@react-navigation/bottom-tabs";
import {Icon} from "@/components/un-ui/Icon.tsx";
import {SettingStack} from "@/route/screens/SettingStack.tsx";
import {ToolboxStack} from "@/route/screens/ToolboxStack.tsx";
import {Color} from "@/shared/color.ts";
import {Button, useTheme} from "@rneui/themed";
import {HomeStack} from "@/route/screens/HomeStack.tsx";
import {useWebView} from "@/hooks/app.ts";
import {useUserConfig} from "@/hooks/useUserConfig.ts";
import {LiquidGlassView} from "react-native-liquid-glassmorphism";
import {glassProps, useGlassParams} from "@/hooks/useGlassParams.ts";
import {StyleSheet, View} from "react-native";

const Tab = createBottomTabNavigator();

/**
 * 底栏图标
 *
 * 选中时在图标后面垫一层库的 frosted 预设（霜冻玻璃），未选中什么都不加。
 * 只调用库的 preset，不自己叠底色/遮罩。
 */
const makeTabIcon =
    (name: Parameters<typeof Icon>[0]["name"]) =>
    (props: {focused: boolean; color: string; size: number}) =>
        (
            <View style={{width: 64, height: 34, alignItems: "center", justifyContent: "center"}}>
                {props.focused && (
                    <LiquidGlassView preset="frosted" borderRadius={17} style={StyleSheet.absoluteFill} />
                )}
                {Icon({name: name as any, color: props.color, size: props.size})}
            </View>
        );

export default function MainTab() {
    const {theme} = useTheme();
    const tabGlass = glassProps(useGlassParams("tabBar"));
    const {store} = useUserConfig();
    const bgOpacity = store(s => s.theme.bgOpacity);
    const {openInJw} = useWebView();
    const headerRightEle = () => {
        return (
            <Button
                type="clear"
                containerStyle={{marginRight: 10}}
                onPress={() => {
                    openInJw("/xtgl/index_initMenu.html");
                }}>
                打开教务
            </Button>
        );
    };
    return (
        <Tab.Navigator
            screenOptions={{
                headerShadowVisible: false,
                tabBarActiveTintColor: theme.colors.primary,
                headerStyle: {
                    backgroundColor: Color.mix(theme.colors.background, theme.colors.primary, 0.2).setAlpha(
                        ((theme.mode === "dark" ? 0.5 : 0.4) * bgOpacity) / 100,
                    ).rgbaString,
                },
                sceneStyle: {
                    backgroundColor: Color.mix(theme.colors.background, theme.colors.primary, 0.2).setAlpha(
                        ((theme.mode === "dark" ? 0.8 : 0.4) * bgOpacity) / 100,
                    ).rgbaString,
                },
                /*
                 * 官方 recipe（docs/react-native-glass-tab-bar.md）：
                 * 底栏本身必须透明 + absolute，玻璃放到 tabBarBackground 里，
                 * 并且清掉 borderTopWidth / elevation，否则 Android 的默认阴影会在玻璃上画一条细线。
                 */
                /*
                 * 悬浮玻璃胶囊：
                 *   - tabBarStyle 本身透明、脱离屏幕底边、左右留 20，形成悬浮
                 *   - 玻璃放 tabBarBackground，材质用工具箱卡片的 cardOverMedia（通透）
                 *   - 圆角用库的 borderRadius prop
                 */
                tabBarStyle: {
                    position: "absolute",
                    left: 20,
                    right: 20,
                    bottom: 16,
                    height: 64,
                    borderRadius: tabGlass.borderRadius,
                    backgroundColor: "transparent",
                    borderTopWidth: 0,
                    elevation: 0,
                    shadowOpacity: 0,
                },
                tabBarBackground: () => <LiquidGlassView {...tabGlass} style={StyleSheet.absoluteFill} />,
                headerRight: headerRightEle,
            }}>
            <Tab.Screen
                name="home"
                options={{
                    headerShown: false,
                    title: "首页",
                    tabBarIcon: makeTabIcon("home"),
                }}
                component={HomeStack}
            />
            <Tab.Screen
                name="tool"
                options={{
                    headerShown: false,
                    title: "工具箱",
                    tabBarIcon: makeTabIcon("toolbox"),
                }}
                component={ToolboxStack}
            />
            <Tab.Screen
                name="setting"
                options={{
                    title: "设置",
                    headerShown: false,
                    tabBarIcon: makeTabIcon("cog"),
                }}
                component={SettingStack}
            />
        </Tab.Navigator>
    );
}
