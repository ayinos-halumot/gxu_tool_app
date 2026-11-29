import React, {useState} from "react";
import {ScrollView, StyleSheet, View} from "react-native";
import {Divider, Text, useTheme} from "@rneui/themed";
import {Md3Card, Md3SegmentedButton} from "@/components/md3";
import type {HolidayItem, HolidayTab} from "../notices";
import {NOTICES} from "../notices";

const TABS: {id: HolidayTab; label: string}[] = [
    {id: "national", label: "全国节假日"},
    {id: "local", label: "地方节假日"},
];

/** 展示单个假期；未配置 workSchedule 时隐藏调休提示及分隔线。 */
const HolidayCard = ({item}: {item: HolidayItem}) => {
    const {theme} = useTheme();

    return (
        <Md3Card variant="elevated" style={[styles.card, {borderLeftWidth: 4, borderLeftColor: theme.colors.primary}]}>
            <View style={styles.holidayHeader}>
                <Text style={[styles.holidayName, {color: theme.colors.primary}]}>{item.name}</Text>
                <Text
                    style={[styles.holidayDetail, {color: theme.colors.onPrimary, backgroundColor: theme.colors.primary}]}>
                    {item.detail}
                </Text>
            </View>
            <Text style={[styles.holidayRange, {color: theme.colors.grey0}]}>{item.range}</Text>
            {item.workSchedule && (
                <>
                    <Divider style={styles.divider} />
                    <Text style={[styles.workText, {color: theme.colors.error}]}>调休：{item.workSchedule}</Text>
                </>
            )}
        </Md3Card>
    );
};

export const HolidayScreen = () => {
    const {theme} = useTheme();
    const [activeTab, setActiveTab] = useState<HolidayTab>("national");
    const notice = NOTICES[activeTab];
    const bodyStyle = [styles.bodyText, {color: theme.colors.grey2}];

    return (
        <View style={[styles.screen, {backgroundColor: theme.colors.background}]}>
            <View style={{paddingHorizontal: 20, paddingTop: 4}}>
                <Md3SegmentedButton
                    options={TABS.map(t => ({label: t.label, value: t.id}))}
                    value={activeTab}
                    onChange={v => setActiveTab(v as HolidayTab)}
                />
            </View>
            <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
                <View style={styles.header}>
                    <Text style={[styles.title, {color: theme.colors.grey0}]}>{notice.title}</Text>
                    {notice.docNumber && (
                        <Text style={[styles.subTitle, {color: theme.colors.grey2}]}>{notice.docNumber}</Text>
                    )}
                </View>
                <Text style={bodyStyle}>{notice.recipients}</Text>
                <Text style={[bodyStyle, styles.intro]}>{notice.intro}</Text>
                {notice.holidays.map(item => (
                    <HolidayCard key={item.name} item={item} />
                ))}
                <View style={styles.footer}>
                    <Text style={bodyStyle}>{notice.footer}</Text>
                    <Text style={[bodyStyle, styles.issuer]}>
                        {notice.issuer}
                        {"\n"}
                        {notice.date}
                    </Text>
                </View>
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    screen: {flex: 1},
    scroll: {flex: 1},
    content: {padding: 20},
    header: {
        marginBottom: 24,
        alignItems: "center",
    },
    title: {
        fontSize: 18,
        fontWeight: "bold",
        textAlign: "center",
        lineHeight: 26,
    },
    subTitle: {
        fontSize: 12,
        marginTop: 8,
    },
    card: {
        marginBottom: 16,
        padding: 16,
    },
    holidayHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 8,
    },
    holidayName: {
        fontSize: 18,
        fontWeight: "bold",
    },
    holidayDetail: {
        fontSize: 13,
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 4,
        overflow: "hidden",
    },
    holidayRange: {
        fontSize: 15,
        marginBottom: 8,
    },
    divider: {marginVertical: 8},
    workText: {
        fontSize: 13,
        fontWeight: "500",
    },
    intro: {marginBottom: 8},
    footer: {
        marginTop: 20,
        paddingBottom: 40,
    },
    bodyText: {
        fontSize: 14,
        lineHeight: 18,
        textAlign: "justify",
    },
    issuer: {marginTop: 16, textAlign: "right"},
    tabContainer: {flexDirection: "row", marginHorizontal: 20},
    tab: {flex: 1, paddingVertical: 12, alignItems: "center"},
    activeTab: {borderBottomWidth: 2},
    tabText: {fontSize: 16},
    activeTabText: {fontWeight: "bold"},
});
