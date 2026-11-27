import type {MaterialDesignIconsIconName} from "@react-native-vector-icons/material-design-icons";
import axios from "axios";
import {z} from "zod";
import {mmkv} from "@/store/mmkv";

// 每行依次为节气底色、强调色和文字色。
export const termColors = {
    立春: {surface: "#DCEEDB", accent: "#46754C", ink: "#233F2E"},
    雨水: {surface: "#D8EBEE", accent: "#386E80", ink: "#233E4B"},
    惊蛰: {surface: "#E5ECD0", accent: "#596C2C", ink: "#38432B"},
    春分: {surface: "#F1E2EA", accent: "#91566F", ink: "#523644"},
    清明: {surface: "#D9ECE7", accent: "#3C7565", ink: "#284C42"},
    谷雨: {surface: "#DCEAD1", accent: "#537640", ink: "#33492A"},
    立夏: {surface: "#D3EDE1", accent: "#34755A", ink: "#204B3B"},
    小满: {surface: "#ECECC8", accent: "#686E2D", ink: "#404522"},
    芒种: {surface: "#F2E7C3", accent: "#856724", ink: "#55431F"},
    夏至: {surface: "#F7E6B7", accent: "#99651F", ink: "#553B1C"},
    小暑: {surface: "#F8DED0", accent: "#A5593B", ink: "#5A382C"},
    大暑: {surface: "#F6D6CF", accent: "#A44739", ink: "#5B302C"},
    立秋: {surface: "#EFE1C9", accent: "#866638", ink: "#4F402B"},
    处暑: {surface: "#E5E7D4", accent: "#626E48", ink: "#3D4831"},
    白露: {surface: "#DDE9EB", accent: "#4C7180", ink: "#304956"},
    秋分: {surface: "#F1DDCA", accent: "#945F38", ink: "#573B28"},
    寒露: {surface: "#DBE2ED", accent: "#586D8C", ink: "#35445D"},
    霜降: {surface: "#EED9D5", accent: "#91564F", ink: "#543731"},
    立冬: {surface: "#DCE1EB", accent: "#526482", ink: "#303D53"},
    小雪: {surface: "#E3EDF9", accent: "#245F8C", ink: "#183653"},
    大雪: {surface: "#D8EAF4", accent: "#376F91", ink: "#213F56"},
    冬至: {surface: "#E1DFF0", accent: "#685B8C", ink: "#403552"},
    小寒: {surface: "#D6E7E9", accent: "#376D75", ink: "#24464B"},
    大寒: {surface: "#DBE0F0", accent: "#4D6092", ink: "#2C3859"},
} as const;

export type SolarTermName = keyof typeof termColors;

export interface SolarTerm {
    name: SolarTermName;
    icon: MaterialDesignIconsIconName;
    description: string;
    poem: {lines: string[]; author: string; title: string};
}

const SOLAR_TERMS_URL = "https://gxutool.unde.site/static/solar-terms.json";
const SOLAR_TERMS_CACHE_KEY = "solarTerms.remoteCache";

const SOLAR_TERM_BY_SECTOR: readonly SolarTermName[] = [
    "春分", "清明", "谷雨", "立夏", "小满", "芒种",
    "夏至", "小暑", "大暑", "立秋", "处暑", "白露",
    "秋分", "寒露", "霜降", "立冬", "小雪", "大雪",
    "冬至", "小寒", "大寒", "立春", "雨水", "惊蛰",
];

const solarTermPayloadSchema = z.object({
    icon: z.string().min(1),
    description: z.string().min(1),
    poem: z.object({
        lines: z.array(z.string().min(1)).min(1),
        author: z.string(),
        title: z.string().min(1),
    }),
});

type SolarTermPayload = z.infer<typeof solarTermPayloadSchema>;
type SolarTermMap = Partial<Record<SolarTermName, SolarTermPayload>>;

const solarTermCacheSchema = z.object({
    fetchedDay: z.string(),
    terms: z.unknown(),
});

function sunApparentLongitude(ms: number): number {
    const jd = ms / 86_400_000 + 2440587.5 + 69 / 86_400;
    const t = (jd - 2451545.0) / 36525;
    const rad = Math.PI / 180;
    const l0 = 280.46646 + 36000.76983 * t + 0.0003032 * t * t;
    const m = (357.52911 + 35999.05029 * t - 0.0001537 * t * t) * rad;
    const c =
        (1.914602 - 0.004817 * t - 0.000014 * t * t) * Math.sin(m) +
        (0.019993 - 0.000101 * t) * Math.sin(2 * m) +
        0.000289 * Math.sin(3 * m);
    const omega = (125.04 - 1934.136 * t) * rad;
    const lambda = l0 + c - 0.00569 - 0.00478 * Math.sin(omega);
    return ((lambda % 360) + 360) % 360;
}

export function getSolarTermName(day: string): SolarTermName | null {
    const t0 = Date.parse(day + "T00:00:00+08:00");
    if (Number.isNaN(t0)) return null;
    const s0 = Math.floor(sunApparentLongitude(t0) / 15);
    const s1 = Math.floor(sunApparentLongitude(t0 + 86_400_000) / 15);
    return s0 === s1 ? null : SOLAR_TERM_BY_SECTOR[s1];
}

function toSolarTerm(name: SolarTermName, payload?: SolarTermPayload): SolarTerm | null {
    return payload ? {name, ...payload, icon: payload.icon as MaterialDesignIconsIconName} : null;
}

function parseSolarTermMap(raw: unknown): SolarTermMap | null {
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
    const out: SolarTermMap = {};
    for (const [key, value] of Object.entries(raw)) {
        if (!Object.prototype.hasOwnProperty.call(termColors, key)) continue;
        const parsed = solarTermPayloadSchema.safeParse(value);
        if (parsed.success) {
            out[key as SolarTermName] = parsed.data;
        }
    }
    return Object.keys(out).length > 0 ? out : null;
}

function readCache(): {fetchedDay: string; terms: SolarTermMap} | null {
    const parsed = solarTermCacheSchema.safeParse(mmkv.getObject<unknown>(SOLAR_TERMS_CACHE_KEY));
    if (!parsed.success) return null;
    const terms = parseSolarTermMap(parsed.data.terms);
    return terms ? {fetchedDay: parsed.data.fetchedDay, terms} : null;
}

async function fetchRemoteTerms(): Promise<SolarTermMap | null> {
    try {
        const {data} = await axios.get<unknown>(SOLAR_TERMS_URL, {timeout: 10_000});
        return parseSolarTermMap(data);
    } catch {
        return null;
    }
}

export function getCachedSolarTerm(name: SolarTermName): SolarTerm | null {
    return toSolarTerm(name, readCache()?.terms[name]);
}

export async function loadSolarTerm(day: string, name: SolarTermName): Promise<SolarTerm | null> {
    const cache = readCache();
    if (cache?.fetchedDay === day) {
        return toSolarTerm(name, cache.terms[name]);
    }
    const remote = await fetchRemoteTerms();
    if (remote) {
        mmkv.set(SOLAR_TERMS_CACHE_KEY, {fetchedDay: day, terms: remote});
        return toSolarTerm(name, remote[name]);
    }
    return toSolarTerm(name, cache?.terms[name]);
}

export function beijingDate(now = Date.now()) {
    return new Date(now + 8 * 3600_000).toISOString().slice(0, 10);
}
