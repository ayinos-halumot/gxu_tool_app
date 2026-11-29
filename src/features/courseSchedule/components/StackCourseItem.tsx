import {StyleSheet, View} from "react-native";
import {useCourseData} from "@/hooks/useCourseData.ts";
import React, {memo, useMemo} from "react";
import {Color} from "@/shared/color.ts";
import {UnPressable} from "@/components/un-ui";
import {LiquidGlassView} from "react-native-liquid-glassmorphism";
import {getGlassCapability} from "@/shared/glass.ts";
import Flex from "@/components/un-ui/Flex.tsx";
import {Badge, Text, useTheme} from "@rneui/themed";
import {Icon} from "@/components/un-ui/Icon.tsx";
import {useBlocksColor} from "@/features/courseSchedule/hooks/useBlocksColor.ts";
import {useConflictCourseStore} from "@/features/courseSchedule/stores/useConflictCourseStore.ts";
import {CourseClass} from "@/class/jw/course.ts";
import {useShallow} from "zustand/react/shallow";
import {useUserConfig} from "@/hooks/useUserConfig.ts";

interface StackCourseItemProps {
    course: CourseClass[];
    activeCourse: string;
    timeRange: [number, number];
    onPress?: (courses: CourseClass[]) => void;
    showReschedule?: boolean;
    /** 是否用真玻璃；课程块密集的页面（全课表/班级课表）必须传 false */
    glass?: boolean;
}

export const StackCourseItem = memo(
    ({course, activeCourse, timeRange, onPress, showReschedule, glass = true}: StackCourseItemProps) => {
        const parsed = useMemo(() => course.map(c => c._ori), [course]);
        const toKey = (c: (typeof parsed)[0]) => c.courseName + "_" + c.teacher;
        const activeParsed = useMemo(
            () => parsed.find(c => toKey(c) === activeCourse) ?? parsed[0],
            [parsed, activeCourse],
        );
        const {store} = useCourseData();
        const {store: conflictStore} = useConflictCourseStore();
        const timeSpanHeight = store(s => s.theme.timeSpanHeight);
    const courseItemRadius = store(s => s.theme.courseItemRadius) ?? 2;
    /** 液态玻璃外观参数（用户可调） */
    const glassCfg = useUserConfig().store(s => s.glass);
        const courseItemMargin = store(s => s.theme.courseItemMargin);
        const {theme} = useTheme();
        const {getColor} = useBlocksColor();

        const courseCodes = useMemo(() => parsed.map(c => toKey(c)).sort(), [parsed]);
        const storedActive = conflictStore(s => s.getActive(courseCodes));
        const effectiveActive = storedActive ?? activeCourse;

        const active = parsed.find(c => toKey(c) === effectiveActive) ?? parsed[0];

        const handlePress = () => {
            onPress?.(course);
        };

        const span = timeRange[1] - timeRange[0] + 1;
        const y = timeRange[0] - 1;

        const baseColor = getColor({title: active.courseName, kind: "course"}) ?? theme.colors.primary;
        // 课程块保持基本不透明：叠在壁纸上也要能看清课程名
    const backgroundColor = Color(baseColor).setAlpha(theme.mode === "light" ? 0.92 : 0.86).rgbaString;
    // 玻璃模式染色：淡一些，保留课程色标识又能透出壁纸
    const glassTint = Color(baseColor).setAlpha(theme.mode === "light" ? 0.42 : 0.34).rgbaString;
    const textColor = Color.mix(baseColor, theme.colors.black, 0.82).rgbaString;
    const useRealGlass = glass && glassCfg.enabled && getGlassCapability().useRealGlass;

        const styles = useMemo(
            () =>
                StyleSheet.create({
                    container: {
                        position: "absolute",
                        width: "96%",
                        marginHorizontal: "2%",
                        borderRadius: courseItemRadius,
                    overflow: "hidden",
                    borderWidth: 1,
                    borderColor: theme.mode === "light" ? "rgba(255,255,255,0.42)" : "rgba(255,255,255,0.14)",
                    shadowColor: "#000",
                    shadowOpacity: 0.07,
                    shadowRadius: 3,
                    shadowOffset: {width: 0, height: 1},
                    elevation: 1,
    
                        height: span * timeSpanHeight - courseItemMargin * 2,
                        top: y * timeSpanHeight + courseItemMargin,
                    },
                    /** 静态兜底背景 */
                staticBg: {
                    borderRadius: courseItemRadius,
                    borderWidth: 1,
                    borderColor: theme.mode === "light" ? "rgba(255,255,255,0.42)" : "rgba(255,255,255,0.14)",
                    shadowColor: "#000",
                    shadowOpacity: 0.07,
                    shadowRadius: 3,
                    shadowOffset: {width: 0, height: 1},
                    backgroundColor: backgroundColor,
                },
                text: {
                        textAlign: "center",
                        color: textColor,
                        fontSize: 10,
                    },
                    badge: {
                        backgroundColor: Color.mix(theme.colors.primary, theme.colors.background, 0.35).setAlpha(0.95)
                            .rgbaString,
                        height: 16,
                        borderWidth: 1.5,
                        borderColor: theme.colors.primary,
                    },
                    badgeContainer: {
                        position: "absolute",
                        top: -8,
                        right: -8,
                        zIndex: 1,
                    },
                }),
            [span, y, store(useShallow(s => s.theme)), baseColor],
        );

        const content = (
            <>
                    {course.length > 1 && (
                        <Badge
                            value={course.length}
                            status="primary"
                            textStyle={{fontSize: 11, fontWeight: "bold"}}
                            containerStyle={styles.badgeContainer}
                            badgeStyle={styles.badge}
                        />
                    )}
                    <Flex
                        direction="column"
                        gap={2}
                        style={{
                            padding: 4,
                            height: "100%",
                            overflow: "hidden",
                        }}
                        align="center">
                        <Text style={[styles.text, {fontWeight: "bold"}]} numberOfLines={5}>
                            {showReschedule && active.isRescheduled && (
                                <Text style={{color: theme.colors.warning}}>（调）</Text>
                            )}
                            {active.courseName}
                        </Text>
                        {!!active.venueName && (
                            <Text style={styles.text}>
                                <Icon name="map-marker" size={10} color={textColor} />
                                {"\n" + active.venueName.replace("-", "\n")}
                            </Text>
                        )}
                        {!!active.teacher && (
                            <Text style={styles.text} ellipsizeMode="tail" numberOfLines={5}>
                                <Icon name="account" style={styles.text} />
                                {"\n" + active.teacher}
                            </Text>
                        )}
                    </Flex>
            </>
        );
        return (
            <UnPressable style={styles.container} onPress={handlePress}>
                {/* 内容放在玻璃 children 里，折射/倒影/交互光晕才生效 */}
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
    },
);
