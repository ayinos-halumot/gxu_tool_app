import {useState} from "react";
import {SectionList, View} from "react-native";
import {UnText} from "@/components/un-ui";
import {TODO_SPACE, TODO_TEXT, type TodoSurface} from "../theme/useTodoSurface";
import type {TodoItem} from "../type/todo";
import {TodoAction} from "./TodoAction";
import {TodoItemRow} from "./TodoItemRow";

type Props = {
    items: TodoItem[];
    now: Date;
    surface: TodoSurface;
    showList: boolean;
    disabled: boolean;
    onEdit: (item: TodoItem) => void;
    onCompleted: (item: TodoItem) => void;
    onImportant: (item: TodoItem) => void;
};

/** 详情中已完成组默认折叠，展开后可撤回完成状态。 */
export function TodoDetailItems({items, now, surface, showList, disabled, onEdit, onCompleted, onImportant}: Props) {
    const [expanded, setExpanded] = useState(false);
    const active = items.filter(item => !item.isCompleted);
    const completed = items.filter(item => item.isCompleted);
    const sections = [
        {key: "active", data: active},
        {key: "completed", data: expanded ? completed : []},
    ];
    const completedLabel = `已完成 (${completed.length})`;

    return (
        <SectionList
            style={{flex: 1}}
            contentContainerStyle={{padding: TODO_SPACE.lg}}
            sections={sections}
            keyboardShouldPersistTaps="handled"
            stickySectionHeadersEnabled={false}
            keyExtractor={item => String(item.id)}
            renderSectionHeader={({section}) => {
                if (section.key === "active" && active.length === 0) {
                    return (
                        <UnText size={TODO_TEXT.body} color={surface.textSecondary} style={{padding: TODO_SPACE.lg}}>
                            {completed.length ? "没有未完成事项" : "还没有事项，试着添加一条"}
                        </UnText>
                    );
                }
                if (section.key !== "completed" || completed.length === 0) return null;
                return (
                    <View style={{alignItems: "flex-start", paddingTop: TODO_SPACE.sm}}>
                        <TodoAction
                            label={completedLabel}
                            surface={surface}
                            accessibilityState={{expanded}}
                            icon={expanded ? "chevron-down" : "chevron-right"}
                            onPress={() => setExpanded(!expanded)}>
                            {completedLabel}
                        </TodoAction>
                    </View>
                );
            }}
            renderItem={({item}) => (
                <View style={{backgroundColor: surface.cardBg}}>
                    <TodoItemRow
                        item={item}
                        now={now}
                        showList={showList}
                        surface={surface}
                        disabled={disabled}
                        onEdit={() => onEdit(item)}
                        onCompleted={() => onCompleted(item)}
                        onImportant={() => onImportant(item)}
                    />
                </View>
            )}
        />
    );
}
