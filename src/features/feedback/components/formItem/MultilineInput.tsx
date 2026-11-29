import {Controller, useFormContext} from "react-hook-form";
import {StyleSheet, Text, TextInput, View} from "react-native";
import React, {JSX, useMemo} from "react";

import {formStyles} from "./formStyles";
import {InputProps} from "@/features/feedback/components/formItem/Input.tsx";
import {useTheme} from "@rneui/themed";

export const MultilineInput = ({name, label, rules, placeholder, keyboardType, onFocus}: InputProps): JSX.Element => {
    const {theme} = useTheme();
    const styles = useMemo(() => makeStyles(theme), [theme]);
    const {
        control,
        formState: {errors},
    } = useFormContext();

    return (
        <View style={{width: "100%"}}>
            <Text style={[formStyles.label, {color: theme.colors.grey0}]}>{label}</Text>
            <Controller
                control={control}
                name={name}
                rules={rules}
                render={({field: {onChange, value}}) => (
                    <TextInput
                        style={styles.input}
                        placeholderTextColor={theme.colors.grey2}
                        placeholder={placeholder || ""}
                        value={value}
                        multiline
                        onChangeText={onChange}
                        keyboardType={keyboardType || "default"}
                        onFocus={onFocus}
                    />
                )}
            />
            {errors[name] && <Text style={formStyles.error}>{(errors[name] as any).message}</Text>}
        </View>
    );
};

const makeStyles = (theme: any) => StyleSheet.create({
    input: {
        borderWidth: StyleSheet.hairlineWidth,
        borderColor: theme.colors.grey2,
        borderRadius: 8,
        paddingHorizontal: 8,
        fontSize: 16,
        height: 150,
        textAlignVertical: "top",
        color: theme.colors.grey0,
    },
});
