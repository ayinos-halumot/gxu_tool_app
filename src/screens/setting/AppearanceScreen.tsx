import React from "react";
import {ScrollView, Text, View} from "react-native";
import {useNavigation} from "@react-navigation/native";
import {useTheme} from "@rneui/themed";
import {UnPressable} from "@/components/un-ui";
import {Icon} from "@/components/un-ui/Icon.tsx";

export function AppearanceScreen() {
    const navigation = useNavigation<any>();
    const {theme} = useTheme();
    const items = [
        {label: "液态玻璃", desc: "底栏 / 卡片 / 顶栏 / 课程块 的材质参数", route: "glassSettings"},
    ];
    return (
        <ScrollView contentContainerStyle={{padding: "5%", paddingTop: 20, paddingBottom: 120}}>
            <View style={{borderRadius: 14, overflow: "hidden", backgroundColor: "rgba(128,128,128,0.12)"}}>
                {items.map((item, idx) => (
                    <UnPressable
                        key={item.route}
                        onPress={() => navigation.navigate(item.route)}
                        style={{
                            flexDirection: "row",
                            alignItems: "center",
                            paddingVertical: 14,
                            paddingHorizontal: 14,
                            borderTopWidth: idx === 0 ? 0 : 0.5,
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
