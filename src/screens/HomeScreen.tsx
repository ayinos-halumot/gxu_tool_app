import {Animated, Pressable, ScrollView, StyleSheet, Text, View} from "react-native";
import {ScheduleCard} from "@/features/courseSchedule/components/ScheduleCard.tsx";
import React, {useCallback, useRef, useState} from "react";
import {UpdateCard} from "@/components/UpdateCard.tsx";
import {useSafeAreaInsets} from "react-native-safe-area-context";
import {LiquidGlassView} from "react-native-liquid-glassmorphism";
import {useIsFocused} from "@react-navigation/native";
import {
    ScheduleHeaderContext,
    ScheduleHeaderState,
} from "@/features/courseSchedule/components/ScheduleHeaderContext.tsx";
import {Icon} from "@/components/un-ui/Icon.tsx";
import {useTheme} from "@rneui/themed";
import {useUserConfig} from "@/hooks/useUserConfig.ts";

/**
 * 首页（课表）
 *
 * 结构：顶部是一条固定不滚动的标题栏（日程表 + 账号状态 + 刷新 + 更多），
 *      下方滚动区承载课表。标题栏叠一层强模糊，内容滚到栏下方会被吃掉。
 *      标题栏的按钮状态由 ScheduleCard 通过 ScheduleHeaderContext 注册上来。
 *
 * 修改注意：
 *   1. 顶栏高度 = 状态栏 + TITLE_BAR_H，滚动区 paddingTop 必须与之对齐，否则会重叠；
 *   2. 不要在 ScheduleCard 里再画标题，标题只在这里出现一次。
 */
const TITLE_BAR_H = 56;

export function HomeScreen() {
    // 切到别的 tab 时暂停顶栏玻璃的每帧截屏
    const focused = useIsFocused();
    /** 液态玻璃外观参数（用户可调） */
    const glass = useUserConfig().store(s => s.glass);
    /** 关掉「启用真玻璃」时退回普通 View */
    const GlassHost: any = glass.enabled ? LiquidGlassView : View;
    const insets = useSafeAreaInsets();
    const {theme} = useTheme();
    const [header, setHeader] = useState<ScheduleHeaderState | null>(null);
    // 只在内容真的变化时更新，避免重复 setState 引起死循环
    const headerRef = useRef<ScheduleHeaderState | null>(null);
    const updateHeader = useCallback((next: ScheduleHeaderState | null) => {
        const prev = headerRef.current;
        const same =
            prev === next ||
            (prev &&
                next &&
                prev.refreshing === next.refreshing &&
                prev.showHistory === next.showHistory &&
                prev.authStates.join("|") === next.authStates.join("|"));
        if (!same) {
            headerRef.current = next;
            setHeader(next);
        }
    }, []);
    const headerHeight = insets.top + TITLE_BAR_H;

    return (
        <ScheduleHeaderContext.Provider value={{state: header, setState: updateHeader}}>
            <View style={styles.root}>
                <ScrollView
                    bounces={true}
                    showsVerticalScrollIndicator={false}
                    nestedScrollEnabled={true}
                    contentContainerStyle={{gap: 8, paddingTop: headerHeight + 6, paddingBottom: 100 + insets.bottom}}>
                    <UpdateCard />
                    <ScheduleCard />
                </ScrollView>

                {/* 固定标题栏（绝对定位在最上层） */}
                <View style={[styles.bar, {paddingTop: insets.top, height: headerHeight}]} pointerEvents="box-none">
                    {/*
                      顶部霜化玻璃：用库自己的 LiquidGlassView(regular=霜化)，
                      不用 @react-native-community/blur —— 后者在 Android 传 blurRadius 会整屏黑。
                    */}
                    {/*
                      顶栏霜化：按库规范只调三个属性，不再自己叠底色。
                        preset         —— navigationBar（内容从下面滚过）
                        legibilityFloor—— 标题/图标下面自适应垫纱
                        tintColor      —— 唯一正确的调色手段
                        edgeReflectionStrength —— 标题区文字密集，压低边缘镜像避免看成噪点
                    */}
                    <GlassHost
                        pointerEvents="none"
                        {...(glass.enabled ? {preset: "navigationBar"} : {})}
                        paused={!focused}
                        intensity={glass.intensity}
                        legibilityFloor={glass.legibility}
                        edgeReflectionStrength={glass.edgeReflection}
                        brightness={glass.brightness}
                        tintColor={theme.mode === "dark" ? "rgba(16,18,20,0.38)" : "rgba(249,250,251,0.4)"}
                        style={StyleSheet.absoluteFill}
                    />
                    <View style={styles.barInner}>
                        <View style={styles.barLeft}>
                            <Text style={[styles.title, {color: theme.colors.grey0}]}>日程表</Text>
                            {header?.authStates?.map((status, idx) => (
                                <Icon
                                    key={idx}
                                    name={
                                        status !== "authenticated"
                                            ? "account-network-off-outline"
                                            : "account-network-outline"
                                    }
                                    size={20}
                                    color={status !== "authenticated" ? theme.colors.error : theme.colors.success}
                                />
                            ))}
                            {header?.solarTerm}
                        </View>
                        <View style={styles.barRight}>
                            <RoundGlassButton
                                onPress={() => header?.onRefresh()}
                                disabled={header?.refreshing}
                                dark={theme.mode === "dark"}>
                                <Icon name={header?.refreshing ? "loading" : "refresh"} size={20} />
                            </RoundGlassButton>
                            {header?.showHistory && (
                                <RoundGlassButton onPress={() => header?.onGoCurrent()} dark={theme.mode === "dark"}>
                                    <Icon name="history" size={20} />
                                </RoundGlassButton>
                            )}
                            <RoundGlassButton onPress={() => header?.onOpenMenu()} dark={theme.mode === "dark"}>
                                <Icon name="menu" size={20} />
                            </RoundGlassButton>
                        </View>
                    </View>
                </View>

                </View>
        </ScheduleHeaderContext.Provider>
    );
}

