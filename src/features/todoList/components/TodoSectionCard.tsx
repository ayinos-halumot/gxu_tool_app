import type {PropsWithChildren} from "react";
import {StyleSheet, View} from "react-native";
import {
    TODO_RADIUS,
    TODO_SPACE,
    type TodoSurface,
} from "../theme/useTodoSurface";

type Props = PropsWithChildren<{surface: TodoSurface}>;

export function TodoSectionCard({surface, children}: Props) {
    return (
        <View
            style={{
                backgroundColor: surface.cardBg,
                borderColor: surface.divider,
                borderWidth: StyleSheet.hairlineWidth,
                borderRadius: TODO_RADIUS.lg,
                overflow: "hidden",
                paddingVertical: TODO_SPACE.xs,
            }}>
            {children}
        </View>
    );
}
