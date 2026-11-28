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
import {View} from "react-native";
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
              不铺全页磨砂：参考效果里壁纸是「清晰可见」的，只靠卡片自身的半透明
              和顶/底两端的磨砂来分层。整页模糊会把壁纸糊成一片灰，反而失去玻璃意义。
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
                        // 背景设透明，让下层磨砂底透出来（磨砂底已在 Navigator 外层铺好）。
                        paddingBottom: 132,
                        backgroundColor: "transparent",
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
