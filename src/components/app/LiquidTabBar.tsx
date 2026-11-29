import React, {useEffect, useMemo, useRef, useState} from "react";
import {Animated, PanResponder, StyleSheet, Text, View, Pressable} from "react-native";
import type {BottomTabBarProps} from "@react-navigation/bottom-tabs";
import {useSafeAreaInsets} from "react-native-safe-area-context";
import {useTheme} from "@rneui/themed";
import {LiquidGlassView} from "react-native-liquid-glassmorphism";
import {useIsFocused} from "@react-navigation/native";
import {Text as RNText} from "react-native";
import {getGlassCapability} from "@/shared/glass.ts";
import {useUserConfig} from "@/hooks/useUserConfig.ts";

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
    /** 用户在「液态玻璃」设置页调节的外观参数 */
    const glass = useUserConfig().store(s => s.glass);

    /**
     * 玻璃宿主组件
     * 用户关掉「启用真玻璃」时退回普通 View（静态半透明条），保证低端机也能用。
     */
    const GlassHost: any = glass.enabled ? LiquidGlassView : View;
    const insets = useSafeAreaInsets();
    const {theme} = useTheme();
    const isDark = theme.mode === "dark";
    const caps = getGlassCapability();
    const degraded = !caps.useRealGlass;

    const count = state.routes.length;
    const [barW, setBarW] = useState(0);
    const cellW = barW > 0 ? barW / count : 0;
    const pillW = PILL_W;

    /** 是否正在点按/拖动（决定指示器是「淡色圆」还是「玻璃泡」） */
    const [pressed, setPressed] = useState(false);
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
                /*
                 * 点击交给每个 tab 自己的 Pressable（见下面 tab 渲染）。
                 * 手势层只在「明显的横向滑动」时接管——这样点击永远不会被坐标换算带偏，
                 * 玻璃的 interactive 光晕也能收到按下事件。
                 */
                onStartShouldSetPanResponder: () => false,
                onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 8 && Math.abs(g.dx) > Math.abs(g.dy),
                onPanResponderGrant: () => {
                    draggingRef.current = true;
                    setPressed(true);
                    // 放大到 1.5：胶囊原始 46 高 × 1.5 ≈ 69，比 64 高的底栏更大，按下时有"鼓出来"的液体感
                    Animated.spring(scale, {toValue: 1.12, useNativeDriver: true, friction: 5, tension: 90}).start();
                },
                onPanResponderMove: (_, g) => {
                    if (cellW <= 0) return;
                    // 以胶囊起始位置为基准，跟随手指横向位移，限制在底栏范围内
                    const next = Math.max(0, Math.min(barW - pillW, xRef.current + g.dx));
                    x.setValue(next);
                },
                onPanResponderRelease: (_, g) => {
                    draggingRef.current = false;
                    setPressed(false);
                    Animated.spring(scale, {toValue: 1, useNativeDriver: true, friction: 6}).start();
                    if (cellW <= 0) return;
                    /*
                     * 这里只处理「滑动结束」的吸附。
                     * 之前点击也用 g.x0 反推格子，而 g.x0 的坐标系与 cellW 不一致，
                     * 手指有几像素抖动就会被判成滑动，于是点首页跳到工具箱。
                     */
                    const fingerX = (xRef.current + g.dx) + pillW / 2;
                    let idx = Math.round((fingerX - cellW / 2) / cellW);
                    idx = Math.max(0, Math.min(count - 1, idx));
                    const to = targetFor(idx);
                    xRef.current = to;
                    Animated.spring(x, {toValue: to, useNativeDriver: true, friction: 9, tension: 90}).start();
                    goTo(idx);
                },
                onPanResponderTerminate: () => {
                    draggingRef.current = false;
                    setPressed(false);
                    Animated.spring(scale, {toValue: 1, useNativeDriver: true}).start();
                },
            }),
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [cellW, pillW, barW, count, state.index],
    );

    /*
     * ── 库官方样式 ──
     * 严格照 example/src/GlassTabBar.tsx：一条 floatingTabBar 玻璃 + 一行 tab，
     * 选中态只有颜色变化（tabIconActive / tabLabelActive），没有指示器、没有滑动手势。
     * 尺寸与间距也照抄官方 styles.tabBar / tabRow / tab。
     */
    if (glass.tabBarStyle === "library") {
        return (
            <View pointerEvents="box-none" style={[styles.wrap, {paddingBottom: Math.max(insets.bottom, 10)}]}>
                <LiquidGlassView
                    preset="floatingTabBar"
                    interactive
                    paused={!isFocused}
                    intensity={glass.intensity}
                    legibilityFloor={glass.legibility}
                    edgeReflectionStrength={glass.edgeReflection}
                    brightness={glass.brightness}
                    style={styles.libBar}>
                    <View style={styles.libTabRow}>
                        {state.routes.map((route, index) => {
                            const {options} = descriptors[route.key];
                            const label = (options.title ?? options.tabBarLabel ?? route.name) as string;
                            const isActive = state.index === index;
                            const color = isActive ? theme.colors.primary : theme.colors.grey2;
                            const icon = options.tabBarIcon?.({focused: isActive, color, size: 20});
                            return (
                                <Pressable key={route.key} onPress={() => goTo(index)} style={styles.libTab}>
                                    {icon}
                                    <Text style={[styles.libTabLabel, {color}, isActive && {fontWeight: "600"}]}>
                                        {label}
                                    </Text>
                                </Pressable>
                            );
                        })}
                    </View>
                </LiquidGlassView>
            </View>
        );
    }

    return (
        <View pointerEvents="box-none" style={[styles.wrap, {paddingBottom: Math.max(insets.bottom, 10)}]}>
            {degraded && <Text style={styles.tierTag}>玻璃已降级：{caps.tier}（API {caps.osVersion}）</Text>}
            <GlassHost
                /*
                 * 材质 = 工具箱卡片同款（cardOverMedia）
                 * 工具箱好看的唯一原因：**不加 tintColor、不加 brightness**，纯库预设。
                 * 这里也一律不加，圆角用库的 borderRadius prop（写 style 无效）。
                 */
                {...(glass.enabled ? {preset: "cardOverMedia", borderRadius: 28, grain: 0.04} : {})}
                paused={!isFocused}
                intensity={glass.intensity}
                legibilityFloor={glass.legibility}
                edgeReflectionStrength={glass.edgeReflection}
                interactive={glass.enabled}
                style={
                    glass.enabled
                        ? styles.bar
                        : [styles.bar, {backgroundColor: isDark ? "rgba(20,22,28,0.72)" : "rgba(255,255,255,0.62)"}]
                }
                onLayout={e => setBarW(e.nativeEvent.layout.width)}>
                {/* 玻璃滴：放在玻璃「内部」且先于 tab 渲染，这样 tab 图标文字永远在它上面 */}
                {barW > 0 && (
                    <Animated.View
                        pointerEvents="none"
                        style={[styles.pill, {transform: [{translateX: x}, {scale}]}]}>
                        {/*
                          选中指示器 —— 两态
                          普通状态：一层很淡的浅色圆（几乎看不出边界，和 iOS 底栏一致）
                          按住状态：换成真玻璃泡，加 iridescence（虹彩反光）才是那种「捏起来」的液体感
                          注意：平时不放玻璃，也顺带省掉一次每帧截屏。
                        */}
                        {pressed ? (
                            <LiquidGlassView
                                preset="compactControl"
                                borderRadius={999}
                                iridescence={0.5}
                                interactive
                                style={StyleSheet.absoluteFill}
                            />
                        ) : (
                            <View
                                style={[
                                    StyleSheet.absoluteFill,
                                    {
                                        borderRadius: 999,
                                        backgroundColor: isDark ? "rgba(255,255,255,0.12)" : "rgba(255,255,255,0.38)",
                                    },
                                ]}
                            />
                        )}
                    </Animated.View>
                )}
                {/* 手势层：box-none 让点击穿透到下面的 tab，只接管滑动 */}
                <View pointerEvents="box-none" style={StyleSheet.absoluteFill} {...panResponder.panHandlers} />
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
                        <Pressable
                            key={route.key}
                            onPress={() => goTo(index)}
                            onPressIn={() => {
                                setPressed(true);
                                Animated.spring(scale, {toValue: 1.12, useNativeDriver: true, friction: 5, tension: 90}).start();
                            }}
                            onPressOut={() => {
                                setPressed(false);
                                Animated.spring(scale, {toValue: 1, useNativeDriver: true, friction: 6}).start();
                            }}
                            style={styles.tab}>
                            <View style={styles.tabInner} pointerEvents="none">
                                {icon}
                                <Text numberOfLines={1} style={[styles.tabLabel, {color}, focused && {fontWeight: "700"}]}>
                                    {label}
                                </Text>
                            </View>
                        </Pressable>
                    );
                })}
            </GlassHost>
            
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
    /* ── 库官方样式（数值照抄 example/src/GlassTabBar.tsx）── */
    libBar: {
        left: 24,
        right: 24,
        height: 64,
    },
    libTabRow: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-around",
    },
    libTab: {alignItems: "center", minWidth: 56, paddingVertical: 6},
    libTabLabel: {fontSize: 11, marginTop: 2},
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
    /*
     * 手势层必须和玻璃条「完全重合」。
     * 玻璃条在 wrap 的 paddingHorizontal(34) 之后开始，手势层也必须是 34；
     * 之前这里写 16，两层坐标系错开 18px，点按就会整体偏移（点首页跳到工具箱）。
     */
    gesture: {
        position: "absolute",
        left: 34,
        right: 34,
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
