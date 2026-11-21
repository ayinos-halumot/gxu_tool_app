import {useState} from "react";
import {ActivityIndicator, ScrollView, StyleSheet, ToastAndroid, View} from "react-native";
import {UnPressable, UnText} from "@/components/un-ui";
import {BottomActionBar} from "../components/BottomActionBar";
import {CreateListSheet} from "../components/CreateListSheet";
import {TodoListRow} from "../components/TodoListRow";
import {TodoSectionCard} from "../components/TodoSectionCard";
import {useTodoLists} from "../hooks/useTodoLists";
import {TODO_SIZE, TODO_SPACE, TODO_TEXT, useTodoSurface} from "../theme/useTodoSurface";
import type {TodoListTarget} from "../type/todo";
import {SMART_LISTS} from "../utils/todoPresets";

export function TodoHomeScreen() {
    const surface = useTodoSurface();
    const {overview, loading, error, saving, reload, createList} = useTodoLists();
    const [sheetVisible, setSheetVisible] = useState(false);

    // 二期在此接入 TodoListDetail，统一接收 TodoListTarget。
    const handleSelectList: (target: TodoListTarget) => void = () => {
        ToastAndroid.show("任务管理页开发中", ToastAndroid.SHORT);
    };

    return (
        <View style={{flex: 1}}>
            {loading && !overview ? (
                <View style={{flex: 1, justifyContent: "center"}}>
                    <ActivityIndicator accessibilityLabel="正在读取待办列表" color={surface.primary} />
                </View>
            ) : (
                <ScrollView
                    style={{flex: 1}}
                    contentContainerStyle={{
                        padding: TODO_SPACE.lg,
                        paddingBottom: TODO_SPACE.xl,
                    }}>
                    <TodoSectionCard surface={surface}>
                        {error && (
                            <View style={{padding: TODO_SPACE.lg}}>
                                <UnText accessibilityLiveRegion="polite" color={surface.danger} size={TODO_TEXT.body}>
                                    {error}
                                </UnText>
                                <UnPressable
                                    accessibilityRole="button"
                                    onPress={reload}
                                    style={{
                                        minHeight: TODO_SIZE.choice,
                                        justifyContent: "center",
                                        alignSelf: "flex-start",
                                    }}>
                                    <UnText color={surface.action} size={TODO_TEXT.body} weight="600">
                                        重试
                                    </UnText>
                                </UnPressable>
                            </View>
                        )}
                        {overview && (
                            <>
                                {SMART_LISTS.map(({key, title, icon}) => (
                                    <TodoListRow
                                        key={key}
                                        title={title}
                                        icon={icon}
                                        accent={surface.accents[key]}
                                        count={overview.smartCounts[key]}
                                        surface={surface}
                                        onPress={() => handleSelectList({kind: "smart", key})}
                                    />
                                ))}
                                <View
                                    style={{
                                        height: StyleSheet.hairlineWidth,
                                        backgroundColor: surface.divider,
                                        marginHorizontal: TODO_SPACE.lg,
                                        marginVertical: TODO_SPACE.xs,
                                    }}
                                />
                                <UnText
                                    accessibilityRole="header"
                                    size={TODO_TEXT.caption}
                                    color={surface.textSecondary}
                                    style={{
                                        paddingHorizontal: TODO_SPACE.lg,
                                        paddingTop: TODO_SPACE.sm,
                                        paddingBottom: TODO_SPACE.xs,
                                    }}>
                                    我的列表
                                </UnText>
                                {overview.lists.map(list => (
                                    <TodoListRow
                                        key={list.id}
                                        title={list.name}
                                        icon={list.icon}
                                        accent={list.color ?? surface.primary}
                                        count={list.activeCount}
                                        surface={surface}
                                        onPress={() => handleSelectList({kind: "custom", listId: list.id})}
                                    />
                                ))}
                                {overview.lists.length === 0 && (
                                    <UnText
                                        size={TODO_TEXT.meta}
                                        color={surface.textSecondary}
                                        style={{padding: TODO_SPACE.lg}}>
                                        还没有自定义列表，点击下方新增
                                    </UnText>
                                )}
                            </>
                        )}
                    </TodoSectionCard>
                </ScrollView>
            )}
            <BottomActionBar surface={surface} disabled={!overview} onPress={() => setSheetVisible(true)} />
            <CreateListSheet
                visible={sheetVisible}
                saving={saving}
                surface={surface}
                onClose={() => setSheetVisible(false)}
                onSubmit={createList}
            />
        </View>
    );
}
