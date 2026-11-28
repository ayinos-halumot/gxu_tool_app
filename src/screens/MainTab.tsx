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
import {StyleSheet, View} from "react-native";
import {BlurView} from "@react-native-community/blur";
import {glassTokens} from "@/shared/glass.ts";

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
        <View style={{flex: 1}}>
            {/*
              注意：这里曾经铺过一张整页磨砂底，结果深色壁纸下整页发灰、卡片发蓝、字看不清。
              正确做法是「内容区用高不透明表面色保证可读，只有顶栏/底栏做玻璃」，
              所以整页磨砂已经去掉，改由 sceneStyle 给一个接近不透明的底色。
            */}
            <Tab.Navigator
                tabBar={props => <LiquidTabBar {...props} />}
                screenOptions={{
                    headerShadowVisible: false,
                    tabBarActiveTintColor: theme.colors.primary,
                    headerStyle: {
                        backgroundColor: "transparent",
                    },
                    sceneStyle: {
                        // 底栏是悬浮层，内容需让出底部空间，避免最后一屏被挡。
                        // 内容区用 0.94 不透明表面色：可读性优先，壁纸从顶栏/底栏的玻璃里透出就够了。
                        paddingBottom: 96,
                        backgroundColor: theme.mode === "dark" ? "rgba(16,19,23,0.94)" : "rgba(249,250,252,0.94)",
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
        </View>
    );
}
