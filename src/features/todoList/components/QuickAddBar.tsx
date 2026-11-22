import {useRef, useState} from "react";
import {Keyboard, StyleSheet, TextInput, View} from "react-native";
import {UnBottomSheet, UnText} from "@/components/un-ui";
import {TODO_RADIUS, TODO_SHEET, TODO_SIZE, TODO_SPACE, TODO_TEXT, type TodoSurface} from "../theme/useTodoSurface";
import {createTodoItemSchema, type CreateTodoItemInput} from "../type/todo";
import {formatTodoDue} from "../utils/todoDates";
import {DueDateField} from "./DueDateField";
import {TodoAction} from "./TodoAction";

type Props = {
    importantByDefault: boolean;
    now: Date;
    saving: boolean;
    surface: TodoSurface;
    onSubmit: (input: CreateTodoItemInput) => Promise<boolean>;
};

/** 回车或点击加号添加事项，成功后才清空表单。 */
export function QuickAddBar({importantByDefault, now, saving, surface, onSubmit}: Props) {
    const [title, setTitle] = useState("");
    const [dueAt, setDueAt] = useState<Date | null>(null);
    const [starred, setStarred] = useState(false);
    const [dateOpen, setDateOpen] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const submitting = useRef(false);
    const isImportant = importantByDefault || starred;
    const dateLabel = dueAt ? formatTodoDue(dueAt, now) : "截止日期";

    async function submit() {
        if (saving || submitting.current) return;
        const result = createTodoItemSchema.safeParse({title, dueAt, isImportant});
        if (!result.success) {
            setError(result.error.issues[0].message);
            return;
        }
        submitting.current = true;
        setError(null);
        try {
            if (await onSubmit(result.data)) {
                setTitle("");
                setDueAt(null);
                setStarred(false);
            } else setError("添加失败，请重试");
        } finally {
            submitting.current = false;
        }
    }

    return (
        <View style={[styles.bar, {borderTopColor: surface.divider, backgroundColor: surface.barBg}]}>
            {error && (
                <UnText size={TODO_TEXT.meta} color={surface.danger} accessibilityLiveRegion="polite">
                    {error}
                </UnText>
            )}
            <View style={{flexDirection: "row", alignItems: "center", gap: TODO_SPACE.xs}}>
                <TextInput
                    accessibilityLabel="事项标题"
                    placeholder="添加事项"
                    placeholderTextColor={surface.textSecondary}
                    selectionColor={surface.primary}
                    style={[styles.input, {backgroundColor: surface.fieldBg, color: surface.textPrimary}]}
                    value={title}
                    editable={!saving}
                    returnKeyType="done"
                    submitBehavior="submit"
                    onChangeText={value => {
                        setTitle(value);
                        setError(null);
                    }}
                    onSubmitEditing={submit}
                />
                <TodoAction
                    label="添加事项"
                    icon="plus"
                    selected
                    surface={surface}
                    disabled={saving || !title.trim()}
                    onPress={submit}
                />
            </View>
            <View style={{flexDirection: "row", alignItems: "center", gap: TODO_SPACE.xs}}>
                <TodoAction
                    label={`设置截止日期：${dateLabel}`}
                    icon="calendar-outline"
                    surface={surface}
                    disabled={saving}
                    selected={dueAt !== null}
                    onPress={() => {
                        Keyboard.dismiss();
                        setDateOpen(true);
                    }}>
                    {dateLabel}
                </TodoAction>
                <TodoAction
                    label={isImportant ? "已标为重要" : "标为重要"}
                    icon={isImportant ? "star" : "star-outline"}
                    surface={surface}
                    accessibilityState={{selected: isImportant}}
                    color={isImportant ? surface.badge(surface.accents.important).foreground : surface.textSecondary}
                    disabled={saving || importantByDefault}
                    onPress={() => setStarred(!starred)}
                />
            </View>
            {dateOpen && (
                <UnBottomSheet
                    isVisible
                    useDefaultContainer={false}
                    onBackdropPress={() => setDateOpen(false)}
                    containerStyle={[TODO_SHEET, {backgroundColor: surface.sheetBg}]}>
                    <DueDateField
                        value={dueAt}
                        now={now}
                        surface={surface}
                        disabled={saving}
                        onChange={value => {
                            setDueAt(value);
                            setDateOpen(false);
                        }}
                    />
                </UnBottomSheet>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    bar: {paddingHorizontal: TODO_SPACE.lg, paddingTop: TODO_SPACE.sm, borderTopWidth: StyleSheet.hairlineWidth},
    input: {
        flex: 1,
        minHeight: TODO_SIZE.choice,
        fontSize: TODO_TEXT.body,
        paddingHorizontal: TODO_SPACE.md,
        borderRadius: TODO_RADIUS.md,
    },
});
