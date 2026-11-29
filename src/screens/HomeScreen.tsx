import {Pressable, ScrollView, StyleSheet, Text, View} from "react-native";
import {useSafeAreaInsets} from "react-native-safe-area-context";
import {useTheme} from "react-native-paper";
import {ScheduleCard} from "@/features/courseSchedule/components/ScheduleCard.tsx";
import {UpdateCard} from "@/components/UpdateCard.tsx";
import React, {useCallback, useRef, useState} from "react";
import {Icon} from "@/components/un-ui/Icon.tsx";
import {ScheduleHeaderContext, ScheduleHeaderState} from "@/features/courseSchedule/components/ScheduleHeaderContext.tsx";

/**
 * 首页（日程表）
 *
 * 顶部是一条固定不滚动的标题栏：MD3 的纯色 surface（**不是玻璃**），
 * 观感与工具箱/设置页的顶栏一致。标题栏里的账号状态、刷新、菜单由
 * ScheduleCard 通过 ScheduleHeaderContext 注册上来，卡片内不再自己画标题。
 *
 * 修改注意：
 *   1. 顶栏高度 = 状态栏 + TITLE_BAR_H，滚动区 paddingTop 必须与之一致；
 *   2. 这里只用 MD3 语义色（surface / onSurface / onSurfaceVariant），不写死色值。
 */
const TITLE_BAR_H = 56;

export function HomeScreen() {
    const insets = useSafeAreaInsets();
    const {colors} = useTheme();
    const [header, setHeader] = useState<ScheduleHeaderState | null>(null);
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
            <View style={{flex: 1, backgroundColor: colors.surface}}>
                <ScrollView
                    bounces={true}
                    showsVerticalScrollIndicator={false}
                    nestedScrollEnabled={true}
                    contentContainerStyle={{
                        gap: 8,
                        paddingTop: headerHeight + 6,
                        paddingBottom: 90 + insets.bottom,
                    }}>
                    <UpdateCard />
                    <ScheduleCard />
                </ScrollView>

                {/* 固定标题栏：MD3 纯色 surface */}
                <View
                    style={[
                        styles.bar,
                        {paddingTop: insets.top, height: headerHeight, backgroundColor: colors.surface},
                    ]}>
                    <View style={styles.barInner}>
                        <View style={styles.left}>
                            <Text style={[styles.title, {color: colors.onSurface}]}>日程表</Text>
                            <Pressable onPress={() => header?.onOpenMenu()} style={styles.authRow}>
                                {header?.authStates.map((s, i) => (
                                    <Icon
                                        key={i}
                                        name={
                                            s === "authenticated"
                                                ? "account-network-outline"
                                                : "account-network-off-outline"
                                        }
                                        size={22}
                                        color={s === "authenticated" ? "#4CAF50" : colors.error}
                                    />
                                ))}
                            </Pressable>
                            {header?.solarTerm}
                        </View>
                        <View style={styles.right}>
                            {header?.showHistory && (
                                <Pressable onPress={() => header?.onGoCurrent()} hitSlop={10}>
                                    <Icon name="history" size={22} color={colors.primary} />
                                </Pressable>
                            )}
                            <Pressable onPress={() => header?.onRefresh()} hitSlop={10}>
                                <Icon
                                    name={header?.refreshing ? "loading" : "refresh"}
                                    size={22}
                                    color={colors.onSurfaceVariant}
                                />
                            </Pressable>
                            <Pressable onPress={() => header?.onOpenMenu()} hitSlop={10}>
                                <Icon name="menu" size={22} color={colors.onSurfaceVariant} />
                            </Pressable>
                        </View>
                    </View>
                </View>
            </View>
        </ScheduleHeaderContext.Provider>
    );
}

const styles = StyleSheet.create({
    bar: {
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        justifyContent: "flex-end",
    },
    barInner: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 16,
        height: TITLE_BAR_H,
    },
    left: {flexDirection: "row", alignItems: "center", gap: 8, flex: 1},
    right: {flexDirection: "row", alignItems: "center", gap: 16},
    title: {fontSize: 22, fontWeight: "700"},
    authRow: {flexDirection: "row", alignItems: "center", gap: 4},
});
