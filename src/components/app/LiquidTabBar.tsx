import React, {useEffect, useMemo, useRef, useState} from "react";
import {Animated, PanResponder, StyleSheet, Text, View} from "react-native";
import type {BottomTabBarProps} from "@react-navigation/bottom-tabs";
import {useSafeAreaInsets} from "react-native-safe-area-context";
import {useTheme} from "@rneui/themed";
import {LiquidGlassView} from "react-native-liquid-glassmorphism";
import {useIsFocused} from "@react-navigation/native";
import {Text as RNText} from "react-native";
import {getGlassCapability} from "@/shared/glass.ts";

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
    const isFocused = useIsFocused();
    const insets = useSafeAreaInsets();
    const {theme} = useTheme();
    const isDark = theme.mode === "dark";
    const caps = getGlassCapability();
    const degraded = !caps.useRealGlass;

    const count = state.routes.length;
    const [barW, setBarW] = useState(0);
    const cellW = barW > 0 ? barW / count : 0;
    const pillW = PILL_W;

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
                /* 直接用库为悬浮底栏调好的材质，不手调参数 */
                preset="floatingTabBar"
                /* 离屏/失焦时暂停每帧截屏（库的性能调优第 1 条） */
                paused={!isFocused}
                /*
                 * 按库的设计要求配可读性，而不是自己叠遮罩层：
                 *   legibilityFloor —— 在图标文字下面自适应垫一层纱
                 *   tintColor      —— 给玻璃染一点底色/明度，也是唯一该用的调色手段
                 */
                /* 参数一律用 floatingTabBar 预设值（legibilityFloor 0.2 / edgeReflectionStrength 1），
                   之前为了「消噪」把它们改低改高，结果玻璃发灰、倒影消失 */
                tintColor={isDark ? "rgba(24,28,34,0.28)" : "rgba(255,255,255,0.30)"}
                brightness={1.25}
                interactive
                style={styles.bar}
                onLayout={e => setBarW(e.nativeEvent.layout.width)}>
                {/* 玻璃滴：放在玻璃「内部」且先于 tab 渲染，这样 tab 图标文字永远在它上面 */}
                {barW > 0 && (
                    <Animated.View
                        pointerEvents="none"
                        style={[styles.pill, {transform: [{translateX: x}, {scale}]}]}>
                        {/*
                          选中指示器
                          库的规范：可读性靠 legibilityFloor 垫纱、靠 tintColor 调色，
                          不要自己再叠一层半透明 View（那样等于手写 scrim，且会跟玻璃的折射打架）。
                        */}
                        <LiquidGlassView
                            preset="compactControl"
                            interactive
                            tintColor={isDark ? "rgba(255,255,255,0.12)" : "rgba(255,255,255,0.5)"}
                            style={[StyleSheet.absoluteFill, {borderRadius: 999}]}
                        />
                    </Animated.View>
                )}
                {/* 手势层 */}
                <View style={StyleSheet.absoluteFill} {...panResponder.panHandlers} />
                {state.routes.map((route, index) => {
                    const {options} = descriptors[route.key];
                    const label = (options.title ?? options.tabBarLabel ?? route.name) as string;
                    const focused = state.index === index;
                    // 未选中用高对比色（原来用 grey2 太淡，在玻璃上几乎看不清）
                    const color = focused
                        ? theme.colors.primary
                        : isDark
                          ? "rgba(255,255,255,0.92)"
                          : "rgba(18,28,38,0.88)";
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

/**
 * 选中指示器尺寸（短胶囊）
 *
 * 参照 iOS 底栏：一个「矮胖的圆角矩形」，高度略小于底栏、宽度只够包住当前项的图标+文字。
 * 不要做成圆（会显得小气），也不要做成整格宽的长胶囊（会显得笨重）。
 */
const PILL_W = 68;
const PILL_H = 46;
const PILL_TOP = (64 - PILL_H) / 2;

const styles = StyleSheet.create({
    wrap: {
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 0,
        /*
         * 左右内边距决定底栏宽度：数值越大底栏越短。
         * 16 时几乎贴满屏宽，改成 34 后两侧各留出更多空间，看起来是一块独立的悬浮条。
         */
        paddingHorizontal: 34,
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
     * 玻璃滴
     *
     * 关键：**不要设 zIndex**。它在玻璃内部、按渲染顺序先于图标绘制，
     * 一旦给了 zIndex 就会盖到图标文字上面（之前"玻璃滴遮挡图文"就是 zIndex:6 造成的）。
     * left 用 0：坐标基准是玻璃内容区，不是外层容器。
     */
    /*
     * 选中指示器几何：小圆胶囊，只覆盖图标区域（不含文字）。
     * PILL_W 是固定宽度，位置由 targetFor() 按每个 tab 的中心算。
     */
    pill: {
        position: "absolute",
        left: 0,
        top: PILL_TOP,
        width: PILL_W,
        height: PILL_H,
        borderRadius: 999,
        overflow: "hidden",
    },
    gesture: {
        position: "absolute",
        left: 16,
        right: 16,
        zIndex: 8,
    },
    tab: {flex: 1, alignItems: "center", justifyContent: "center", paddingVertical: 2},
    /*
     * 竖向排布：图标在上、文字在下。
     * 之前是横排（图标+文字一行），选中指示器只能做成宽胶囊去盖住整行；
     * 改成竖排后指示器只需要一个小圆包住图标，和 iOS / 示例底栏一致。
     */
    tabInner: {
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 3,
        paddingTop: 6,
        paddingBottom: 6,
    },
    tabLabel: {fontSize: 11.5, letterSpacing: 0.2},
});
