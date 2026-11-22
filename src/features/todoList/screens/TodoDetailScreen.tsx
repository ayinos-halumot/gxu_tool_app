import {useLayoutEffect, useState} from "react";
import {ActivityIndicator, Keyboard, View} from "react-native";
import {useNavigation, useRoute, type RouteProp} from "@react-navigation/native";
import type {NativeStackNavigationProp} from "@react-navigation/native-stack";
import {UnText} from "@/components/un-ui";
import {CreateListSheet} from "../components/CreateListSheet";
import {QuickAddBar} from "../components/QuickAddBar";
import {TodoAction} from "../components/TodoAction";
import {TodoDetailItems} from "../components/TodoDetailItems";
import {TodoItemSheet} from "../components/TodoItemSheet";
import {TodoListMenu} from "../components/TodoListMenu";
import {TodoLoadError} from "../components/TodoLoadError";
import {TodoSectionCard} from "../components/TodoSectionCard";
import {confirmTodoDeletion} from "../components/confirmTodoDeletion";
import {useTodoDetail} from "../hooks/useTodoDetail";
import {TODO_SPACE, TODO_TEXT, useTodoSurface} from "../theme/useTodoSurface";
import type {TodoItem, TodoListInfo, TodoStackParams} from "../type/todo";
import {SMART_LISTS} from "../utils/todoPresets";

export function TodoDetailScreen() {
    const {params: target} = useRoute<RouteProp<TodoStackParams, "TodoListDetail">>();
    const navigation = useNavigation<NativeStackNavigationProp<TodoStackParams>>();
    const surface = useTodoSurface();
    const detail = useTodoDetail(target);
    const {data, now, loading, saving, error, reload} = detail;
    const [menuOpen, setMenuOpen] = useState(false);
    const [listToEdit, setListToEdit] = useState<TodoListInfo | null>(null);
    const [itemToEdit, setItemToEdit] = useState<TodoItem | null>(null);
    const list = data?.list;
    const title = target.kind === "smart" ? SMART_LISTS.find(preset => preset.key === target.key)?.title : list?.name;

    useLayoutEffect(() => {
        function openMenu() {
            Keyboard.dismiss();
            setMenuOpen(true);
        }
        navigation.setOptions({
            title: title ?? "待办事项",
            headerRight: list
                ? () => (
                      <TodoAction
                          label="清单管理"
                          icon="dots-vertical"
                          surface={surface}
                          disabled={saving}
                          onPress={openMenu}
                      />
                  )
                : () => null,
        });
    }, [navigation, title, list, saving, surface]);

    function confirmDelete(listToDelete: TodoListInfo) {
        setMenuOpen(false);
        confirmTodoDeletion({
            title: "删除清单？",
            message: `「${listToDelete.name}」及其中全部事项将永久删除。`,
            actionLabel: "删除清单",
            onConfirm: async () => {
                if ((await detail.removeList(listToDelete.id)) && navigation.isFocused()) navigation.goBack();
            },
        });
    }

    return (
        <View style={{flex: 1}}>
            {loading && !data && (
                <View style={{flex: 1, justifyContent: "center"}}>
                    <ActivityIndicator accessibilityLabel="正在读取事项" color={surface.action} />
                </View>
            )}
            {error && (
                <View style={{margin: TODO_SPACE.lg}}>
                    <TodoSectionCard surface={surface}>
                        <TodoLoadError message={error} surface={surface} onRetry={reload} />
                    </TodoSectionCard>
                </View>
            )}
            {!data && !loading && !error && (
                <UnText size={TODO_TEXT.body} color={surface.textSecondary} style={{margin: TODO_SPACE.lg}}>
                    该清单已删除
                </UnText>
            )}
            {data && (
                <>
                    <TodoDetailItems
                        items={data.items}
                        now={now}
                        surface={surface}
                        disabled={saving}
                        showList={target.kind === "smart"}
                        onCompleted={detail.toggleCompleted}
                        onImportant={detail.toggleImportant}
                        onEdit={item => {
                            Keyboard.dismiss();
                            setItemToEdit(item);
                        }}
                    />
                    <QuickAddBar
                        surface={surface}
                        now={now}
                        saving={saving}
                        onSubmit={detail.createItem}
                        importantByDefault={target.kind === "smart" && target.key === "important"}
                    />
                </>
            )}
            {menuOpen && list && (
                <TodoListMenu
                    surface={surface}
                    onClose={() => setMenuOpen(false)}
                    onEdit={() => {
                        setMenuOpen(false);
                        setListToEdit(list);
                    }}
                    onDelete={() => confirmDelete(list)}
                />
            )}
            {listToEdit && (
                <CreateListSheet
                    visible
                    surface={surface}
                    saving={saving}
                    initialValues={listToEdit}
                    onClose={() => setListToEdit(null)}
                    onSubmit={input => detail.updateList(listToEdit.id, input)}
                />
            )}
            {itemToEdit && (
                <TodoItemSheet
                    item={itemToEdit}
                    now={now}
                    surface={surface}
                    saving={saving}
                    onClose={() => setItemToEdit(null)}
                    onSave={input => detail.updateItem(itemToEdit.id, input)}
                    onDelete={() => detail.removeItem(itemToEdit.id)}
                />
            )}
        </View>
    );
}
