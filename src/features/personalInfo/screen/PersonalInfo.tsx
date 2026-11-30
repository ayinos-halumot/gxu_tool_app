import {ActivityIndicator, ScrollView, StyleSheet, View} from "react-native";
import {useEffect, useState} from "react";
import {getPersonalInfo} from "@/features/personalInfo/api";
import {Button, ListItem, Text, useTheme} from "@rneui/themed";
import Flex from "@/components/un-ui/Flex.tsx";

const InfoRow = ({label, value, theme, styles}: {label: string; value?: string; theme: any; styles: any}) => (
    <ListItem bottomDivider containerStyle={{backgroundColor: "transparent"}}>
        <ListItem.Content>
            <Flex justify="space-between" style={{width: "100%"}}>
                <Text style={styles.label}>{label}</Text>
                <Text style={styles.value}>{`${value}`}</Text>
            </Flex>
        </ListItem.Content>
    </ListItem>
);

export const PersonalInfo = () => {
    const {theme} = useTheme();
    const [info, setInfo] = useState<any>();
    const [loading, setLoading] = useState(true);
    /*
     * 必须有 try/catch/finally：
     * getPersonalInfo() 在教务登录态失效时会抛异常（http.post 失败），
     * 以前没有兜底，setLoading(false) 永远不执行 → 页面无限转圈。
     * 现在无论成败都结束 loading，失败给出明确提示 + 重试。
     */
    const [error, setError] = useState<string>("");
    const init = async () => {
        setLoading(true);
        setError("");
        try {
            const res = await getPersonalInfo();
            if (!res) {
                setError("教务返回的数据为空，可能是登录状态已失效");
                setInfo(undefined);
                return;
            }
            setInfo(res);
        } catch (e: any) {
            setError("获取个人信息失败，请检查教务系统登录状态后重试");
            setInfo(undefined);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        init();
    }, []);

    const styles = StyleSheet.create({
        container: {
            padding: 15,
        },
        header: {
            marginBottom: 20,
            paddingHorizontal: 10,
        },
        infoContainer: {
            backgroundColor: theme.mode === "dark" ? theme.colors.grey5 : theme.colors.white,
            borderRadius: 12,
            overflow: "hidden",
        },
        label: {
            color: theme.colors.grey2,
            fontSize: 14,
        },
        value: {
            color: theme.colors.grey0,
            fontSize: 16,
            fontWeight: "500",
        },
        noresContainer: {
            alignItems: "center",
            justifyContent: "center",
            minHeight: 260,
            gap: 15,
        },
    });

    if (loading) {
        return (
            <View style={styles.container}>
                <View style={[styles.infoContainer, styles.noresContainer]}>
                    <ActivityIndicator size="large" color={theme.colors.primary} />
                    <Text style={styles.label}>加载中....</Text>
                </View>
            </View>
        );
    }

    if (!info?.length) {
        return (
            <View style={styles.container}>
                <View style={[styles.noresContainer]}>
                    <Text style={styles.label}>{error || "暂无个人信息，请检查教务系统登录状态"}</Text>
                    <Button title="重试" onPress={init} containerStyle={{marginTop: 12}} />
                </View>
            </View>
        );
    }
    return (
        <ScrollView style={{backgroundColor: theme.colors.background}}>
            <View style={styles.container}>
                <View style={styles.infoContainer}>
                    {info.map((item: any, idx: number) => (
                        <InfoRow key={item.label ?? idx} label={item.label} value={item.value} theme={theme} styles={styles} />
                    ))}
                </View>
            </View>
        </ScrollView>
    );
};
