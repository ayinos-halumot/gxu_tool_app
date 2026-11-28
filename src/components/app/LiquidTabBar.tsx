import React from "react";
import {Pressable, StyleSheet, Text, View} from "react-native";
import type {BottomTabBarProps} from "@react-navigation/bottom-tabs";
import {useSafeAreaInsets} from "react-native-safe-area-context";
import {useTheme} from "@rneui/themed";
import {LiquidGlassView} from "react-native-liquid-glassmorphism";

/**
 * 液态玻璃悬浮底栏
 *
 * 作用：用 react-native-liquid-glassmorphism 的原生玻璃层替代默认底栏，
 *      脱离屏幕底边悬浮，选中项用内部胶囊高亮。
 *
 * 修改注意：
 *   1. interactive 依赖 children 才能响应触摸，所以图标/文字必须放在
 *      <LiquidGlassView> 内部，不能做它的兄弟节点；
 *   2. 玻璃是每帧截取背后内容渲染的，面积越大越费性能，不要在这个组件外面
 *      再套更大的玻璃层；
 *   3. Android 低于 API 33 会自动降级为模糊+着色，无需自己判断版本。
 */
export function LiquidTabBar({state, descriptors, navigation}: BottomTabBarProps) {
    const insets = useSafeAreaInsets();
    const {theme} = useTheme();
    const isDark = theme.mode === "dark";

    return (
        <View
            pointerEvents="box-none"
            style={[styles.wrap, {paddingBottom: Math.max(insets.bottom, 10)}]}>
            <LiquidGlassView
                preset="floatingTabBar"
                variant="regular"
                tintColor={isDark ? "rgba(20,22,28,0.45)" : "rgba(255,255,255,0.42)"}
                interactive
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
                                            ? "rgba(255,255,255,0.14)"
                                            : "rgba(72,166,239,0.16)",
                                    },
                                ]}>
                                {icon}
                                <Text
                                    numberOfLines={1}
                                    style={[
                                        styles.tabLabel,
                                        {color},
                                        focused && {fontWeight: "700"},
                                    ]}>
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
    bar: {
        height: 64,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-around",
        paddingHorizontal: 6,
        overflow: "hidden",
    },
    tabHit: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        paddingVertical: 2,
    },
    tabInner: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 6,
        paddingVertical: 9,
        paddingHorizontal: 14,
        borderRadius: 999,
    },
    tabLabel: {
        fontSize: 11.5,
        letterSpacing: 0.2,
    },
});
