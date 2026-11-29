import React from "react";
import {ScrollView, Text, View} from "react-native";
import {useNavigation} from "@react-navigation/native";
import {useTheme} from "@rneui/themed";
import {UnPressable} from "@/components/un-ui";
import {Icon} from "@/components/un-ui/Icon.tsx";
import type {GlassKind} from "@/hooks/useGlassParams.ts";

const KINDS: {kind: GlassKind; label: string; desc: string}[] = [
    {kind: "tabBar", label: "底栏", desc: "悬浮胶囊那条"},
    {kind: "card", label: "卡片", desc: "工具箱 / 设置页的分组卡"},
    {kind: "header", label: "顶栏", desc: "页面顶部标题栏"},
    {kind: "courseItem", label: "课程块", desc: "课表里的课程格"},
];

export function GlassSettingsScreen() {
    const navigation = useNavigation<any>();
    const {theme} = useTheme();
    return (
        <ScrollView contentContainerStyle={{padding: "5%", paddingTop: 20, paddingBottom: 120}}>
            <Text style={{fontSize: 13, color: theme.colors.grey2, marginBottom: 12}}>
                每类组件各自一套参数，互不影响。点进去可以边调边看实时预览。
            </Text>
            <View style={{borderRadius: 14, overflow: "hidden", backgroundColor: "rgba(128,128,128,0.12)"}}>
                {KINDS.map((item, idx) => (
                    <UnPressable
                        key={item.kind}
                        onPress={() => navigation.navigate("glassParams", {kind: item.kind})}
                        style={{
                            flexDirection: "row",
                            alignItems: "center",
                            paddingVertical: 14,
                            paddingHorizontal: 14,
                            borderTopWidth: idx === 0 ? 0 : StyleSheetHairline,
                            borderTopColor: theme.colors.greyOutline,
                        }}>
                        <View style={{flex: 1}}>
                            <Text style={{fontSize: 15, color: theme.colors.grey0}}>{item.label}</Text>
                            <Text style={{fontSize: 12, color: theme.colors.grey2, marginTop: 2}}>{item.desc}</Text>
                        </View>
                        <Icon name="chevron-right" size={22} color={theme.colors.grey3} />
                    </UnPressable>
                ))}
            </View>
        </ScrollView>
    );
}

const StyleSheetHairline = 0.5;
