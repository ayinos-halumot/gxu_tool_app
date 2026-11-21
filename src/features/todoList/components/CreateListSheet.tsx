import {useEffect, useRef, useState} from "react";
import {ActivityIndicator, StyleSheet, TextInput, View} from "react-native";
import {UnBottomSheet, UnPressable, UnText} from "@/components/un-ui";
import {TODO_RADIUS, TODO_SIZE, TODO_SPACE, TODO_TEXT, type TodoSurface} from "../theme/useTodoSurface";
import {createTodoListSchema, DEFAULT_TODO_ICON, type CreateTodoListInput, type TodoListIcon} from "../type/todo";
import {CreateListOptions} from "./CreateListOptions";

type Props = {
    visible: boolean;
    saving: boolean;
    surface: TodoSurface;
    onClose: () => void;
    onSubmit: (input: CreateTodoListInput) => Promise<boolean>;
};

/** 新建列表表单。保存失败时保留输入，成功后收起。 */
export function CreateListSheet({visible, saving, surface, onClose, onSubmit}: Props) {
    const input = useRef<TextInput>(null);
    const submitting = useRef(false);
    const [name, setName] = useState<string | null>(null);
    const [icon, setIcon] = useState<TodoListIcon>(DEFAULT_TODO_ICON);
    const [color, setColor] = useState<string | null>(null);
    const [saveError, setSaveError] = useState(false);
    const result = createTodoListSchema.safeParse({name: name ?? "", icon, color});
    const validationError = name !== null && !result.success ? result.error.issues[0].message : null;
    const canSubmit = result.success && !saving;
    const activeBg = surface.badge(surface.primary).background;

    useEffect(() => {
        if (!visible) return;
        setName(null);
        setIcon(DEFAULT_TODO_ICON);
        setColor(null);
        setSaveError(false);
    }, [visible]);

    function dismiss() {
        if (!submitting.current) onClose();
    }

    async function submit() {
        if (submitting.current) return;
        if (!result.success) {
            setName(name ?? "");
            return;
        }
        submitting.current = true;
        setSaveError(false);
        try {
            if (await onSubmit(result.data)) onClose();
            else setSaveError(true);
        } finally {
            submitting.current = false;
        }
    }

    return (
        <UnBottomSheet
            isVisible={visible}
            useDefaultContainer={false}
            onBackdropPress={dismiss}
            modalProps={{onShow: () => input.current?.focus()}}
            scrollViewProps={{keyboardShouldPersistTaps: "handled"}}
            containerStyle={[styles.form, {backgroundColor: surface.sheetBg}]}>
            <UnText accessibilityRole="header" size={TODO_TEXT.title} weight="600" color={surface.textPrimary}>
                新增列表
            </UnText>
            <TextInput
                ref={input}
                accessibilityLabel="列表名称"
                placeholder="列表名称"
                placeholderTextColor={surface.textSecondary}
                selectionColor={surface.primary}
                editable={!saving}
                returnKeyType="done"
                submitBehavior="submit"
                value={name ?? ""}
                onChangeText={value => {
                    setName(value);
                    setSaveError(false);
                }}
                onSubmitEditing={submit}
                style={[
                    styles.input,
                    {
                        backgroundColor: surface.fieldBg,
                        color: surface.textPrimary,
                        borderColor: validationError ? surface.danger : surface.divider,
                    },
                ]}
            />
            {(validationError || saveError) && (
                <UnText accessibilityLiveRegion="polite" size={TODO_TEXT.meta} color={surface.danger}>
                    {validationError ?? "保存失败，请重试"}
                </UnText>
            )}
            <CreateListOptions
                icon={icon}
                color={color}
                disabled={saving}
                surface={surface}
                onSelectIcon={setIcon}
                onSelectColor={setColor}
            />
            <View style={{flexDirection: "row", justifyContent: "flex-end", gap: TODO_SPACE.sm}}>
                <UnPressable accessibilityRole="button" disabled={saving} onPress={dismiss} style={styles.button}>
                    <UnText size={TODO_TEXT.body} color={surface.textSecondary}>
                        取消
                    </UnText>
                </UnPressable>
                <UnPressable
                    accessibilityRole="button"
                    accessibilityLabel="创建"
                    accessibilityState={{disabled: !canSubmit, busy: saving}}
                    disabled={!canSubmit}
                    onPress={submit}
                    style={[styles.button, {backgroundColor: activeBg}]}>
                    {saving && <ActivityIndicator size="small" color={surface.action} />}
                    <UnText
                        size={TODO_TEXT.body}
                        weight="600"
                        color={canSubmit ? surface.action : surface.textSecondary}>
                        创建
                    </UnText>
                </UnPressable>
            </View>
        </UnBottomSheet>
    );
}

const styles = StyleSheet.create({
    form: {
        padding: TODO_SPACE.lg,
        gap: TODO_SPACE.sm,
        borderTopLeftRadius: TODO_RADIUS.lg,
        borderTopRightRadius: TODO_RADIUS.lg,
    },
    input: {
        minHeight: TODO_SIZE.choice,
        paddingHorizontal: TODO_SPACE.md,
        borderRadius: TODO_RADIUS.md,
        borderWidth: 1,
        fontSize: TODO_TEXT.body,
    },
    button: {
        minHeight: TODO_SIZE.choice,
        flexDirection: "row",
        alignItems: "center",
        gap: TODO_SPACE.sm,
        paddingHorizontal: TODO_SPACE.lg,
        borderRadius: TODO_RADIUS.md,
        overflow: "hidden",
    },
});
