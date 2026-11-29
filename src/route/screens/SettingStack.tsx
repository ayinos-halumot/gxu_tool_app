import React, {lazy} from "react";
import {createNativeStackNavigator} from "@react-navigation/native-stack";
import {Color} from "@/shared/color.ts";
import {Button, useTheme} from "@rneui/themed";
import {useNavigation} from "@react-navigation/native";
import {useWebView} from "@/hooks/app.ts";
import {useUserConfig} from "@/hooks/useUserConfig.ts";
import {LiquidGlassView} from "react-native-liquid-glassmorphism";
import {glassProps, useGlassParams} from "@/hooks/useGlassParams.ts";

const Stack = createNativeStackNavigator();

export function SettingStack() {
    const {theme} = useTheme();
    const headerGlass = glassProps(useGlassParams("header"));
    const {store} = useUserConfig();
    const bgOpacity = store(s => s.theme.bgOpacity);
    const navigation = useNavigation();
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
        <Stack.Navigator
            initialRouteName="settingIndex"
            screenOptions={{
                headerShadowVisible: false,
                /* 顶栏背景交给库的玻璃（官方 frosted glass navigation bar recipe） */
                headerStyle: {backgroundColor: "transparent"},
                headerBackground: () => <LiquidGlassView {...headerGlass} style={{flex: 1}} />,
                contentStyle: {
                    backgroundColor: Color(theme.colors.background).setAlpha(
                        ((theme.mode === "dark" ? 0.5 : 0.6) * bgOpacity) / 100,
                    ).rgbaString,
                },
                animation: "fade",
                animationDuration: 100,
                headerRight: headerRightEle,
            }}>
            <Stack.Screen
                name="settingIndex"
                component={lazy(() =>
                    import("@/screens/setting/SettingIndex.tsx").then(m => ({default: m.SettingIndex})),
                )}
                options={{
                    title: "工具箱设置",
                    contentStyle: {
                        backgroundColor: "transparent",
                    },
                }}
            />
            <Stack.Screen
                name="appearance"
                component={lazy(() => import("@/screens/setting/AppearanceScreen.tsx").then(m => ({default: m.AppearanceScreen})))}
                options={{title: "主题与外观"}}
            />
            <Stack.Screen
                name="glassSettings"
                component={lazy(() =>
                    import("@/screens/setting/GlassSettingsScreen.tsx").then(m => ({default: m.GlassSettingsScreen}))
                )}
                options={{title: "液态玻璃"}}
            />
            <Stack.Screen
                name="glassParams"
                options={{title: "参数调节"}}>
                {props => {
                    const kind = ((props.route.params as any)?.kind ?? "card") as "tabBar" | "card" | "header" | "courseItem";
                    const Screen = lazy(() =>
                        import("@/screens/setting/GlassParamsScreen.tsx").then(m => ({default: m.GlassParamsScreen})),
                    );
                    return <Screen kind={kind} />;
                }}
            </Stack.Screen>
            <Stack.Screen
                name="userPreferenceSetting"
                component={lazy(() =>
                    import("@/screens/setting/account/preference/UserPreferenceSettingIndex.tsx").then(m => ({
                        default: m.UserPreferenceSettingIndex,
                    })),
                )}
                options={{
                    title: "偏好设置",
                    headerStyle: {
                        backgroundColor: Color(theme.colors.background).setAlpha(
                            ((theme.mode === "dark" ? 0.5 : 0.4) * bgOpacity) / 100,
                        ).rgbaString,
                    },
                    contentStyle: {
                        backgroundColor: "transparent",
                    },
                }}
            />

            {/*  账号相关  */}
            <Stack.Screen
                name="personalInfo"
                component={lazy(() =>
                    import("@/features/personalInfo/screen/PersonalInfo.tsx").then(m => ({default: m.PersonalInfo})),
                )}
                options={{title: "查看个人信息"}}
            />
            <Stack.Screen
                name="jwAccount"
                component={lazy(() =>
                    import("@/screens/setting/account/JWAccountScreen.tsx").then(m => ({default: m.JWAccountScreen})),
                )}
                options={{title: "登录教务系统"}}
            />
            <Stack.Screen
                name="authAccount"
                component={lazy(() =>
                    import("@/screens/setting/account/AuthAccountScreen.tsx").then(m => ({
                        default: m.AuthAccountScreen,
                    })),
                )}
                options={{title: "统一认证系统账号设置"}}
            />
            <Stack.Screen
                name="attendanceSystemAccount"
                component={lazy(() =>
                    import("@/screens/setting/account/AttendanceSystemAccountScreen.tsx").then(m => ({
                        default: m.AttendanceSystemAccountScreen,
                    })),
                )}
                options={{title: "考勤系统账号设置"}}
            />

            {/*  偏好设置  */}
            <Stack.Screen
                name="CourseItemDetailSetting"
                component={lazy(() =>
                    import("@/screens/setting/account/preference/CourseItemDetailSettingScreen.tsx").then(m => ({
                        default: m.CourseItemDetailSettingScreen,
                    })),
                )}
                options={{title: "课程元素详情显示"}}
            />
            <Stack.Screen
                name="versionList"
                component={lazy(() =>
                    import("@/screens/setting/VersionListScreen.tsx").then(m => ({
                        default: m.VersionListScreen,
                    })),
                )}
                options={{
                    title: "软件版本",
                    headerStyle: {
                        backgroundColor: Color(theme.colors.background).setAlpha(
                            ((theme.mode === "dark" ? 0.5 : 0.4) * bgOpacity) / 100,
                        ).rgbaString,
                    },
                    contentStyle: {backgroundColor: "transparent"},
                }}
            />
            <Stack.Screen
                name="otaList"
                component={lazy(() =>
                    import("@/screens/setting/OTAListScreen.tsx").then(m => ({
                        default: m.OTAListScreen,
                    })),
                )}
                options={{
                    title: "代码版本",
                    headerStyle: {
                        backgroundColor: Color(theme.colors.background).setAlpha(
                            ((theme.mode === "dark" ? 0.5 : 0.4) * bgOpacity) / 100,
                        ).rgbaString,
                    },
                    contentStyle: {backgroundColor: "transparent"},
                }}
            />
        </Stack.Navigator>
    );
}
