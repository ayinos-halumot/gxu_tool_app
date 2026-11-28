import React, {useEffect, useMemo, useRef, useState} from "react";
import {Animated, PanResponder, StyleSheet, Text, View} from "react-native";
import type {BottomTabBarProps} from "@react-navigation/bottom-tabs";
import {useSafeAreaInsets} from "react-native-safe-area-context";
import {useTheme} from "@rneui/themed";
import {LiquidGlassView} from "react-native-liquid-glassmorphism";
import {BlurView} from "@react-native-community/blur";
import {glassTokens, getGlassCapability} from "@/shared/glass.ts";

/**
 * 液态玻璃悬浮底栏（带滑动胶囊）
 *
 * 作用：
 *   1. 整条底栏是原生玻璃层（LiquidGlassView）；
 *   2. 选中态是一个胶囊指示器，手指在底栏上滑动时它会实时跟随，
 *      按下时放大（scale 1.14），松手吸附到最近的 tab 并切换。
 *
 * 为什么不用 Pressable 而用 PanResponder：
 *   要实现「滑动跟随」，必须捕获整个底栏的连续手势；Pressable 只能给到点击，
 *   做不到手指移动过程中胶囊跟着走。
 *
 * 修改注意：
 *   - 指示器宽度按「格宽 × 0.86」算，格宽来自底栏实测宽度；
 *   - 动画统一走 Animated（native driver），不要在这里引第三方动画库；
 *   - 指示器本身不叠玻璃（否则每帧多一次截屏），液态感由整条底栏的玻璃提供。
 */
