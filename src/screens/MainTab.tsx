import {createBottomTabNavigator} from "@react-navigation/bottom-tabs";
import {Icon} from "@/components/un-ui/Icon.tsx";
import {SettingStack} from "@/route/screens/SettingStack.tsx";
import {ToolboxStack} from "@/route/screens/ToolboxStack.tsx";
import {Color} from "@/shared/color.ts";
import {Button, useTheme} from "@rneui/themed";
import {HomeStack} from "@/route/screens/HomeStack.tsx";
import {useWebView} from "@/hooks/app.ts";
import {useUserConfig} from "@/hooks/useUserConfig.ts";
import {LiquidTabBar} from "@/components/app/LiquidTabBar.tsx";
import {ScrollEdgeBlurView} from "react-native-liquid-glassmorphism";
import {useSafeAreaInsets} from "react-native-safe-area-context";
import {View} from "react-native";
import React from "react";

const Tab = createBottomTabNavigator();

/**
 * 顶部渐进模糊层
 *
 * 作用：盖在所有页面最上方，让内容（以及顶栏区域）在顶部逐渐模糊淡出，
 *      替代原来那块实色顶栏，消除"顶栏与内容割裂"的观感。
 *
 * 为什么放在 MainTab 最外层：三个 Stack 的 header 都已透明化，
 * 这样一层就能覆盖全部 Tab 的顶部，不用每个页面各加一份。
 *
 * 修改注意：高度 = 状态栏 + 顶栏高度 + 一点余量，改顶栏高度时同步调整。
 */
function TopEdgeBlur() {
    const insets = useSafeAreaInsets();
    return (
        <ScrollEdgeBlurView
            edge="top"
            maxBlurRadius={22}
            falloff={0.85}
            pointerEvents="none"
            style={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                height: insets.top + 76,
            }}
        />
    );
}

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
        <View style={{flex: 1}}>
            <Tab.Navigator
                tabBar={props => <LiquidTabBar {...props} />}
                screenOptions={{
                    headerShadowVisible: false,
                    tabBarActiveTintColor: theme.colors.primary,
                    headerStyle: {
                        backgroundColor: "transparent",
                    },
                    sceneStyle: {
                        backgroundColor: Color.mix(theme.colors.background, theme.colors.primary, 0.2).setAlpha(
                            ((theme.mode === "dark" ? 0.8 : 0.4) * bgOpacity) / 100,
                        ).rgbaString,
                        // 底栏改成悬浮玻璃层后不再占据布局高度，内容需要让出底部空间
                        paddingBottom: 92,
                    },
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
            <TopEdgeBlur />
        </View>
    );
}
