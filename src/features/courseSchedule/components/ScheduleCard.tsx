import {Divider, Text, useTheme} from "@rneui/themed";
import {StyleSheet, View} from "react-native";
import React, {useCallback, useContext, useEffect, useMemo, useRef, useState} from "react";
import {ScheduleHeaderContext} from "@/features/courseSchedule/components/ScheduleHeaderContext.tsx";
import Flex from "@/components/un-ui/Flex.tsx";
import {Icon} from "@/components/un-ui/Icon.tsx";
import moment from "moment";
import {getWeekOfDate} from "@/features/courseSchedule/utils/weekOfDate.ts";
import {Color} from "@/shared/color.ts";
import {usePagerView} from "react-native-pager-view";
import {useUserConfig} from "@/hooks/useUserConfig.ts";
import {UnJsonEditor, UnPressable, UnText} from "@/components/un-ui";
import {TimeScheduleView} from "@/components/tool/infoQuery/courseSchedule/TimeScheduleView.tsx";
import {useJwAccount} from "@/core/auth/Jw/hooks/useJwAccount";
import type {ScheduleScope} from "@/features/courseSchedule/repo/personalSchedule";
import {PracticalCourseList} from "@/features/courseSchedule/components/PracticalCourseList.tsx";
import {useJwAuth} from "@/core/auth/Jw/hooks/useJwAuth.ts";
import {useUnifiedAuth} from "@/core/auth/unified/hook/useUnifiedAuth.ts";
import {useAttendanceAuth} from "@/core/auth/attendance/hooks/useAttendanceAuth.ts";
import {CourseClass} from "@/class/jw/course.ts";
import {NextEventBanner} from "@/features/courseSchedule/components/NextEventBanner.tsx";
import {MainBottomSheet} from "@/features/courseSchedule/components/sheets/MainBottomSheet.tsx";
import {useScheduleCardData} from "@/features/courseSchedule/hooks/detail/useScheduleCardData.ts";
import {Schedule} from "gxu-tool-adapters/jw";
import {ExamWithMeta} from "@/features/examInfo/type/exam.types.ts";
import {useTimelineLayers} from "@/features/courseSchedule/hooks/useTimelineLayers.tsx";
import {useShift} from "../hooks/detail/useShift";
import {timelineEvents} from "../utils/timelineEvents";
import {SolarTermBadge} from "./SolarTerms/SolarTermBadge";

// 菜单的类型
export type SheetState =
    | {type: "closed"}
    | {type: "menu"}
    | {type: "setting"}
    | {type: "share"}
    | {type: "customEvents"; eventId?: number}
    | {type: "courseDetail"; course: Schedule["theoryList"][number]}
    | {type: "examDetail"; exam: ExamWithMeta}
    | {type: "courseConflict"; courses: CourseClass[]; day: moment.Moment};

/**
 * 课表
 * @constructor
 */
