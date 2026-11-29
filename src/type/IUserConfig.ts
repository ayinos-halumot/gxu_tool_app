import {PressableAndroidRippleConfig} from "react-native";
import {SchoolTerms, SchoolTermValue, SchoolYearValue} from "@/type/global.ts";
import {Course} from "@/type/infoQuery/course/course.ts";
import {DefaultUserTheme} from "@/shared/theme.ts";
import moment from "moment";
import {IUserActivity} from "@/type/app/activity.ts";

export interface IUserConfig {
    /** 主题相关配置 */
    theme: IUserTheme;
    /** 部分教务配置 */
    jw: IUserJwConfig;
    /** 偏好配置 */
    preference: IUserPreference;
    /** 各学期日程 */
    activity: IUserActivity;
    /** 开发者模式 */
    devMode: boolean;
    /** 液态玻璃外观（每类组件各自一套参数） */
    glass: IUserGlassConfig;
}

/**
 * 单个组件的玻璃参数
 *
 * 全部对应库 react-native-liquid-glassmorphism 的真实属性，语义照官方文档，不改名不美化。
 */
export interface IGlassParams {
    /** 预设材质：navigationBar / floatingTabBar / cardOverMedia / compactControl / frosted / crystal */
    preset: "navigationBar" | "floatingTabBar" | "cardOverMedia" | "compactControl" | "frosted" | "crystal";
    /** regular=霜化自适应（偏实）｜clear=通透折射 */
    variant: "regular" | "clear";
    /** 模糊强度 0~100 */
    intensity: number;
    /** 显式模糊半径 dp 0~30，会覆盖 intensity */
    blurRadius: number;
    /** 压暗遮罩 0~1 */
    dim: number;
    /** 边缘镜像反射 0~1（仅 Android） */
    edgeReflectionStrength: number;
    /** 液态体积 / 折射深度 0~2 */
    thickness: number;
    /** 圆角 dp 0~40 */
    borderRadius: number;
    /** 亮边 */
    rim: boolean;
    /** 高光 */
    specular: boolean;
    /** 触摸光晕（需要 children） */
    interactive: boolean;
    /** 染色，空字符串表示不染色 */
    tintColor: string;
}

export interface IUserGlassConfig {
    tabBar: IGlassParams;
    card: IGlassParams;
    header: IGlassParams;
    courseItem: IGlassParams;
}

const baseGlass: Omit<IGlassParams, "preset" | "variant" | "borderRadius"> = {
    intensity: 60,
    blurRadius: 0,
    dim: 0,
    edgeReflectionStrength: 1,
    thickness: 1,
    rim: true,
    specular: true,
    interactive: true,
    tintColor: "",
};

export const defaultGlassConfig: IUserGlassConfig = {
    tabBar: {...baseGlass, preset: "cardOverMedia", variant: "clear", borderRadius: 32},
    card: {...baseGlass, preset: "cardOverMedia", variant: "clear", borderRadius: 24},
    header: {...baseGlass, preset: "navigationBar", variant: "regular", borderRadius: 0},
    courseItem: {...baseGlass, preset: "cardOverMedia", variant: "clear", borderRadius: 5},
};

/** 用户教务配置 */
export interface IUserJwConfig {
    /** 学年 */
    year: SchoolYearValue | number;
    /** 学期 */
    term: SchoolTermValue;
    /** 当前课表起始 */
    startDay: string;
}

/** 偏好配置 */
export interface IUserPreference {
    /** 课程元素详情 */
    courseDetail: Record<keyof Omit<Course, "queryModel" | "userModel" | "backgroundColor">, IDetailItem>;
}

/** 元素详情元素 */
export interface IDetailItem {
    /** 是否展示 */
    show: boolean;
    /** 对应的标签 */
    label: string;
}

/** 用户主题配置 */
export interface IUserTheme {
    /** 主题色 */
    primaryColor: string;
    /** 背景图链接 */
    bgUrl: string;
    /** 背景透明度 */
    bgOpacity: number;
    ripple: PressableAndroidRippleConfig;
}

export const defaultUserConfig: IUserConfig = {
    theme: DefaultUserTheme,
    glass: defaultGlassConfig,
    jw: {
        year: ("" +
            (moment().isBefore(moment("8", "M"), "M") ? moment().year() - 1 : moment().year())) as SchoolYearValue,
        term: moment().isBetween(moment("02", "MM"), moment("07", "MM"), "month", "[]")
            ? SchoolTerms[1][0]
            : SchoolTerms[0][0],
        startDay: "2025-09-08",
    },
    activity: {
        data: [],
    },
    devMode: false,
    preference: {
        courseDetail: {
            kcmc: {label: "课程名称", show: true},
            cdmc: {label: "地点", show: true},
            khfsmc: {label: "考核方式", show: true},
            xm: {label: "上课教师", show: true},
            xf: {label: "学分", show: true},
            bklxdjmc: {label: "", show: false},
            cd_id: {label: "", show: false},
            cdbh: {label: "", show: false},
            cdlbmc: {label: "", show: false},
            cxbj: {label: "", show: false},
            cxbjmc: {label: "", show: false},
            date: {label: "", show: false},
            dateDigit: {label: "", show: false},
            dateDigitSeparator: {label: "", show: false},
            day: {label: "", show: false},
            jc: {label: "", show: false},
            jcor: {label: "", show: false},
            jcs: {label: "", show: false},
            jgh_id: {label: "", show: false},
            jgpxzd: {label: "", show: false},
            jxb_id: {label: "", show: false},
            jxbmc: {label: "", show: false},
            jxbsftkbj: {label: "", show: false},
            jxbzc: {label: "", show: false},
            kcbj: {label: "", show: false},
            kch: {label: "", show: false},
            kch_id: {label: "", show: false},
            kclb: {label: "", show: false},
            kcxszc: {label: "", show: false},
            kcxz: {label: "", show: false},
            kczxs: {label: "", show: false},
            kkzt: {label: "", show: false},
            lh: {label: "", show: false},
            listnav: {label: "", show: false},
            localeKey: {label: "", show: false},
            month: {label: "", show: false},
            oldjc: {label: "", show: false},
            oldzc: {label: "", show: false},
            pageTotal: {label: "", show: false},
            pageable: {label: "", show: false},
            pkbj: {label: "", show: false},
            px: {label: "", show: false},
            qqqh: {label: "", show: false},
            rangeable: {label: "", show: false},
            rk: {label: "", show: false},
            rsdzjs: {label: "", show: false},
            sfjf: {label: "", show: false},
            skfsmc: {label: "", show: false},
            sxbj: {label: "", show: false},
            totalResult: {label: "", show: false},
            xkbz: {label: "", show: false},
            xkrs: {label: "选课人数", show: true},
            xnm: {label: "", show: false},
            xqdm: {label: "", show: false},
            xqh1: {label: "", show: false},
            xqh_id: {label: "", show: false},
            xqj: {label: "", show: false},
            xqjmc: {label: "", show: false},
            xqm: {label: "", show: false},
            xqmc: {label: "", show: false},
            xsdm: {label: "", show: false},
            xslxbj: {label: "", show: false},
            year: {label: "", show: false},
            zcd: {label: "", show: false},
            zcmc: {label: "", show: false},
            zfjmc: {label: "", show: false},
            zhxs: {label: "", show: false},
            zxs: {label: "", show: false},
            zxxx: {label: "", show: false},
            zyfxmc: {label: "", show: false},
            zyhxkcbj: {label: "", show: false},
            zzmm: {label: "", show: false},
            zzrl: {label: "座位数", show: true},
        },
    },
};
