import {StyleSheet, View} from "react-native";
import {useCourseData} from "@/hooks/useCourseData.ts";

import React, {memo, useMemo} from "react";
import {Color} from "@/shared/color.ts";
import {UnPressable} from "@/components/un-ui";
import Flex from "@/components/un-ui/Flex.tsx";
import {Text, useTheme} from "@rneui/themed";
import {Icon} from "@/components/un-ui/Icon.tsx";
import {useBlocksColor} from "@/features/courseSchedule/hooks/useBlocksColor.ts";
import {AttendanceSystemType as AST} from "@/type/api/auth/attendanceSystem.ts";
import {AttendanceStateIcon} from "@/features/courseSchedule/components/AttendanceStateIcon.tsx";
import {ScheduleTableItem} from "@/features/courseSchedule/type/schedule.ts";
import {useShallow} from "zustand/react/shallow";
import {LiquidGlassView} from "react-native-liquid-glassmorphism";
import {getGlassCapability} from "@/shared/glass.ts";
import {useUserConfig} from "@/hooks/useUserConfig.ts";

interface NewCourseItemProps {
    item: ScheduleTableItem;
    onPress?: (item: ScheduleTableItem) => void;
    conflictCount?: number;
    isRescheduled?: boolean;
    /**
     * 是否用真玻璃。
     * 课程块数量由当天课程决定：日程页通常 1~6 个，可以用；
     * 全课表那种一屏几十个的页面必须传 false，否则每帧几十次截屏直接卡死。
     */
    glass?: boolean;
}

export const NewCourseItem = memo(({item, onPress, conflictCount, isRescheduled, glass = true}: NewCourseItemProps) => {
    const {store} = useCourseData();
    const timeSpanHeight = store(s => s.theme.timeSpanHeight);
    const courseItemRadius = store(s => s.theme.courseItemRadius) ?? 2;
    /** 液态玻璃外观参数（用户可调） */
    const glassCfg = useUserConfig().store(s => s.glass);
    const courseItemMargin = store(s => s.theme.courseItemMargin);
    const {theme} = useTheme();
    const {getColor} = useBlocksColor();

    const span = item.end - item.begin + 1;
    const y = item.begin - 1;

    // Replicate legacy color logic
    const baseColor = item.color ?? getColor({title: item.title, kind: "course"}) ?? theme.colors.primary;
    // 静态兜底用的实底色
    const backgroundColor = Color(baseColor).setAlpha(theme.mode === "light" ? 0.92 : 0.86).rgbaString;
    // 玻璃模式下的染色：淡很多，让玻璃能透出壁纸，同时保留课程色标识
    const glassTint = Color(baseColor).setAlpha(theme.mode === "light" ? 0.42 : 0.34).rgbaString;
    const useRealGlass = glass && glassCfg.enabled && getGlassCapability().useRealGlass;
    const textColor = Color.mix(baseColor, theme.colors.black, 0.82).rgbaString;

    const styles = useMemo(
        () =>
            StyleSheet.create({
                /** 只负责几何与定位 */
                container: {
                    position: "absolute",
                    width: "96%",
                    marginHorizontal: "2%",
                    borderRadius: courseItemRadius,
                    overflow: "hidden",
                    height: span * timeSpanHeight - courseItemMargin * 2,
                    top: y * timeSpanHeight + courseItemMargin,
                },
                /** 静态兜底背景（真玻璃不可用或主动关闭时） */
                staticBg: {
                    borderRadius: courseItemRadius,
                    borderWidth: 1,
                    borderColor: theme.mode === "light" ? "rgba(255,255,255,0.42)" : "rgba(255,255,255,0.14)",
                    shadowColor: "#000",
                    shadowOpacity: 0.07,
                    shadowRadius: 3,
                    shadowOffset: {width: 0, height: 1},
                    elevation: 1,
                    backgroundColor: backgroundColor,
                },
                text: {
                    textAlign: "center",
                    color: textColor,
                    fontSize: 10,
                },
                icon: {
                    color: textColor,
                    fontSize: 10,
                },
                badge: {
                    position: "absolute",
                    top: 3,
                    right: 3,
                    minWidth: 16,
                    height: 16,
                    justifyContent: "center",
                    alignItems: "center",
                    zIndex: 1,
                    paddingHorizontal: 3,
                },
                badgeText: {
                    color: textColor,
                    fontSize: 9,
                    fontWeight: "bold",
                },
            }),
        [span, y, store(useShallow(s => s.theme)), baseColor, theme.mode],
    );

    /*
     * 课程块
     *
     * 关键结构：**内容必须是玻璃的 children**。
     * 如果把玻璃只当 absoluteFill 背景、文字平级盖上去，折射/倒影/交互光晕全部失效，
     * 看起来就是一块半透明色板（之前「做得奇怪」就是这么来的）。
     */
    const content = (
        <>
            {conflictCount && conflictCount > 1 && (
            <View style={styles.badge}>
            <Text style={styles.badgeText}>{conflictCount}</Text>
            </View>
            )}
            <Flex
            direction="column"
            gap={8}
            style={{
            padding: 4,
            paddingTop: conflictCount && conflictCount > 1 ? 18 : 4,
            height: "100%",
            overflow: "hidden",
            }}
            align="center">
            <Text style={[styles.text, {fontWeight: "bold"}]} numberOfLines={5}>
            {item.status && (
            <AttendanceStateIcon
            defaultColor={styles.text.color}
            state={item.status ?? AST.AttendanceState.NotStarted}
            />
            )}
            {(item.isShift || isRescheduled) && <Text style={styles.text}>（调）</Text>}
            {item.title}
            </Text>
            {item.subtitle && <Text style={styles.text}>{item.subtitle}</Text>}
            
            {!!item.location && (
            <Text style={styles.text}>
            <Icon name="map-marker" size={10} color={textColor} />
            {"\n" + item.location.replace("-", "\n")}
            </Text>
            )}
            
            {!!item.teacher && (
            <Text style={styles.text} ellipsizeMode="tail" numberOfLines={5}>
            <Icon name="account" style={styles.text} />
            {"\n" + item.teacher}
            </Text>
            )}
            </Flex>
        </>
    );

    return (
        <UnPressable
            style={styles.container}
            onPress={function () {
                return onPress?.(item);
            }}>
            {useRealGlass ? (
                <LiquidGlassView
                    preset="cardOverMedia"
                    intensity={glassCfg.intensity}
                    legibilityFloor={glassCfg.legibility}
                    edgeReflectionStrength={glassCfg.edgeReflection}
                    tintColor={glassTint}
                    style={[StyleSheet.absoluteFill, {borderRadius: courseItemRadius}]}>
                    {content}
                </LiquidGlassView>
            ) : (
                <View style={[StyleSheet.absoluteFill, styles.staticBg]}>{content}</View>
            )}
        </UnPressable>
    );
});
