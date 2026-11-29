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
import {StyleSheet} from "react-native";

const Tab = createBottomTabNavigator();

export default function MainTab() {
    const {theme} = useTheme();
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
                tabBarStyle: {
                    position: "absolute",
                    backgroundColor: "transparent",
                    borderTopWidth: 0,
                    elevation: 0,
                    shadowOpacity: 0,
                },
                tabBarBackground: () => (
                    <LiquidGlassView preset="floatingTabBar" style={StyleSheet.absoluteFill} />
                ),
                headerRight: headerRightEle,
            }}>
            <Tab.Screen
                name="home"
                options={{
                    headerShown: false,
                    title: "首页",
                    tabBarIcon: props => Icon({name: "home", ...props}),
                }}
                component={HomeStack}
            />
            <Tab.Screen
                name="tool"
                options={{
                    headerShown: false,
                    title: "工具箱",
                    tabBarIcon: props => Icon({name: "toolbox", ...props}),
                }}
                component={ToolboxStack}
            />
            <Tab.Screen
                name="setting"
                options={{
                    title: "设置",
                    headerShown: false,
                    tabBarIcon: props => Icon({name: "cog", ...props}),
                }}
                component={SettingStack}
            />
        </Tab.Navigator>
    );
}
