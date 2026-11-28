import {ScrollView} from "react-native";
import {ScheduleCard} from "@/features/courseSchedule/components/ScheduleCard.tsx";
import React from "react";
import {UpdateCard} from "@/components/UpdateCard.tsx";
import {SafeAreaView} from "react-native-safe-area-context";

/**
 * 首页（课表）
 *
 * 标题由 HomeStack 的 Stack header 提供（固定不滚动），
 * 页面本身只承载课表与更新卡片。
 *
 * 修改注意：不要在这里再叠自定义模糊层——之前那样会和标题重叠，
 *          需要模糊时统一走 Stack 的 headerBackground。
 */
export function HomeScreen() {
    return (
        <SafeAreaView style={{flex: 1}}>
            <ScrollView
                bounces={true}
                showsVerticalScrollIndicator={false}
                nestedScrollEnabled={true}
                contentContainerStyle={{gap: 8, paddingBottom: 110}}>
                <UpdateCard />
                <ScheduleCard />
            </ScrollView>
        </SafeAreaView>
    );
}
