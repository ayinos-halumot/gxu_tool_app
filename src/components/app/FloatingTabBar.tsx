import React, {useCallback, useRef} from "react";
import {Animated, Pressable, StyleSheet, Text, View} from "react-native";
import type {BottomTabBarProps} from "@react-navigation/bottom-tabs";
import {useSafeAreaInsets} from "react-native-safe-area-context";
import {useTheme} from "@rneui/themed";
import {buildScheme, radius, spacing, typography} from "@/shared/md3.ts";
import {GlassSurface} from "@/components/app/GlassSurface.tsx";

/** 单个 tab 的按下缩放：用 RN 自带 Animated，跑原生驱动，零 JS 开销 */
function TabItem({
    focused,
    label,
    icon,
    onPress,
    onLongPress,
    scheme,
}: {
    focused: boolean;
    label: string;
    icon: React.ReactNode;
    onPress: () => void;
    onLongPress: () => void;
    scheme: ReturnType<typeof buildScheme>;
}) {
    const scale = useRef(new Animated.Value(1)).current;

    const spring = useCallback((to: number) => {
        Animated.spring(scale, {
            toValue: to,
            useNativeDriver: true,
            speed: 40,
            bounciness: 6,
        }).start();
    }, [scale]);

    return (
        <Pressable
            accessibilityRole="button"
            accessibilityState={focused ? {selected: true} : {}}
            onPress={onPress}
            onLongPress={onLongPress}
            onPressIn={() => spring(0.94)}
            onPressOut={() => spring(1)}
            style={styles.tabHit}>
            <Animated.View
                style={[
                    styles.tabInner,
                    focused && {backgroundColor: scheme.primaryContainer},
                    {transform: [{scale}]},
                ]}>
                {icon}
                <Text
                    numberOfLines={1}
                    style={[
                        styles.tabLabel,
                        focused
                            ? {color: scheme.onPrimaryContainer, fontWeight: "700"}
                            : {color: scheme.onSurfaceVariant},
                    ]}>
                    {label}
                </Text>
            </Animated.View>
        </Pressable>
    );
}

/**
 * MD3 胶囊悬浮底栏
 *
 * 作用：替代 react-navigation 默认底栏——脱离底边悬浮、圆角胶囊、
 *      选中项整块高亮，并把安全区留白算进去。
 *
 * 修改注意：
 *   1. 这里不改路由结构，只换外观；
 *   2. 悬浮意味着内容会延伸到栏下方，所以 MainTab 里给 sceneStyle 加了 paddingBottom；
 *   3. 图标由各 tab 的 options.tabBarIcon 提供，保持与原配置一致。
 */
export function FloatingTabBar({state, descriptors, navigation}: BottomTabBarProps) {
    const insets = useSafeAreaInsets();
    const {theme} = useTheme();
    const scheme = buildScheme(theme.colors.primary, theme.mode === "dark" ? "dark" : "light");

    return (
        <View
            pointerEvents="box-none"
            style={[styles.wrap, {paddingBottom: Math.max(insets.bottom, spacing.md)}]}>
            <GlassSurface
                intensity={22}
                tintColor={theme.mode === "dark" ? "rgba(22,24,30,0.72)" : "rgba(255,255,255,0.72)"}
                style={[styles.dock, {borderColor: theme.mode === "dark" ? "rgba(255,255,255,0.10)" : "rgba(255,255,255,0.9)"}]}>
                {state.routes.map((route, index) => {
                    const {options} = descriptors[route.key];
                    const label = (options.title ?? options.tabBarLabel ?? route.name) as string;
                    const focused = state.index === index;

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

                    const icon = options.tabBarIcon?.({
                        focused,
                        color: focused ? scheme.onPrimaryContainer : scheme.onSurfaceVariant,
                        size: focused ? 21 : 20,
                    });

                    return (
                        <TabItem
                            key={route.key}
                            focused={focused}
                            label={label}
                            icon={icon ?? null}
                            onPress={onPress}
                            onLongPress={onLongPress}
                            scheme={scheme}
                        />
                    );
                })}
            </GlassSurface>
        </View>
    );
}

const styles = StyleSheet.create({
    wrap: {
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 0,
        paddingHorizontal: spacing.lg,
        backgroundColor: "transparent",
    },
    dock: {
        height: 64,
        borderRadius: radius.full,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-around",
        paddingHorizontal: spacing.sm,
        borderWidth: 1,
    },
    tabHit: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        paddingVertical: spacing.xxs,
    },
    tabInner: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 6,
        paddingVertical: 9,
        paddingHorizontal: 14,
        borderRadius: radius.full,
    },
    tabLabel: {
        fontSize: typography.labelMedium.fontSize,
        letterSpacing: 0.2,
    },
});
