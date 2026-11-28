import {ScrollView, View} from "react-native";
import {ScheduleCard} from "@/features/courseSchedule/components/ScheduleCard.tsx";
import React from "react";
import {UpdateCard} from "@/components/UpdateCard.tsx";
import {SafeAreaView} from "react-native-safe-area-context";
import {ScrollEdgeBlurView} from "react-native-liquid-glassmorphism";

/**
 * 首页（课表）
 *
 * 顶部叠一层渐隐模糊：内容和页面内标题滚动到顶部时逐渐模糊，
 * 而不是被一条硬边截断。这里没有 Stack header，所以模糊层直接覆盖页面顶部。
 */
export function HomeScreen() {
    return (
        <SafeAreaView style={{flex: 1}}>
            <View style={{flex: 1}}>
                <ScrollView
                    bounces={true}
                    showsVerticalScrollIndicator={false}
                    nestedScrollEnabled={true}
                    contentContainerStyle={{gap: 8, paddingBottom: 110}}>
                    <UpdateCard />
                    <ScheduleCard />
                </ScrollView>
                <ScrollEdgeBlurView
                    edge="top"
                    maxBlurRadius={20}
                    falloff={0.85}
                    pointerEvents="none"
                    style={{position: "absolute", top: 0, left: 0, right: 0, height: 64}}
                />
            </View>
        </SafeAreaView>
    );
}
