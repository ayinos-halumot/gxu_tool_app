import React from "react";
import {ScrollView, StyleSheet, Switch, Text, View} from "react-native";
import {useTheme} from "@rneui/themed";
import {LiquidGlassView} from "react-native-liquid-glassmorphism";
import {UnSlider} from "@/components/un-ui/UnSlider.tsx";
import Flex from "@/components/un-ui/Flex.tsx";
import {UnPressable} from "@/components/un-ui";
import {useUserConfig} from "@/hooks/useUserConfig.ts";
import {defaultGlassConfig, IGlassParams} from "@/type/IUserConfig.ts";
import type {GlassKind} from "@/hooks/useGlassParams.ts";

const KIND_LABEL: Record<GlassKind, string> = {
    tabBar: "底栏",
    card: "卡片",
    header: "顶栏",
    courseItem: "课程块",
};

const PRESETS: IGlassParams["preset"][] = [
    "cardOverMedia",
    "floatingTabBar",
    "navigationBar",
    "compactControl",
    "frosted",
    "crystal",
];

/**
 * 某一类组件的玻璃参数编辑页
 *
 * 顶部是实时预览：改任何一个参数，上面那块玻璃立刻跟着变。
 * 参数名一律用库的原始英文名 + 直白中文，不美化。
 */
