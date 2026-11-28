import React from "react";
import {Pressable, StyleSheet, Text, View} from "react-native";
import type {BottomTabBarProps} from "@react-navigation/bottom-tabs";
import {useSafeAreaInsets} from "react-native-safe-area-context";
import {useTheme} from "@rneui/themed";
import {LiquidGlassView, getGlassCapabilities} from "react-native-liquid-glassmorphism";

/**
 * 液态玻璃悬浮底栏
 *
 * 作用：用 react-native-liquid-glassmorphism 的原生玻璃层替代默认底栏。
 *
 * 参数说明（这里是调过一轮的）：
 *   - 不用 preset="floatingTabBar"：那个预设是 variant='regular'（霜化）+ legibilityFloor 0.2，
 *     在浅色纯色背景上会显得像一块实心板，所以改为 variant="clear" + 极淡 tint，
 *     让背后内容能透出来；
 *   - legibilityFloor 保留 0.12，给图标文字垫一层很薄的纱，避免完全看不清；
 *   - interactive 依赖 children，图标与文字必须放在 <LiquidGlassView> 内部。
 *
 * 降级提示：设备如果不是 refraction/glass 档（比如低于 Android 13），
 *           会在底栏上方显示一行小字，方便判断"没效果"是参数问题还是设备问题。
 */
export function LiquidTabBar({state, descriptors, navigation}: BottomTabBarProps) {
    const insets = useSafeAreaInsets();
    const {theme} = useTheme();
    const isDark = theme.mode === "dark";
    const caps = getGlassCapabilities();
    const degraded = caps.tier !== "refraction" && caps.tier !== "glass";

    return (
        <View
            pointerEvents="box-none"
            style={[styles.wrap, {paddingBottom: Math.max(insets.bottom, 10)}]}>
            {degraded && (
                <Text style={styles.tierTag}>
                    玻璃已降级：{caps.tier}（API {caps.osVersion}）
                </Text>
            )}
            <LiquidGlassView
                variant="clear"
                intensity={55}
                thickness={1.2}
                edgeReflectionStrength={1}
                legibilityFloor={0.12}
                tintColor={isDark ? "rgba(20,22,28,0.26)" : "rgba(255,255,255,0.08)"}
                interactive
                tilt
                borderRadius={32}
                style={styles.bar}>
                {state.routes.map((route, index) => {
                    const {options} = descriptors[route.key];
                    const label = (options.title ?? options.tabBarLabel ?? route.name) as string;
                    const focused = state.index === index;
                    const color = focused ? theme.colors.primary : theme.colors.grey2;

                    const onPress = () => {
                        const event = navigation.emit({
                            type: "tabPress",
                            target: route.key,
                            canPreventDefault: true,
                        });
                        if (!focused && !event.defaultPrevented) {
                            navigation.navigate(route.name);
                        }
                    };
                    const onLongPress = () => {
                        navigation.emit({type: "tabLongPress", target: route.key});
                    };

                    const icon = options.tabBarIcon?.({focused, color, size: focused ? 21 : 20});

                    return (
                        <Pressable
                            key={route.key}
                            accessibilityRole="button"
                            accessibilityState={focused ? {selected: true} : {}}
                            onPress={onPress}
                            onLongPress={onLongPress}
                            style={styles.tabHit}>
                            <View
                                style={[
                                    styles.tabInner,
                                    focused && {
                                        backgroundColor: isDark
                                            ? "rgba(255,255,255,0.22)"
                                            : "rgba(72,166,239,0.22)",
                                    },
                                ]}>
                                {icon}
                                <Text
                                    numberOfLines={1}
                                    style={[styles.tabLabel, {color}, focused && {fontWeight: "700"}]}>
                                    {label}
                                </Text>
                            </View>
                        </Pressable>
                    );
                })}
            </LiquidGlassView>
        </View>
    );
}

const styles = StyleSheet.create({
    wrap: {
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 0,
        paddingHorizontal: 16,
        backgroundColor: "transparent",
    },
    tierTag: {
        alignSelf: "center",
        marginBottom: 4,
        fontSize: 9,
        color: "#c62828",
        backgroundColor: "rgba(255,255,255,0.85)",
        paddingHorizontal: 6,
        paddingVertical: 1,
        borderRadius: 4,
        overflow: "hidden",
    },
    bar: {
        height: 64,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-around",
        paddingHorizontal: 6,
        overflow: "hidden",
    },
    tabHit: {flex: 1, alignItems: "center", justifyContent: "center", paddingVertical: 2},
    // 选中胶囊：alignSelf + flexGrow/Shrink=0 保证它贴合内容、不被 tabHit 拉宽，
    // 这样 borderRadius 999 才会呈现出真正的「药丸」而不是宽矩形。
    tabInner: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        alignSelf: "center",
        flexGrow: 0,
        flexShrink: 0,
        gap: 6,
        paddingVertical: 8,
        paddingHorizontal: 16,
        borderRadius: 999,
        overflow: "hidden",
    },
    tabLabel: {fontSize: 11.5, letterSpacing: 0.2},
});
