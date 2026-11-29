import {createBottomTabNavigator} from "@react-navigation/bottom-tabs";
import {Icon} from "@/components/un-ui/Icon.tsx";
import {SettingStack} from "@/route/screens/SettingStack.tsx";
import {ToolboxStack} from "@/route/screens/ToolboxStack.tsx";
import {useTheme} from "react-native-paper";
import {HomeStack} from "@/route/screens/HomeStack.tsx";
import {useWebView} from "@/hooks/app.ts";
import {radius, spacing, typography} from "@/shared/md3.ts";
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
    /*
     * 颜色一律取 Paper 的 MD3 主题（seed 是用户自选主题色），
     * 不再用 bgOpacity 把顶栏/底栏做成半透明 —— 那会让内容压在壁纸上、对比度不足。
     */
    const {colors} = useTheme();
    const {openInJw} = useWebView();

    /** 顶栏右侧「打开教务」 */
    const headerRightEle = () => (
        <Pressable
            onPress={() => openInJw("/xtgl/index_initMenu.html")}
            style={({pressed}) => ({
                marginRight: spacing.md,
                paddingHorizontal: spacing.md,
                paddingVertical: spacing.xs,
                borderRadius: radius.full,
                backgroundColor: pressed ? colors.surfaceVariant : "transparent",
            })}>
            <Text style={{color: colors.primary, fontSize: typography.labelLarge.fontSize, fontWeight: "600"}}>
                打开教务
            </Text>
        </Pressable>
    );

    /** MD3 导航图标：选中时套一个 secondaryContainer 胶囊指示器 */
    const tabIcon = (name: Parameters<typeof Icon>[0]["name"]) => ({focused, color}: {focused: boolean; color: string}) => (
        <View
            style={[
                styles.indicator,
                {backgroundColor: focused ? colors.secondaryContainer : "transparent"},
            ]}>
            <Icon name={name as any} color={color} size={24} />
        </View>
    );

    return (
        <Tab.Navigator
            screenOptions={{
                headerShadowVisible: false,
                headerStyle: {
                    backgroundColor: colors.surface,
                },
                headerTitleStyle: {
                    fontSize: typography.titleMedium.fontSize,
                    fontWeight: "600",
                    color: colors.onSurface,
                },
                headerRightContainerStyle: {paddingRight: 0},
                // MD3 标准 NavigationBar 样式
                tabBarStyle: {
                    backgroundColor: colors.surface,
                    borderTopColor: colors.outlineVariant,
                    borderTopWidth: StyleSheet.hairlineWidth,
                    height: 80,
                    paddingTop: 8,
                    paddingBottom: 14,
                    elevation: 0,
                },
                tabBarActiveTintColor: colors.onSecondaryContainer,
                tabBarInactiveTintColor: colors.onSurfaceVariant,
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
