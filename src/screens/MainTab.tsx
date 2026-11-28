import {createBottomTabNavigator} from "@react-navigation/bottom-tabs";
import {Icon} from "@/components/un-ui/Icon.tsx";
import {SettingStack} from "@/route/screens/SettingStack.tsx";
import {ToolboxStack} from "@/route/screens/ToolboxStack.tsx";
import {useTheme} from "@rneui/themed";
import {HomeStack} from "@/route/screens/HomeStack.tsx";
import {useWebView} from "@/hooks/app.ts";
import {buildScheme, radius, spacing, typography} from "@/shared/md3.ts";
import {Pressable, StyleSheet, Text, View} from "react-native";
import {Color} from "@/shared/color.ts";
import {useUserConfig} from "@/hooks/useUserConfig.ts";

const Tab = createBottomTabNavigator();

/**
 * 主框架底部导航
 *
 * 采用标准 MD3 NavigationBar：贴底、surface 底色、选中项有一个
 * secondaryContainer 胶囊指示器包住图标（这是 MD3 官方导航栏的标志）。
 * 不再使用之前的悬浮玻璃胶囊底栏。
 */
export default function MainTab() {
    const {theme} = useTheme();
    const {store} = useUserConfig();
    const bgOpacity = store(s => s.theme.bgOpacity);
    const {openInJw} = useWebView();
    const scheme = buildScheme(theme.colors.primary, theme.mode === "dark" ? "dark" : "light");

    /** 顶栏右侧「打开教务」 */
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
            <Text style={{color: theme.colors.primary, fontSize: typography.labelLarge.fontSize, fontWeight: "600"}}>
                打开教务
            </Text>
        </Pressable>
    );

    /** MD3 导航图标：选中时套一个 secondaryContainer 胶囊指示器 */
    const tabIcon = (name: string) => ({focused, color}: {focused: boolean; color: string}) => (
        <View
            style={[
                styles.indicator,
                {backgroundColor: focused ? scheme.secondaryContainer : "transparent"},
            ]}>
            <Icon name={name} color={color} size={24} />
        </View>
    );

    return (
        <Tab.Navigator
            screenOptions={{
                headerShadowVisible: false,
                headerStyle: {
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
                // MD3 标准 NavigationBar 样式
                tabBarStyle: {
                    backgroundColor: scheme.surface,
                    borderTopColor: scheme.outlineVariant,
                    borderTopWidth: StyleSheet.hairlineWidth,
                    height: 80,
                    paddingTop: 8,
                    paddingBottom: 14,
                    elevation: 0,
                },
                tabBarActiveTintColor: scheme.onSecondaryContainer,
                tabBarInactiveTintColor: scheme.onSurfaceVariant,
                tabBarLabelStyle: {
                    fontSize: typography.labelMedium.fontSize,
                    fontWeight: "600",
                    letterSpacing: 0.2,
                },
                sceneStyle: {
                    backgroundColor: "transparent",
                },
                headerRight: headerRightEle,
            }}>
            <Tab.Screen
                name="home"
                options={{headerShown: false, title: "首页", tabBarIcon: tabIcon("home")}}
                component={HomeStack}
            />
            <Tab.Screen
                name="tool"
                options={{headerShown: false, title: "工具箱", tabBarIcon: tabIcon("toolbox")}}
                component={ToolboxStack}
            />
            <Tab.Screen
                name="setting"
                options={{headerShown: false, title: "设置", tabBarIcon: tabIcon("cog")}}
                component={SettingStack}
            />
        </Tab.Navigator>
    );
}

const styles = StyleSheet.create({
    indicator: {
        minWidth: 64,
        height: 32,
        borderRadius: 16,
        alignItems: "center",
        justifyContent: "center",
    },
});