export function LiquidTabBar({state, descriptors, navigation}: BottomTabBarProps) {
    const insets = useSafeAreaInsets();
    const {theme} = useTheme();
    const isDark = theme.mode === "dark";
    const caps = getGlassCapability();
    const degraded = !caps.useRealGlass;

    const count = state.routes.length;
    const [barW, setBarW] = useState(0);
    const cellW = barW > 0 ? barW / count : 0;
    const pillW = cellW * 0.86;

    const x = useRef(new Animated.Value(0)).current;
    const scale = useRef(new Animated.Value(1)).current;
    // 横向拉伸：滑动时胶囊被"拉长"一点，松手回弹，做出液体的形变感
    const xRef = useRef(0);
    const draggingRef = useRef(false);

    // 胶囊目标位置（居中于第 idx 格）
    const targetFor = (idx: number) => idx * cellW + (cellW - pillW) / 2;

    // 首次布局完成 / tab 变化时，把胶囊弹到对应位置
    useEffect(() => {
        if (cellW <= 0) return;
        const to = targetFor(state.index);
        xRef.current = to;
        Animated.spring(x, {toValue: to, useNativeDriver: true, friction: 9, tension: 90}).start();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [state.index, cellW, pillW]);

    const goTo = (idx: number) => {
        const route = state.routes[idx];
        if (!route) return;
        const event = navigation.emit({type: "tabPress", target: route.key, canPreventDefault: true});
        if (state.index !== idx && !event.defaultPrevented) {
            navigation.navigate(route.name);
        }
    };

    const panResponder = useMemo(
        () =>
            PanResponder.create({
                onStartShouldSetPanResponder: () => true,
                onMoveShouldSetPanResponder: () => true,
                onPanResponderGrant: () => {
                    draggingRef.current = true;
                    // 放大到 1.5：胶囊原始 46 高 × 1.5 ≈ 69，比 64 高的底栏更大，按下时有"鼓出来"的液体感
                    Animated.spring(scale, {toValue: 1.5, useNativeDriver: true, friction: 5, tension: 90}).start();
                },
                onPanResponderMove: (_, g) => {
                    if (cellW <= 0) return;
                    // 以胶囊起始位置为基准，跟随手指横向位移，限制在底栏范围内
                    const next = Math.max(0, Math.min(barW - pillW, xRef.current + g.dx));
                    x.setValue(next);
                },
                onPanResponderRelease: (_, g) => {
                    draggingRef.current = false;
                    Animated.spring(scale, {toValue: 1, useNativeDriver: true, friction: 6}).start();
                    if (cellW <= 0) return;
                    const moved = Math.abs(g.dx) > 6;
                    // 滑动：按最终位置吸附到最近的格；点击：按点击到的格
                    const fingerX = (xRef.current + g.dx) + pillW / 2;
                    let idx = Math.round((fingerX - cellW / 2) / cellW);
                    idx = Math.max(0, Math.min(count - 1, idx));
                    if (!moved) {
                        // 点击：用按下的实际 x
                        idx = Math.max(0, Math.min(count - 1, Math.round((g.x0 - cellW / 2) / cellW)));
                    }
                    const to = targetFor(idx);
                    xRef.current = to;
                    Animated.spring(x, {toValue: to, useNativeDriver: true, friction: 9, tension: 90}).start();
                    goTo(idx);
                },
                onPanResponderTerminate: () => {
                    draggingRef.current = false;
                    Animated.spring(scale, {toValue: 1, useNativeDriver: true}).start();
                },
            }),
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [cellW, pillW, barW, count, state.index],
    );

    return (
        <View pointerEvents="box-none" style={[styles.wrap, {paddingBottom: Math.max(insets.bottom, 10)}]}>
            {degraded && <Text style={styles.tierTag}>玻璃已降级：{caps.tier}（API {caps.osVersion}）</Text>}
            <LiquidGlassView
                {...glassTokens.bar}
                tintColor={isDark ? "rgba(20,22,28,0.26)" : "rgba(255,255,255,0.08)"}
                interactive
                tilt
                style={styles.bar}
                onLayout={e => setBarW(e.nativeEvent.layout.width)}>
                {/* 三个 tab 的视觉（胶囊已移至玻璃外层，方便按压时撑出底栏） */}
                <View style={StyleSheet.absoluteFill} {...panResponder.panHandlers} />
                {state.routes.map((route, index) => {
                    const {options} = descriptors[route.key];
                    const label = (options.title ?? options.tabBarLabel ?? route.name) as string;
                    const focused = state.index === index;
                    const color = focused ? theme.colors.primary : theme.colors.grey2;
                    const icon = options.tabBarIcon?.({focused, color, size: focused ? 21 : 20});
                    return (
                        <View key={route.key} pointerEvents="none" style={styles.tab}>
                            <View style={styles.tabInner}>
                                {icon}
                                <Text numberOfLines={1} style={[styles.tabLabel, {color}, focused && {fontWeight: "700"}]}>
                                    {label}
                                </Text>
                            </View>
                        </View>
                    );
                })}
            </LiquidGlassView>
            {/* 滑动胶囊：放在玻璃「外层」，这样按压放大时能超出底栏高度而不被裁剪 */}
            {barW > 0 && (
                <Animated.View
                    pointerEvents="none"
                    style={[
                        styles.pill,
                        {
                            width: pillW,
                            transform: [{translateX: x}, {scale}],
                            // 柔和外发光（不用边框，边框放大时会露方框）
                            shadowColor: theme.colors.primary,
                            shadowOpacity: isDark ? 0.45 : 0.3,
                            shadowRadius: 14,
                            shadowOffset: {width: 0, height: 4},
                            elevation: 6,
                        },
                    ]}>
                    {/* 玻璃滴本体：磨砂它背后的内容 + 一层极淡的高亮着色，就是苹果那种"水滴"质感 */}
                    <BlurView
                        style={StyleSheet.absoluteFill}
                        blurType={isDark ? "dark" : "light"}
                        blurAmount={20}
                        blurRadius={18}
                        reducedTransparencyFallbackColor="transparent"
                    />
                    <View
                        style={[
                            StyleSheet.absoluteFill,
                            {backgroundColor: isDark ? "rgba(255,255,255,0.10)" : "rgba(255,255,255,0.22)"},
                        ]}
                    />
                </Animated.View>
            )}
            {/* 手势层：盖在玻璃上，捕获滑动 */}
            <View
                style={[
                    styles.gesture,
                    {bottom: Math.max(insets.bottom, 10), height: 64},
                ]}
                {...panResponder.panHandlers}
            />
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
    /*
     * 玻璃滴（选中指示器）
     *
     * left 必须等于 wrap 的 paddingHorizontal(16)：absolute 定位的 left:0 是相对父容器
     * 边框内侧，而玻璃条本身在 16px 的 padding 之后，不补这 16 就会整体左偏。
     * 不加 borderWidth：加了会在放大时露出一圈方框，像"方块光晕"。
     */
    pill: {
        position: "absolute",
        left: 16,
        top: 9,
        height: 46,
        borderRadius: 999,
        overflow: "hidden",
        zIndex: 6,
    },
    gesture: {
        position: "absolute",
        left: 16,
        right: 16,
        zIndex: 8,
    },
    tab: {flex: 1, alignItems: "center", justifyContent: "center", paddingVertical: 2},
    tabInner: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 6,
        paddingVertical: 8,
        paddingHorizontal: 12,
    },
    tabLabel: {fontSize: 11.5, letterSpacing: 0.2},
});
