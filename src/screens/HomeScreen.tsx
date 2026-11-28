import {Animated, Pressable, ScrollView, StyleSheet, Text, View} from "react-native";
import {ScheduleCard} from "@/features/courseSchedule/components/ScheduleCard.tsx";
import React, {useCallback, useRef, useState} from "react";
import {UpdateCard} from "@/components/UpdateCard.tsx";
import {useSafeAreaInsets} from "react-native-safe-area-context";
import {LiquidGlassView} from "react-native-liquid-glassmorphism";
import {
    ScheduleHeaderContext,
    ScheduleHeaderState,
} from "@/features/courseSchedule/components/ScheduleHeaderContext.tsx";
import {Icon} from "@/components/un-ui/Icon.tsx";
import {useTheme} from "@rneui/themed";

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
                    contentContainerStyle={{gap: 8, paddingTop: headerHeight + 6, paddingBottom: 96 + insets.bottom + 24}}>
                    <UpdateCard />
                    <ScheduleCard />
                </ScrollView>

                {/* 固定标题栏（绝对定位在最上层） */}
                <View style={[styles.bar, {paddingTop: insets.top, height: headerHeight}]} pointerEvents="box-none">
                    {/*
                      顶部霜化玻璃：用库自己的 LiquidGlassView(regular=霜化)，
                      不用 @react-native-community/blur —— 后者在 Android 传 blurRadius 会整屏黑。
                    */}
                    <LiquidGlassView
                        pointerEvents="none"
                        variant="regular"
                        intensity={60}
                        thickness={1}
                        edgeReflectionStrength={0.6}
                        legibilityFloor={0.2}
                        borderRadius={0}
                        style={StyleSheet.absoluteFill}
                    />
                    {/* 再垫一层很薄的底色，确保内容不会在标题栏下清晰透出 */}
                    <View
                        pointerEvents="none"
                        style={[
                            StyleSheet.absoluteFill,
                            {
                                backgroundColor:
                                    theme.mode === "dark"
                                        ? "rgba(16,18,20,0.42)"
                                        : "rgba(249,250,251,0.42)",
                            },
                        ]}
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

                {/* 底部强模糊：让滚到底部的内容也被吃掉，和顶部形成上下呼应 */}
                <View
                    pointerEvents="none"
                    style={[styles.bottomBlur, {height: 96 + insets.bottom}]}>
                    <LiquidGlassView
                        pointerEvents="none"
                        variant="regular"
                        intensity={60}
                        thickness={1}
                        edgeReflectionStrength={0.6}
                        legibilityFloor={0.2}
                        borderRadius={0}
                        style={StyleSheet.absoluteFill}
                    />
                    <View
                        style={[
                            StyleSheet.absoluteFill,
                            {
                                backgroundColor:
                                    theme.mode === "dark"
                                        ? "rgba(16,18,20,0.38)"
                                        : "rgba(249,250,251,0.38)",
                            },
                        ]}
                    />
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
    bottomBlur: {
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 15,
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
 * 作用：顶栏可互动组件统一用这个——圆形半透明底 + 按压缩放反馈。
 *      深色/浅色各自一档底色，避免在壁纸上糊成一团。
 *
 * 修改注意：size 决定圆角（= size / 2），不要再用方角。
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
    const scale = useRef(new Animated.Value(1)).current;
    const to = (v: number) => Animated.spring(scale, {toValue: v, useNativeDriver: true, friction: 6}).start();
    return (
        <Pressable onPress={onPress} disabled={disabled} onPressIn={() => to(0.88)} onPressOut={() => to(1)}>
            <Animated.View
                style={{
                    width: size,
                    height: size,
                    borderRadius: size / 2,
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: dark ? "rgba(255,255,255,0.10)" : "rgba(255,255,255,0.34)",
                    borderWidth: 1,
                    borderColor: dark ? "rgba(255,255,255,0.14)" : "rgba(255,255,255,0.55)",
                    transform: [{scale}],
                    opacity: disabled ? 0.5 : 1,
                }}>
                {children}
            </Animated.View>
        </Pressable>
    );
}
