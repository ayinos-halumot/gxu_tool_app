import {createBottomTabNavigator} from "@react-navigation/bottom-tabs";
import {Icon} from "@/components/un-ui/Icon.tsx";
import {SettingStack} from "@/route/screens/SettingStack.tsx";
import {ToolboxStack} from "@/route/screens/ToolboxStack.tsx";
import {useTheme} from "@rneui/themed";
import {HomeStack} from "@/route/screens/HomeStack.tsx";
import {useWebView} from "@/hooks/app.ts";
import {FloatingTabBar} from "@/components/app/FloatingTabBar.tsx";
import {radius, spacing, typography} from "@/shared/md3.ts";
import {Pressable, Text} from "react-native";
import {Color} from "@/shared/color.ts";
import {useUserConfig} from "@/hooks/useUserConfig.ts";

const Tab = createBottomTabNavigator();

export default function MainTab() {
    const {theme} = useTheme();
    const {store} = useUserConfig();
    const bgOpacity = store(s => s.theme.bgOpacity);
    const {openInJw} = useWebView();

    /** 顶栏右侧「打开教务」：MD3 文字按钮，按下有 state layer */
    const headerRightEle = () => (
        <Pressable
            onPress={() => openInJw("/xtgl/index_initMenu.html")}
            style={({pressed}) => ({
                marginRight: spacing.md,
                paddingHorizontal: spacing.md,
                paddingVertical: spacing.xs,
                borderRadius: radius.full,
                backgroundColor: pressed ? "rgba(72,166,239,0.12)" : "transparent",
            })}>
            <Text
                style={{
                    color: theme.colors.primary,
                    fontSize: typography.labelLarge.fontSize,
                    fontWeight: "600",
                }}>
                打开教务
            </Text>
        </Pressable>
    );

    return (
        <Tab.Navigator
            tabBar={props => <FloatingTabBar {...props} />}
            screenOptions={{
                headerShadowVisible: false,
                headerStyle: {
                    // 顶栏保留底色，但跟随「背景蒙版相对透明度」，让壁纸在顶栏下也能透出一点
                    backgroundColor: Color(theme.colors.background).setAlpha(
                        ((theme.mode === "dark" ? 0.7 : 0.9) * bgOpacity) / 100,
                    ).rgbaString,
                },
                headerTitleStyle: {
                    fontSize: typography.titleMedium.fontSize,
                    fontWeight: "600",
                    color: theme.colors.grey0,
                },
                headerRightContainerStyle: {paddingRight: 0},
                // 底栏是悬浮的，内容要向下延伸到栏下方，所以给 scene 补底部留白。
                // 背景必须是透明的：壁纸在 Root 的 ImageBackground 上，
                // 这里再铺一层不透明底色会把壁纸整层盖掉（背景图「设置了但不显示」就是这个原因）。
                sceneStyle: {
                    backgroundColor: "transparent",
                    paddingBottom: 96,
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
    );
}
