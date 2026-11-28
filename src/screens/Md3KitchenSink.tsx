import React, {useRef, useState} from "react";
import {Animated, Text, View} from "react-native";
import {useSafeAreaInsets} from "react-native-safe-area-context";
import {
    Md3Button,
    Md3Card,
    Md3Chip,
    Md3ExpandingCard,
    Md3Fab,
    Md3SegmentedButton,
    Md3Snackbar,
    Md3TopAppBar,
    useMd3Scheme,
} from "@/components/md3";
import {radius, spacing, typography} from "@/shared/md3.ts";

/**
 * MD3 组件预览页
 *
 * 作用：集中展示本轮补齐的 MD3 能力——大标题折叠、按钮/卡片/Chip 多态、
 *      分段按钮、FAB、Snackbar、容器变换前导动画。
 * 修改注意：这里只做展示，不承载业务逻辑。
 */
export function Md3KitchenSink() {
    const scheme = useMd3Scheme();
    const insets = useSafeAreaInsets();
    const scrollY = useRef(new Animated.Value(0)).current;
    const [seg, setSeg] = useState("a");
    const [chip, setChip] = useState(false);
    const [snack, setSnack] = useState(false);

    const Section = ({title, children}: {title: string; children: React.ReactNode}) => (
        <View style={{marginBottom: spacing.xl}}>
            <Text style={{fontSize: typography.titleMedium.fontSize, fontWeight: "700", color: scheme.onSurface, marginBottom: spacing.md}}>
                {title}
            </Text>
            {children}
        </View>
    );

    return (
        <View style={{flex: 1, backgroundColor: scheme.surface}}>
            <Md3TopAppBar
                title="MD3 组件"
                variant="large"
                scrollY={scrollY}
                actions={<Md3Button variant="text" onPress={() => setSnack(true)}>提示</Md3Button>}
            />
            <Animated.ScrollView
                onScroll={Animated.event([{nativeEvent: {contentOffset: {y: scrollY}}}], {useNativeDriver: false})}
                scrollEventThrottle={16}
                contentContainerStyle={{padding: spacing.lg, paddingBottom: insets.bottom + 120}}>
                <Section title="按钮（4 种）">
                    <View style={{flexDirection: "row", gap: spacing.sm, flexWrap: "wrap"}}>
                        <Md3Button variant="filled">主操作</Md3Button>
                        <Md3Button variant="tonal">次主操作</Md3Button>
                        <Md3Button variant="outlined">次级</Md3Button>
                        <Md3Button variant="text">文字</Md3Button>
                    </View>
                </Section>

                <Section title="卡片（3 种）">
                    <View style={{gap: spacing.md}}>
                        <Md3Card variant="elevated">
                            <Text style={{color: scheme.onSurface}}>elevated · 默认带阴影</Text>
                        </Md3Card>
                        <Md3Card variant="filled">
                            <Text style={{color: scheme.onSurface}}>filled · 无阴影、底色更深</Text>
                        </Md3Card>
                        <Md3Card variant="outlined">
                            <Text style={{color: scheme.onSurface}}>outlined · 描边</Text>
                        </Md3Card>
                    </View>
                </Section>

                <Section title="Chip（4 种）">
                    <View style={{flexDirection: "row", gap: spacing.sm, flexWrap: "wrap"}}>
                        <Md3Chip label="assist" variant="assist" />
                        <Md3Chip label="filter" variant="filter" selected={chip} onPress={() => setChip(!chip)} />
                        <Md3Chip label="input" variant="input" />
                        <Md3Chip label="suggestion" variant="suggestion" />
                    </View>
                    <Text style={{color: scheme.onSurfaceVariant, fontSize: typography.bodySmall.fontSize, marginTop: spacing.sm}}>
                        点 filter 那个试试选中态
                    </Text>
                </Section>

                <Section title="分段按钮">
                    <Md3SegmentedButton
                        options={[{label: "秋季", value: "a"}, {label: "春季", value: "b"}, {label: "全部", value: "c"}]}
                        value={seg}
                        onChange={setSeg}
                    />
                </Section>

                <Section title="容器变换（点一下看前导动画）">
                    <Md3ExpandingCard onPress={() => setSnack(true)}>
                        <Text style={{color: scheme.onSurface, fontWeight: "600"}}>可点击的卡片</Text>
                        <Text style={{color: scheme.onSurfaceVariant, fontSize: typography.bodySmall.fontSize, marginTop: 4}}>
                            按下会轻微放大 + 圆角收紧，模拟「展开成详情」的前导反馈
                        </Text>
                    </Md3ExpandingCard>
                </Section>

                <Section title="说明">
                    <Md3Card variant="filled">
                        <Text style={{color: scheme.onSurfaceVariant, fontSize: typography.bodySmall.fontSize, lineHeight: 19}}>
                            真机效果：大标题会随滚动收缩、按钮带按压回弹、Chip 可切换选中。{"\n"}
                            Snackbar 会从底部弹出（点右上角「提示」或上面卡片触发）。
                        </Text>
                    </Md3Card>
                </Section>
            </Animated.ScrollView>

            <Md3Fab
                label="新事件"
                icon={<Text style={{color: scheme.onPrimaryContainer, fontSize: 22}}>＋</Text>}
                onPress={() => setSnack(true)}
                style={{position: "absolute", right: 16, bottom: insets.bottom + 24}}
            />

            <Md3Snackbar
                visible={snack}
                message="这是一个 MD3 Snackbar 提示"
                actionLabel="知道了"
                onAction={() => {}}
                onHide={() => setSnack(false)}
            />
        </View>
    );
}
