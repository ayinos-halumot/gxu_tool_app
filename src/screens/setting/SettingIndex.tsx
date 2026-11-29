import {Button, Switch} from "@rneui/themed";
import Flex from "@/components/un-ui/Flex.tsx";
import moment from "moment/moment";
import {ColorPicker} from "@/components/un-ui/ColorPicker.tsx";
import {launchImageLibrary} from "react-native-image-picker";
import {UnSlider} from "@/components/un-ui/UnSlider.tsx";
import {UnListSection, UnSectionList} from "@/components/un-ui/UnSectionList.tsx";
import {Text, ToastAndroid} from "react-native";
import {useUserConfig} from "@/hooks/useUserConfig.ts";
import {useCourseData} from "@/hooks/useCourseData.ts";
import {Color} from "@/shared/color.ts";
import {getCurrentOTAVersionCode, getCurrentOTAVersionName} from "@/core/ota.ts";
import {apkVersionName, runningOtaCode, runningOtaName} from "@/core/appInfo.ts";

export function SettingIndex() {
    const {store: ucStore} = useUserConfig();
    const {store} = useCourseData();

    const runningOtaLabel = runningOtaName ? `${runningOtaName} (${runningOtaCode})` : "内置";
    const pendingOtaCode = getCurrentOTAVersionCode();
    const pendingOtaLabel =
        pendingOtaCode > 0 && pendingOtaCode !== runningOtaCode
            ? `，已下载 ${getCurrentOTAVersionName() || pendingOtaCode}，重启生效`
            : "";

    function selectBg() {
        launchImageLibrary({
            mediaType: "photo",
        }).then(res => {
            if (!res.didCancel && res.assets && res.assets.length > 0) {
                const s = ucStore.getState();
                ucStore.getState().update("theme", {...s.theme, bgUrl: res.assets[0].uri ?? ""});
                ToastAndroid.show("设置成功", ToastAndroid.SHORT);
            }
        });
    }

    const settingList: UnListSection[] = [
        {
            title: "账号",
            data: [
                {
                    label: "查看个人信息",
                    type: "navigation",
                    value: "personalInfo",
                },
                {
                    label: "教务账号设置",
                    type: "navigation",
                    value: "jwAccount",
                },
                {
                    label: "统一认证账号设置",
                    type: "navigation",
                    value: "authAccount",
                },
                {
                    label: "考勤系统账号设置",
                    type: "navigation",
                    value: "attendanceSystemAccount",
                },
                // {
                //     label: "偏好设置",
                //     type: "navigation",
                //     value: "userPreferenceSetting",
                // },
            ],
        },
        {
            title: "主题",
            data: [
                {
                    label: "主题色",
                    type: "any",
                    value: (
                        <ColorPicker
                            color={ucStore(s => s.theme.primaryColor)}
                            onColorChange={v => {
                                const s = ucStore.getState();
                                ucStore.getState().update("theme", {
                                    ...s.theme,
                                    primaryColor: v,
                                    ripple: {color: Color(v).setAlpha(0.5).rgbaString},
                                });
                            }}
                        />
                    ),
                },
                {
                    label: "课程颜色",
                    type: "any",
                    value: (
                        <Flex gap={10} inline>
                            <Button
                                onPress={() => {
                                    store.getState().update("theme", {...store.getState().theme, courseColor: {}});
                                    ToastAndroid.show("清空成功", ToastAndroid.SHORT);
                                }}
                                size="sm">
                                清空课程颜色缓存
                            </Button>
                        </Flex>
                    ),
                },
                {
                    label: "背景图",
                    type: "any",
                    value: (
                        <Flex gap={10} inline>
                            <Button
                                onPress={() => {
                                    const s = ucStore.getState();
                                    ucStore.getState().update("theme", {...s.theme, bgUrl: ""});
                                    ToastAndroid.show("清空成功", ToastAndroid.SHORT);
                                }}
                                size="sm">
                                重置背景
                            </Button>
                            <Button onPress={selectBg} size="sm">
                                选择图片
                            </Button>
                        </Flex>
                    ),
                },
                {
                    label: "背景蒙版相对透明度",
                    type: "blockAny",
                    value: (
                        <UnSlider
                            step={1}
                            minimumValue={0}
                            maximumValue={130}
                            value={ucStore(s => s.theme.bgOpacity)}
                            onValueChange={v => {
                                const s = ucStore.getState();
                                ucStore.getState().update("theme", {...s.theme, bgOpacity: v});
                            }}
                        />
                    ),
                },
            ],
        },
        {
            title: "液态玻璃",
            data: [
                {
                    label: "底栏样式",
                    type: "blockAny",
                    value: (
                        <Flex gap={8} inline style={{flexWrap: "wrap"}}>
                            <Button
                                size="sm"
                                type={ucStore(s => s.glass.tabBarStyle) === "custom" ? "solid" : "outline"}
                                onPress={() => {
                                    const s = ucStore.getState();
                                    ucStore.getState().update("glass", {...s.glass, tabBarStyle: "custom"});
                                }}>
                                自研（两态指示器）
                            </Button>
                            <Button
                                size="sm"
                                type={ucStore(s => s.glass.tabBarStyle) === "library" ? "solid" : "outline"}
                                onPress={() => {
                                    const s = ucStore.getState();
                                    ucStore.getState().update("glass", {...s.glass, tabBarStyle: "library"});
                                }}>
                                库官方（仅变色）
                            </Button>
                            <Text style={{fontSize: 12, color: "gray", width: "100%"}}>
                                「库官方」完全照库示例：一条玻璃 + 选中变色，没有指示器和滑动
                            </Text>
                        </Flex>
                    ),
                },
                {
                    label: "启用真玻璃",
                    type: "blockAny",
                    value: (
                        <>
                            <Switch
                                value={ucStore(s => s.glass.enabled)}
                                onValueChange={v => {
                                    const s = ucStore.getState();
                                    ucStore.getState().update("glass", {...s.glass, enabled: v});
                                }}
                            />
                            <Text style={{fontSize: 12, color: "gray"}}>
                                关掉后所有玻璃退回半透明静态样式（省电、低端机可用）
                            </Text>
                        </>
                    ),
                },
                {
                    label: "模糊强度",
                    type: "blockAny",
                    value: (
                        <UnSlider
                            step={1}
                            minimumValue={0}
                            maximumValue={100}
                            value={ucStore(s => s.glass.intensity)}
                            onValueChange={v => {
                                const s = ucStore.getState();
                                ucStore.getState().update("glass", {...s.glass, intensity: v});
                            }}
                        />
                    ),
                },
                {
                    label: "边缘反射（重影）",
                    type: "blockAny",
                    value: (
                        <UnSlider
                            step={0.05}
                            minimumValue={0}
                            maximumValue={1}
                            value={ucStore(s => s.glass.edgeReflection)}
                            onValueChange={v => {
                                const s = ucStore.getState();
                                ucStore.getState().update("glass", {...s.glass, edgeReflection: v});
                            }}
                        />
                    ),
                },
                {
                    label: "亮度",
                    type: "blockAny",
                    value: (
                        <UnSlider
                            step={0.05}
                            minimumValue={0.5}
                            maximumValue={1.6}
                            value={ucStore(s => s.glass.brightness)}
                            onValueChange={v => {
                                const s = ucStore.getState();
                                ucStore.getState().update("glass", {...s.glass, brightness: v});
                            }}
                        />
                    ),
                },
                {
                    label: "可读性（越大字越清楚、越不透）",
                    type: "blockAny",
                    value: (
                        <UnSlider
                            step={0.05}
                            minimumValue={0}
                            maximumValue={0.8}
                            value={ucStore(s => s.glass.legibility)}
                            onValueChange={v => {
                                const s = ucStore.getState();
                                ucStore.getState().update("glass", {...s.glass, legibility: v});
                            }}
                        />
                    ),
                },
            ],
        },
        {
            title: "软件",
            data: [
                {
                    label: "意见反馈",
                    type: "navigation",
                    value: "feedback",
                },
                {
                    label: "开发模式",
                    type: "any",
                    value: (
                        <Switch
                            value={ucStore(s => s.devMode)}
                            onValueChange={v => ucStore.getState().update("devMode", v)}
                        />
                    ),
                },
                {
                    label: `软件版本 <${apkVersionName}>`,
                    type: "navigation",
                    value: "versionList",
                },
                {
                    label: `代码版本 <${runningOtaLabel}${pendingOtaLabel}>`,
                    type: "navigation",
                    value: "otaList",
                },
                {
                    label: "源代码",
                    type: "link",
                    value: "GitLab",
                    url: "https://gitlab.unde.site/gxutool/gxu_tool_app",
                },
                {
                    label: "GitHub 仓库",
                    type: "link",
                    value: "GitHub",
                    url: "https://github.com/GxuTool/GxuToolboxApp",
                },
                {
                    label: "软件文档",
                    type: "link",
                    value: "Docs",
                    url: "https://tooldoc.gxutech.xyz/",
                },
                {
                    label: "介绍页",
                    type: "link",
                    value: "Intro",
                    url: "https://intro.tool.gxutech.xyz",
                },
                {
                    label: "公测2群（1群已满）",
                    type: "link",
                    value: "734599409",
                    url: "https://qm.qq.com/q/tVlQHwhwXu",
                },
                {
                    label: "软件信息",
                    type: "text",
                    value: `CopyRight © 2025-${moment().year()} \n寰辰 <UNDERLR@foxmail.com>\n 蹑景 <nieying.dev@foxmail.com>`,
                },
            ],
        },
    ];

    return <UnSectionList
            glass
            sections={settingList}
            contentContainerStyle={{padding: "5%", paddingTop: 110, paddingBottom: 110}}
        />;
}
