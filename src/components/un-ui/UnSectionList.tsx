import {Linking, ScrollView, SectionList, SectionListProps, StyleSheet, ToastAndroid, View} from "react-native";
import Clipboard from "@react-native-clipboard/clipboard";
import {Color} from "@/shared/color.ts";
import {useNavigation} from "@react-navigation/native";
import {Text, useTheme} from "@rneui/themed";
import {Icon} from "@/components/un-ui/Icon.tsx";
import Flex from "@/components/un-ui/Flex.tsx";
import {UnPressable} from "@/components/un-ui";
import {useUserConfig} from "@/hooks/useUserConfig.ts";
import {LiquidGlassView} from "react-native-liquid-glassmorphism";
import {getGlassCapability} from "@/shared/glass.ts";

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

interface Props {
    /**
     * 用真玻璃渲染每个分组卡。
     * 只适合分组少、行数少的页面（设置页一类）；长列表不要开，玻璃实例会失控。
     */
    glass?: boolean;
}

export function UnSectionList(props: Props & SectionListProps<UnListItem, UnListSection>) {
    const {store} = useUserConfig();
    const navigation = useNavigation();
    const {theme} = useTheme();
    const bgOpacity = store(s => s.theme.bgOpacity);
    const glass = store(s => s.glass);

    const bgColor = Color.mix(
        theme.mode === "light" ? theme.colors.background : theme.colors.grey5,
        theme.colors.primary,
        0.3,
    ).setAlpha(
        theme.mode === "dark"
            ? 0.86 + (0.1 * bgOpacity) / 100 // 深色：几乎不透
            : 0.24 + (0.46 * bgOpacity) / 100, // 浅色：半透明
    ).rgbaString;
    const borderRadius = 8;
    const span = 18;
    const style = StyleSheet.create({
        settingSectionContainer: {
            paddingBottom: "5%",
            marginBottom: 10,
        },
        settingSectionHeader: {
            backgroundColor: bgColor,
            paddingHorizontal: borderRadius,
            borderTopLeftRadius: borderRadius,
            borderTopRightRadius: borderRadius,
            paddingTop: borderRadius,
            paddingBottom: 4,
        },
        settingSectionFooter: {
            marginBottom: span,
            backgroundColor: bgColor,
            height: borderRadius,
            paddingHorizontal: borderRadius,
            borderBottomLeftRadius: borderRadius,
            borderBottomRightRadius: borderRadius,
            paddingTop: borderRadius,
        },
        settingItemContainer: {
            backgroundColor: bgColor,
            paddingHorizontal: "3%",
        },
        settingItem: {
            flexDirection: "row",
            justifyContent: "space-between",
            paddingVertical: 15,
            paddingHorizontal: 10,
        },
        linkText: {
            borderBottomWidth: 1,
            borderBottomColor: theme.colors.black,
            textAlign: "center",
        },
        labelText: {
            fontSize: 16,
        },
        glassSection: {
            borderRadius: 16,
            overflow: "hidden",
            marginBottom: 14,
        },
        glassHeader: {
            paddingHorizontal: 16,
            paddingTop: 14,
            paddingBottom: 6,
        },
    });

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
                borderBottomColor: Color.mix(theme.colors.grey3, theme.colors.primary).setAlpha(0.3).rgbaString,
                borderBottomWidth: 1,
            },
        ];
        switch (item.type) {
            case "navigation":
                return (
                    <UnPressable onPress={() => navigation.navigate(item.value)} style={itemStyle}>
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
                    <UnPressable onPress={() => openUrl(item.url)} style={itemStyle}>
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
    const useRealGlass = props.glass && glass.enabled && getGlassCapability().useRealGlass;

    /*
     * 玻璃分支
     *
     * SectionList 是分段渲染（头/行/脚分开画），一张玻璃包不住整段，
     * 所以这里换成普通滚动容器 + 每段一张玻璃卡。段数少（设置页 2~3 段）没问题，
     * 长列表请继续走下面的 SectionList 分支。
     */
    if (useRealGlass && props.sections) {
        const {sections, contentContainerStyle, glass, ...restProps} = props as any;
        return (
            <ScrollView contentContainerStyle={[style.settingSectionContainer, contentContainerStyle]} {...restProps}>
                {sections.map((section: UnListSection, si: number) => (
                    <LiquidGlassView
                        key={section.title + si}
                        preset="cardOverMedia"
                        intensity={glass.intensity}
                        legibilityFloor={glass.legibility}
                        edgeReflectionStrength={glass.edgeReflection}
                        tintColor={theme.mode === "dark" ? "rgba(28,32,38,0.3)" : "rgba(255,255,255,0.34)"}
                        style={style.glassSection}>
                        <View style={style.glassHeader}>
                            <Text h4>{section.title}</Text>
                        </View>
                        {section.data.map((item, index) => (
                            <View key={index}>{renderItem(item, index !== section.data.length - 1)}</View>
                        ))}
                    </LiquidGlassView>
                ))}
            </ScrollView>
        );
    }

    return (
        <SectionList<UnListItem, UnListSection>
            getItemCount={() => 5}
            renderItem={({item, index, section}) => (
                <View style={style.settingItemContainer}>{renderItem(item, index !== section.data.length - 1)}</View>
            )}
            contentContainerStyle={style.settingSectionContainer}
            renderSectionHeader={({section: {title}}) => (
                <View style={style.settingSectionHeader}>
                    <Text h4>{title}</Text>
                </View>
            )}
            renderSectionFooter={() => <View style={style.settingSectionFooter} />}
            {...props}
        />
    );
}
