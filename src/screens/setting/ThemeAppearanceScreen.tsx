import React from "react";
import {ScrollView, StyleSheet, View} from "react-native";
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
                        <SegmentedButtons
                            density="small"
                            value={theme.md3Scheme ?? "tonalSpot"}
                            onValueChange={v => setTheme({md3Scheme: v as Md3SchemeName})}
                            buttons={[
                                {value: "tonalSpot", label: "标准"},
                                {value: "fidelity", label: "还原"},
                                {value: "vibrant", label: "鲜艳"},
                                {value: "expressive", label: "表现"},
                                {value: "neutral", label: "中性"},
                                {value: "monochrome", label: "单色"},
                            ]}
                            style={{marginTop: 6}}
                        />,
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
