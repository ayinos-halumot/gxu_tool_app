import {ScrollView, StyleSheet, TextStyle, ViewStyle} from "react-native";
import {buildScheme, radius, spacing, typography} from "@/shared/md3.ts";
import {useTheme} from "@rneui/themed";
import React, {useMemo} from "react";
import {Cell, Row, Table} from "react-native-reanimated-table";
import {UnText} from "@/components/un-ui/UnText.tsx";

export interface UnTableProps<T = any> {
    cols: UnTableCols<T>;
    rowHeight?: number;
    headerHeight?: number;
    data: T[];
    style?: ViewStyle;
    borderStyle?: {
        borderColor?: string;
        borderWidth?: number;
    };
    noDataText?: React.ReactNode;
    hideHeader?: boolean;
}

export interface UnTableCol<T> {
    dataIndex: keyof T;
    key: any;
    default: React.ReactNode;
    render: (value: any, record: T, index: number) => React.ReactNode;

    width: number;
    flex: number;

    title: React.ReactNode;
    headerStyle: ViewStyle;
    headerTextStyle: TextStyle;

    cellStyle: ViewStyle;
    cellTextStyle: TextStyle;
}
export type UnTableCols<T = any> = Partial<UnTableCol<T>>[];

export function UnTable<T = any>(props: UnTableProps<T>) {
    const {theme} = useTheme();
    const scheme = buildScheme(theme.colors.primary, theme.mode === "dark" ? "dark" : "light");
    const style = StyleSheet.create({
        tableText: {
            color: scheme.onSurface,
            textAlign: "center",
            margin: 5,
        },
        tableCell: {
            borderBottomWidth: 1,
            borderBottomColor: theme.colors.grey2,
        },
        table: {
            borderRadius: radius.lg,
            paddingBottom: 16,
            overflow: "hidden",
        },
        tableHeader: {
            backgroundColor: scheme.surfaceContainerHigh,
        },
        noData: {
            padding: 8,
            borderBottomWidth: 1,
            borderBottomColor: theme.colors.grey2,
        },
    });

    const cells = useMemo(
        () =>
            props.data.map((record, i) => (
                <Row
                    data={props.cols.map(col => (
                        <Cell
                            width={col.width}
                            flex={col.flex}
                            height={props.rowHeight ?? 50}
                            textStyle={[style.tableText, col.cellTextStyle]}
                            style={[style.tableCell, col.cellStyle]}
                            data={
                                (col.dataIndex !== undefined
                                    ? (col.render?.(record[col.dataIndex], record, i) ??
                                      record[col.dataIndex] ??
                                      col.default)
                                    : (col.render?.(undefined, record, i) ?? col.default)) as React.ReactNode
                            }
                        />
                    ))}
                />
            )),
        [props.data],
    );
    return (
        <ScrollView horizontal>
            <Table borderStyle={props.borderStyle} style={[style.table, props.style]}>
                {!props.hideHeader && (
                    <Row
                        data={props.cols.map(col => (
                            <Cell
                                data={[col.title ?? ""]}
                                width={col.width}
                                flex={col.flex}
                                textStyle={[style.tableText, col.headerTextStyle]}
                                style={[style.tableHeader, col.headerStyle]}
                                height={props.headerHeight ?? 50}
                            />
                        ))}
                    />
                )}
                {props.data.length > 0 ? (
                    cells
                ) : (
                    <Row
                        data={[
                            !props.noDataText || typeof props.noDataText === "string" ? (
                                <UnText style={{textAlign: "center"}}>{props.noDataText ?? "暂无数据"}</UnText>
                            ) : (
                                props.noDataText
                            ),
                        ]}
                        style={style.noData}
                    />
                )}
            </Table>
        </ScrollView>
    );
}
