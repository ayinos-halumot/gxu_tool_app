import {createContext, useContext} from "react";
import type {ReactNode} from "react";

/**
 * 课表顶栏状态
 *
 * 作用：把 ScheduleCard 内部的账号状态 / 刷新 / 翻周等状态与回调，
 *      交给首页固定在顶部的标题栏渲染，避免卡片内自己画一条标题。
 *
 * 修改注意：新增字段时同步更新 HomeScreen 的顶栏渲染与 ScheduleCard 的注册逻辑。
 */
export interface ScheduleHeaderState {
    /** 三个系统的登录状态（教务 / 统一认证 / 考勤），值为 status 字符串 */
    authStates: (string | undefined)[];
    /** 是否正在刷新 */
    refreshing: boolean;
    /** 点击刷新 */
    onRefresh: () => void;
    /** 点击「更多」打开菜单弹层 */
    onOpenMenu: () => void;
    /** 是否需要显示「回到本周」按钮 */
    showHistory: boolean;
    /** 回到本周 */
    onGoCurrent: () => void;
    /** 节气徽标（可选） */
    solarTerm?: ReactNode;
}

interface ScheduleHeaderContextValue {
    state: ScheduleHeaderState | null;
    setState: (s: ScheduleHeaderState | null) => void;
}

export const ScheduleHeaderContext = createContext<ScheduleHeaderContextValue>({
    state: null,
    setState: () => undefined,
});

export const useScheduleHeader = () => useContext(ScheduleHeaderContext);