const styles = StyleSheet.create({
    root: {flex: 1},
    bar: {
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 20,
        justifyContent: "flex-end",
    },
    barInner: {
        height: TITLE_BAR_H,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 14,
    },
    barLeft: {flexDirection: "row", alignItems: "center", gap: 8},
    barRight: {flexDirection: "row", alignItems: "center", gap: 16},
    title: {fontSize: 22, fontWeight: "700", letterSpacing: -0.2},
});

/**
 * 圆形玻璃按钮
 *
 * 顶栏的可互动控件：圆形玻璃 + 按压缩放反馈。
 * 材质走库的 compactControl 预设（小控件专用），可读性用 legibilityFloor 垫纱，
 * 不再手写半透明底和描边——描边交给库的 rim。
 */
function RoundGlassButton({
    children,
    onPress,
    disabled,
    size = 40,
    dark,
}: {
    children: React.ReactNode;
    onPress?: () => void;
    disabled?: boolean;
    size?: number;
    dark?: boolean;
}) {
    const glassCfg = useUserConfig().store(s => s.glass);
    const scale = useRef(new Animated.Value(1)).current;
    const to = (v: number) => Animated.spring(scale, {toValue: v, useNativeDriver: true, friction: 6}).start();
    return (
        <Pressable onPress={onPress} disabled={disabled} onPressIn={() => to(0.88)} onPressOut={() => to(1)}>
            <Animated.View style={{transform: [{scale}], opacity: disabled ? 0.5 : 1}}>
                <LiquidGlassView
                    preset="compactControl"
                    intensity={glassCfg.intensity}
                    legibilityFloor={glassCfg.legibility}
                    edgeReflectionStrength={glassCfg.edgeReflection}
                    tintColor={dark ? "rgba(255,255,255,0.08)" : "rgba(255,255,255,0.3)"}
                    style={{
                        width: size,
                        height: size,
                        borderRadius: size / 2,
                        alignItems: "center",
                        justifyContent: "center",
                    }}>
                    {children}
                </LiquidGlassView>
            </Animated.View>
        </Pressable>
    );
}
