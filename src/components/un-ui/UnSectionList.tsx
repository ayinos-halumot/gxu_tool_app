import {useMemo} from "react";
import {Linking, SectionList, SectionListProps, StyleSheet, ToastAndroid, View} from "react-native";
import Clipboard from "@react-native-clipboard/clipboard";
import {Color} from "@/shared/color.ts";
import {buildScheme, radius, spacing, typography} from "@/shared/md3.ts";
import {useNavigation} from "@react-navigation/native";
import {Text, useTheme} from "@rneui/themed";
import {Icon} from "@/components/un-ui/Icon.tsx";
import Flex from "@/components/un-ui/Flex.tsx";
import {UnPressable} from "@/components/un-ui";
import {useUserConfig} from "@/hooks/useUserConfig.ts";

export interface UnListSection {
    title: string;
    data: UnListItem[];
}

interface UnListItem {
    label: string;
    type: "navigation" | "text" | "link" | "any" | "blockAny";
    value: any;
    url?: string;
}

interface Props {}

export function UnSectionList(props: Props & SectionListProps<UnListItem, UnListSection>) {
    const {store} = useUserConfig();
    const navigation = useNavigation();
    const {theme} = useTheme();
    const bgOpacity = store(s => s.theme.bgOpacity);
    const scheme = buildScheme(theme.colors.primary, theme.mode === "dark" ? "dark" : "light");

    // 底色取 MD3 的 surfaceContainerLow，透明度仍跟随用户的「背景蒙版相对透明度」
    const bgColor = Color(scheme.surfaceContainerLow)
        .setAlpha(Math.min(1, 0.1 + ((theme.mode === "light" ? 0.7 : 0.1) * bgOpacity) / 100))
        .rgbaString;
    const sectionRadius = radius.lg;
    const span = spacing.sm;
    const style = useMemo(() =>
        StyleSheet.create({
        settingSectionContainer: {
            paddingBottom: "5%",
            marginBottom: spacing.md + 2,
        },
        sectionTitle: {
            fontSize: typography.titleMedium.fontSize,
            lineHeight: typography.titleMedium.lineHeight,
            fontWeight: "700",
            letterSpacing: -0.2,
        },
        settingSectionHeader: {
            backgroundColor: bgColor,
            paddingHorizontal: sectionRadius,
            borderTopLeftRadius: sectionRadius,
            borderTopRightRadius: sectionRadius,
            paddingTop: sectionRadius,
            paddingBottom: spacing.xs,
        },
        settingSectionFooter: {
            marginBottom: span,
            backgroundColor: bgColor,
            height: sectionRadius,
            paddingHorizontal: sectionRadius,
            borderBottomLeftRadius: sectionRadius,
            borderBottomRightRadius: sectionRadius,
            paddingTop: sectionRadius,
        },
        settingItemContainer: {
            backgroundColor: bgColor,
            paddingHorizontal: "3%",
        },
        settingItem: {
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            /* MD3 one-line list item：最小高度 56dp、左右内边距 16dp */
            minHeight: 56,
            paddingVertical: spacing.sm,
            paddingHorizontal: spacing.md,
        },
        linkText: {
            borderBottomWidth: 1,
            borderBottomColor: scheme.onSurface,
            textAlign: "center",
        },
        labelText: {
            fontSize: typography.bodyLarge.fontSize,
            lineHeight: typography.bodyLarge.lineHeight,
            letterSpacing: 0.1,
        },
    }), [bgColor, scheme]);

    async function openUrl(url?: string) {
        if (url) {
            Linking.openURL(url).catch(e => {
                console.error(e);
                ToastAndroid.show("打开链接失败，已将链接复制至剪切板", ToastAndroid.LONG);
                Clipboard.setString(url);
            });
        }
    }

    const renderItem = (item: UnListItem, underlined: boolean) => {
        const itemStyle = [
            style.settingItem,
            underlined && {
                borderBottomColor: scheme.outlineVariant,
                borderBottomWidth: 1,
            },
        ];
        switch (item.type) {
            case "navigation":
                return (
                    <UnPressable stateLayer onPress={() => navigation.navigate(item.value)} style={itemStyle}>
                        <Text style={style.labelText}>{item.label}</Text>
                        <Icon name="chevron-right" size={16} />
                    </UnPressable>
                );
            case "text":
                return (
                    <Flex style={itemStyle} justify="space-between">
                        <Text style={style.labelText}>{item.label}</Text>
                        <Text style={{textAlign: "right"}}>{item.value}</Text>
                    </Flex>
                );
            case "link":
                return (
                    <UnPressable stateLayer onPress={() => openUrl(item.url)} style={itemStyle}>
                        <Text style={style.labelText}>{item.label}</Text>
                        <Text style={style.linkText}>
                            {item.value ?? item.url} <Icon name="open-in-new" size={12} />
                        </Text>
                    </UnPressable>
                );
            case "any":
                return (
                    <Flex style={itemStyle} justify="space-between">
                        <Text style={style.labelText}>{item.label}</Text>
                        {item.value}
                    </Flex>
                );
            case "blockAny":
                return (
                    <Flex direction="column" align="flex-start" gap={10} style={itemStyle}>
                        <View>
                            <Text style={style.labelText}>{item.label}</Text>
                        </View>
                        {item.value}
                    </Flex>
                );
            default:
                return (
                    <View style={itemStyle}>
                        <Text style={style.labelText}>{item.label}</Text>
                    </View>
                );
        }
    };
    return (
        <SectionList<UnListItem, UnListSection>
            getItemCount={() => 5}
            renderItem={({item, index, section}) => (
                <View style={style.settingItemContainer}>{renderItem(item, index !== section.data.length - 1)}</View>
            )}
            contentContainerStyle={style.settingSectionContainer}
            renderSectionHeader={({section: {title}}) => (
                <View style={style.settingSectionHeader}>
                    <Text style={style.sectionTitle}>{title}</Text>
                </View>
            )}
            renderSectionFooter={() => <View style={style.settingSectionFooter} />}
            {...props}
        />
    );
}