export function GlassParamsScreen(props: {kind?: GlassKind; route?: any}) {
    // 既支持直接传 kind，也支持从路由参数取（Stack.Screen 的常规写法）
    const kind: GlassKind = props.kind ?? props.route?.params?.kind ?? "card";
    const {theme} = useTheme();
    const store = useUserConfig().store;
    const params = store(s => s.glass?.[kind]) ?? defaultGlassConfig[kind];

    const set = (patch: Partial<IGlassParams>) => {
        const s = store.getState();
        store.getState().update("glass", {
            ...s.glass,
            [kind]: {...(s.glass?.[kind] ?? defaultGlassConfig[kind]), ...patch},
        });
    };

    const row = (label: string, hint: string, node: React.ReactNode) => (
        <View style={{marginBottom: 16}}>
            <Flex justify="space-between" style={{marginBottom: 2}}>
                <Text style={{fontSize: 13, color: theme.colors.grey0, fontWeight: "600"}}>{label}</Text>
                <Text style={{fontSize: 12, color: theme.colors.grey2}}>{hint}</Text>
            </Flex>
            {node}
        </View>
    );

    const slider = (key: keyof IGlassParams, min: number, max: number, step = 1) => (
        <UnSlider
            step={step}
            minimumValue={min}
            maximumValue={max}
            value={params[key] as number}
            onValueChange={v => set({[key]: v} as any)}
        />
    );

    const toggle = (key: keyof IGlassParams) => (
        <Switch value={params[key] as boolean} onValueChange={v => set({[key]: v} as any)} />
    );

    return (
        <ScrollView contentContainerStyle={{padding: "5%", paddingBottom: 120}}>
            {/* 实时预览 */}
            <Text style={{fontSize: 13, color: theme.colors.grey2, marginBottom: 8}}>
                实时预览（改参数立刻变化）
            </Text>
            <View style={styles.previewWrap}>
                <LiquidGlassView
                    preset={params.preset}
                    variant={params.variant}
                    intensity={params.intensity}
                    {...(params.blurRadius > 0 ? {blurRadius: params.blurRadius} : {})}
                    {...(params.dim > 0 ? {dim: params.dim} : {})}
                    edgeReflectionStrength={params.edgeReflectionStrength}
                    thickness={params.thickness}
                    borderRadius={params.borderRadius}
                    rim={params.rim}
                    specular={params.specular}
                    interactive={params.interactive}
                    {...(params.tintColor ? {tintColor: params.tintColor} : {})}
                    style={styles.preview}>
                    <Text style={{fontSize: 14, color: theme.colors.black}}>预览 {KIND_LABEL[kind]}</Text>
                </LiquidGlassView>
            </View>

            {/* 预设 */}
            <Text style={{fontSize: 13, color: theme.colors.grey2, marginTop: 8, marginBottom: 6}}>preset 预设</Text>
            <View style={{flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 16}}>
                {PRESETS.map(p => {
                    const active = params.preset === p;
                    return (
                        <UnPressable
                            key={p}
                            onPress={() => set({preset: p})}
                            style={{
                                paddingVertical: 6,
                                paddingHorizontal: 12,
                                borderRadius: 14,
                                backgroundColor: active ? theme.colors.primary : "rgba(128,128,128,0.18)",
                            }}>
                            <Text style={{fontSize: 12, color: active ? "#fff" : theme.colors.grey0}}>{p}</Text>
                        </UnPressable>
                    );
                })}
            </View>

            {/* variant */}
            <Text style={{fontSize: 13, color: theme.colors.grey2, marginBottom: 6}}>variant 变体</Text>
            <View style={{flexDirection: "row", gap: 8, marginBottom: 16}}>
                {(["regular", "clear"] as const).map(v => {
                    const active = params.variant === v;
                    return (
                        <UnPressable
                            key={v}
                            onPress={() => set({variant: v})}
                            style={{
                                paddingVertical: 6,
                                paddingHorizontal: 14,
                                borderRadius: 14,
                                backgroundColor: active ? theme.colors.primary : "rgba(128,128,128,0.18)",
                            }}>
                            <Text style={{fontSize: 12, color: active ? "#fff" : theme.colors.grey0}}>
                                {v === "regular" ? "regular 霜化" : "clear 通透"}
                            </Text>
                        </UnPressable>
                    );
                })}
            </View>

            {row("intensity 模糊强度", String(params.intensity), slider("intensity", 0, 100))}
            {row("blurRadius 模糊半径(dp，>0 覆盖 intensity)", String(params.blurRadius), slider("blurRadius", 0, 30))}
            {row("dim 压暗遮罩", params.dim.toFixed(2), slider("dim", 0, 1, 0.05))}
            {row("edgeReflectionStrength 边缘反射(仅Android)", params.edgeReflectionStrength.toFixed(2), slider("edgeReflectionStrength", 0, 1, 0.05))}
            {row("thickness 液态体积/折射深度", params.thickness.toFixed(1), slider("thickness", 0, 2, 0.1))}
            {row("borderRadius 圆角(dp)", String(params.borderRadius), slider("borderRadius", 0, 40))}
            {row("rim 亮边", params.rim ? "开" : "关", toggle("rim"))}
            {row("specular 高光", params.specular ? "开" : "关", toggle("specular"))}
            {row("interactive 触摸光晕", params.interactive ? "开" : "关", toggle("interactive"))}

            <Text style={{fontSize: 12, color: theme.colors.grey2, marginBottom: 6}}>
                tintColor 染色（留空 = 不染色）
            </Text>
            <View style={{flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 16}}>
                {["", "rgba(255,255,255,0.25)", "rgba(72,166,239,0.35)", "rgba(0,0,0,0.2)"].map(c => {
                    const active = params.tintColor === c;
                    return (
                        <UnPressable
                            key={c || "none"}
                            onPress={() => set({tintColor: c})}
                            style={{
                                paddingVertical: 6,
                                paddingHorizontal: 12,
                                borderRadius: 14,
                                backgroundColor: active ? theme.colors.primary : "rgba(128,128,128,0.18)",
                            }}>
                            <Text style={{fontSize: 12, color: active ? "#fff" : theme.colors.grey0}}>
                                {c || "不染色"}
                            </Text>
                        </UnPressable>
                    );
                })}
            </View>

            <UnPressable
                onPress={() => set(defaultGlassConfig[kind])}
                style={{
                    paddingVertical: 10,
                    borderRadius: 12,
                    alignItems: "center",
                    backgroundColor: "rgba(128,128,128,0.18)",
                }}>
                <Text style={{fontSize: 13, color: theme.colors.grey0}}>恢复本组件默认值</Text>
            </UnPressable>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    previewWrap: {
        height: 140,
        marginBottom: 16,
        borderRadius: 16,
        overflow: "hidden",
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "rgba(128,128,128,0.12)",
    },
    preview: {
        width: 200,
        height: 96,
        justifyContent: "center",
        alignItems: "center",
    },
});