export function ScheduleCard() {
    const {store: ucStore} = useUserConfig();
    const devMode = ucStore(s => s.devMode);
    const {theme} = useTheme();

    const {authState: JWAuthState} = useJwAuth();
    const {authState: unifiedAuthState} = useUnifiedAuth();
    const {authState: attendanceAuthState} = useAttendanceAuth();

    const year = +ucStore(s => s.jw.year);
    const term = ucStore(s => s.jw.term);

    const {account} = useJwAccount();
    const logicalTerm =
        term === 1 || term === 3 || term === "3" ? 1 : term === 2 || term === 12 || term === "12" ? 2 : null;
    const inputError = !Number.isInteger(year) || year <= 0 ? "请选择有效学年" : !logicalTerm ? "暂不支持该学期" : null;

    const scope: ScheduleScope | null =
        account?.username && !inputError && logicalTerm ? {username: account.username, year, term: logicalTerm} : null;

    const {
        courseItem,
        examInfo,
        practiceList,
        startDay,
        holidayItems,
        refresh,
        refreshing,
        customEvents,
        customItems,
        customOwner,
        weekCount,
    } = useScheduleCardData(year, logicalTerm ?? 1);
    const pagerView = usePagerView({pagesAmount: weekCount || 20});
    const {...rest} = pagerView;

    // 组装网格渲染图层
    const timelineLayers = useTimelineLayers(
        {
            courses: courseItem,
            holidays: holidayItems,
            exams: examInfo,
            startDay,
            customItems,
        },
        {
            onCoursePress: item => setSheet({type: "courseDetail", course: item.raw}),
            onExamPress: exam => setSheet({type: "examDetail", exam}),
            onConflictPress: (courses, day) => setSheet({type: "courseConflict", courses, day}),
            onCustomEventPress: eventId => setSheet({type: "customEvents", eventId}),
        },
    );
    const practiceItems = practiceList ?? [];

    const shiftRules = useShift().store(state => state.shiftRules);
    const allScheduleEvents = useMemo(
        () => timelineEvents(timelineLayers, startDay, shiftRules),
        [timelineLayers, startDay, shiftRules],
    );

    const [sheet, setSheet] = useState<SheetState>({type: "closed"});

    useEffect(() => {
        setSheet({type: "closed"});
    }, [scope?.username, year, term, customOwner]);

    const realCurrentWeek = getWeekOfDate(moment(), startDay);

    // —— 把标题栏的状态与回调交给首页的固定顶栏渲染（卡片本身不再画标题）——
    // 关键：回调放进 ref，useEffect 的依赖只保留原始值（字符串/布尔/数字），
    // 否则每次渲染函数引用都变，会 setState → 重渲染 → 再 setState 无限循环，拖死 JS 线程。
    const setScheduleHeader = useContext(ScheduleHeaderContext).setState;
    const handlersRef = useRef({refresh, setSheet, rest});
    handlersRef.current = {refresh, setSheet, rest};
    const authKey = `${JWAuthState?.status ?? ""}|${unifiedAuthState?.status ?? ""}|${
        attendanceAuthState?.status ?? ""
    }`;
    const showHistory = rest.activePage + 1 !== realCurrentWeek;

    useEffect(() => {
        setScheduleHeader({
            authStates: authKey.split("|"),
            refreshing,
            onRefresh: () => handlersRef.current.refresh(),
            onOpenMenu: () => handlersRef.current.setSheet({type: "menu"}),
            showHistory,
            onGoCurrent: () => handlersRef.current.rest.setPage(realCurrentWeek - 1),
            solarTerm: <SolarTermBadge />,
        });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [authKey, refreshing, showHistory, realCurrentWeek, setScheduleHeader]);

    useEffect(() => () => setScheduleHeader(null), [setScheduleHeader]);

    const style = useMemo(
        () =>
            StyleSheet.create({
                menuItem: {
                    flexDirection: "row",
                    gap: 16,
                    paddingVertical: 14,
                    paddingHorizontal: 8,
                    alignItems: "center",
                    borderBottomWidth: StyleSheet.hairlineWidth,
                    borderBottomColor: theme.colors.greyOutline,
                },
            }),
        [theme],
    );

    return (
        <View>
            {/* 标题栏已移到 HomeScreen 的固定顶栏，这里不再重复渲染 */}
            <NextEventBanner items={allScheduleEvents} startDay={startDay} ready={true} />
            <TimeScheduleView
                showDate
                showTimeSpanHighlight
                showDayHighlight
                startDay={startDay}
                pageView={pagerView}
                scheduleItems={timelineLayers}
            />
            <Divider />
            <PracticalCourseList courseList={practiceItems} />
            {devMode && (
                <Flex gap={8} style={{paddingHorizontal: 12}} direction="column">
                    <ScheduleDataDebugCard label="查看课程数据" data={courseItem} />
                    <ScheduleDataDebugCard label="查看实践课数据" data={practiceItems} />
                </Flex>
            )}
            <MainBottomSheet
                sheet={sheet}
                setSheet={setSheet}
                pageViewRest={rest}
                examInfo={examInfo}
                customEvents={customEvents}
                year={year}
                term={logicalTerm ?? 1}
                weekCount={weekCount}
            />
        </View>
    );
}

function ScheduleDataDebugCard({label, data}: {label: string; data: any}) {
    const {theme} = useTheme();
    const [modalOpen, setModalOpen] = useState(false);

    const styles = StyleSheet.create({
        card: {
            padding: 6,
            borderRadius: 4,
            backgroundColor: Color(theme.colors.error).setAlpha(theme.mode === "light" ? 0.5 : 0.3).rgbaString,
        },
    });
    return (
        <Flex>
            <UnPressable onPress={() => setModalOpen(true)}>
                <Flex style={styles.card} justify="flex-start" gap={4}>
                    <Icon name="console" size={16} />
                    <UnText weight="bold" size={16}>
                        {label}
                    </UnText>
                </Flex>
            </UnPressable>
            <UnJsonEditor.Modal readOnly visible={modalOpen} onClose={() => setModalOpen(false)} value={data} />
        </Flex>
    );
}
