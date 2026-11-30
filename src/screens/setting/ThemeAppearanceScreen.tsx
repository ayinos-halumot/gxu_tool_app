import React from "react";
import {Pressable, ScrollView, StyleSheet, ToastAndroid, View} from "react-native";
import {useNavigation} from "@react-navigation/native";
import {launchImageLibrary} from "react-native-image-picker";
import {Divider, SegmentedButtons, Text, useTheme} from "react-native-paper";
import {UnSlider} from "@/components/un-ui/UnSlider.tsx";
import {ColorPicker} from "@/components/un-ui/ColorPicker.tsx";
import {useUserConfig} from "@/hooks/useUserConfig.ts";
import {Color} from "@/shared/color.ts";
import type {BackgroundMode, Md3CardStyle, Md3Contrast, Md3Mode, Md3SchemeName} from "@/type/IUserConfig.ts";

/**
 * 主题与外观
 *
 * 全部走 Paper 的 MD3 主题；改任何一项都写进 useUserConfig 并立刻生效。
 * 默认值就是 MD3 官方推荐（tonalSpot / standard 对比度 / 跟随系统）。
 */
export function ThemeAppearanceScreen() {
    const {colors} = useTheme();
    const store = useUserConfig().store;
    const theme = store(s => s.theme);
    const navigation = useNavigation<any>();

    const setTheme = (patch: Partial<typeof theme>) => {
        const s = store.getState();
        store.getState().update("theme", {...s.theme, ...patch});
    };

    const section = (title: string, children: React.ReactNode) => (
        <View style={{marginBottom: 22}}>
            <Text style={[styles.h, {color: colors.primary}]}>{title}</Text>
            {children}
        </View>
    );

    const row = (label: string, hint: string, node: React.ReactNode) => (
        <View style={{marginBottom: 14}}>
            <View style={styles.rowHead}>
                <Text style={{fontSize: 14, color: colors.onSurface}}>{label}</Text>
                {hint ? <Text style={{fontSize: 11, color: colors.onSurfaceVariant}}>{hint}</Text> : null}
            </View>
            {node}
        </View>
    );

    return (
        <ScrollView
            style={{backgroundColor: colors.surface}}
            contentContainerStyle={{padding: 16, paddingBottom: 120}}>
            {section(
                "组件预览",
                <Pressable
                    onPress={() => navigation.navigate("md3kitchen")}
                    style={{
                        flexDirection: "row",
                        justifyContent: "space-between",
                        alignItems: "center",
                        paddingVertical: 14,
                        paddingHorizontal: 14,
                        borderRadius: 12,
                        backgroundColor: colors.elevation.level3,
                    }}>
                    <Text style={{fontSize: 14, color: colors.onSurface}}>MD3 组件预览</Text>
                    <Text style={{fontSize: 14, color: colors.onSurfaceVariant}}>›</Text>
                </Pressable>,
            )}
            {section(
                "配色",
                <>
                    {row(
                        "主题色",
                        "整套色板由它推导",
                        <ColorPicker
                            color={theme.primaryColor}
                            onColorChange={v =>
                                setTheme({
                                    primaryColor: v,
                                    ripple: {color: Color(v).setAlpha(0.5).rgbaString},
                                })
                            }
                        />,
                    )}
                    {row(
                        "配色方案",
                        "MD3 官方六种",
                        <View style={{flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 6}}>
                            {([
                                ["tonalSpot", "标准"],
                                ["fidelity", "还原"],
                                ["vibrant", "鲜艳"],
                                ["expressive", "表现"],
                                ["neutral", "中性"],
                                ["monochrome", "单色"],
                            ] as [Md3SchemeName, string][]).map(([v, label]) => {
                                const active = (theme.md3Scheme ?? "tonalSpot") === v;
                                return (
                                    <Pressable
                                        key={v}
                                        onPress={() => setTheme({md3Scheme: v})}
                                        style={{
                                            paddingVertical: 7,
                                            paddingHorizontal: 14,
                                            borderRadius: 16,
                                            backgroundColor: active ? colors.secondaryContainer : colors.surfaceVariant,
                                        }}>
                                        <Text
                                            style={{
                                                fontSize: 13,
                                                color: active ? colors.onSecondaryContainer : colors.onSurfaceVariant,
                                            }}>
                                            {label}
                                        </Text>
                                    </Pressable>
                                );
                            })}
                        </View>,
                    )}
                    {row(
                        "对比度",
                        "越高文字越清楚",
                        <SegmentedButtons
                            density="small"
                            value={theme.md3Contrast ?? "standard"}
                            onValueChange={v => setTheme({md3Contrast: v as Md3Contrast})}
                            buttons={[
                                {value: "standard", label: "标准"},
                                {value: "medium", label: "中等"},
                                {value: "high", label: "高"},
                            ]}
                            style={{marginTop: 6}}
                        />,
                    )}
                    {row(
                        "深浅模式",
                        "",
                        <SegmentedButtons
                            density="small"
                            value={theme.md3Mode ?? "auto"}
                            onValueChange={v => setTheme({md3Mode: v as Md3Mode})}
                            buttons={[
                                {value: "auto", label: "跟随系统"},
                                {value: "light", label: "浅色"},
                                {value: "dark", label: "深色"},
                            ]}
                            style={{marginTop: 6}}
                        />,
                    )}
                </>,
            )}
            <Divider style={{marginBottom: 18}} />
            {section(
                "组件样式",
                <>
                    {row(
                        "卡片风格",
                        "",
                        <SegmentedButtons
                            density="small"
                            value={theme.cardStyle ?? "elevated"}
                            onValueChange={v => setTheme({cardStyle: v as Md3CardStyle})}
                            buttons={[
                                {value: "filled", label: "填充"},
                                {value: "elevated", label: "抬升"},
                                {value: "outlined", label: "描边"},
                            ]}
                            style={{marginTop: 6}}
                        />,
                    )}
                    {row(
                        "圆角档位",
                        "",
                        <SegmentedButtons
                            density="small"
                            value={String(theme.radiusScale ?? 1)}
                            onValueChange={v => setTheme({radiusScale: Number(v)})}
                            buttons={[
                                {value: "0.75", label: "小"},
                                {value: "1", label: "中"},
                                {value: "1.25", label: "大"},
                            ]}
                            style={{marginTop: 6}}
                        />,
                    )}
                </>,
            )}
            <Divider style={{marginBottom: 18}} />
            {section(
                "背景",
                <>
                    {row(
                        "背景模式",
                        "纯色是 MD3 推荐做法",
                        <SegmentedButtons
                            density="small"
                            value={theme.backgroundMode ?? "solid"}
                            onValueChange={v => setTheme({backgroundMode: v as BackgroundMode})}
                            buttons={[
                                {value: "solid", label: "纯色"},
                                {value: "wallpaper", label: "壁纸"},
                            ]}
                            style={{marginTop: 6}}
                        />,
                    )}
                    {(theme.backgroundMode ?? "solid") === "wallpaper" && (
                        <>
                            <View style={{flexDirection: "row", gap: 10, marginBottom: 12}}>
                                <Pressable
                                    onPress={() => {
                                        launchImageLibrary({mediaType: "photo"}, res => {
                                            if (res.didCancel) return;
                                            if (res.assets?.[0]?.uri) {
                                                setTheme({bgUrl: res.assets[0].uri});
                                                ToastAndroid.show("设置成功", ToastAndroid.SHORT);
                                            }
                                        });
                                    }}
                                    style={{
                                        paddingVertical: 9,
                                        paddingHorizontal: 16,
                                        borderRadius: 16,
                                        backgroundColor: colors.primary,
                                    }}>
                                    <Text style={{color: colors.onPrimary, fontSize: 13}}>选择图片</Text>
                                </Pressable>
                                <Pressable
                                    onPress={() => setTheme({bgUrl: ""})}
                                    style={{
                                        paddingVertical: 9,
                                        paddingHorizontal: 16,
                                        borderRadius: 16,
                                        backgroundColor: colors.surfaceVariant,
                                    }}>
                                    <Text style={{color: colors.onSurfaceVariant, fontSize: 13}}>重置背景</Text>
                                </Pressable>
                            </View>
                            {row(
                                "背景蒙版相对透明度",
                                String(theme.bgOpacity),
                                <UnSlider
                                    step={1}
                                    minimumValue={0}
                                    maximumValue={100}
                                    value={theme.bgOpacity}
                                    onValueChange={v => setTheme({bgOpacity: v})}
                                />,
                            )}
                        </>
                    )}
                </>,
            )}
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    h: {fontSize: 13, fontWeight: "700", letterSpacing: 0.5, marginBottom: 12},
    rowHead: {flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 4},
});
