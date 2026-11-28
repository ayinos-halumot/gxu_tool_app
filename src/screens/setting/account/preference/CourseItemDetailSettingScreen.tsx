import {KeyboardAvoidingView, ScrollView, StyleSheet, TextInput, View} from "react-native";
import {UnText} from "@/components/un-ui/UnText.tsx";
import {Button, Divider, Text, useTheme} from "@rneui/themed";
import {useEffect, useState} from "react";
import {Course} from "@/type/infoQuery/course/course.ts";
import {store} from "@/core/store.ts";
import Flex from "@/components/un-ui/Flex.tsx";
import {UnPicker} from "@/components/un-ui/UnPicker.tsx";
import {Picker} from "@react-native-picker/picker";
import {Row, Rows, Table} from "react-native-reanimated-table";
import {Color} from "@/shared/color.ts";
import {useUserConfig} from "@/hooks/useUserConfig.ts";

type CourseKeysType = keyof Omit<Course, "queryModel" | "userModel">;

export function CourseItemDetailSettingScreen() {
    const {store: ucStore} = useUserConfig();
    const {theme} = useTheme();
    const [courseList, setCourseList] = useState<Course[]>([]);
    const [activeCourseIndex, setActiveCourseIndex] = useState(0);
    const activeCourse = courseList[activeCourseIndex];

    const courseDetail = ucStore(s => s.preference.courseDetail);

    const style = StyleSheet.create({
        input: {
            color: theme.colors.black,
            backgroundColor: Color(theme.colors.grey2).setAlpha(0.1).rgbaString,
        },
        table: {
            marginVertical: 20,
        },
        tableText: {
            color: theme.colors.black,
        },
        tableRow: {
            height: 50,
        },
    });

    function editLabel(prop: CourseKeysType, label: string) {
        const s = ucStore.getState();
        ucStore.getState().update("preference", {
            ...s.preference,
            courseDetail: {
                ...s.preference.courseDetail,
                [prop]: { ...s.preference.courseDetail[prop], label },
            },
        });
    }

    function toggleShow(prop: CourseKeysType) {
        const s = ucStore.getState();
        const newShow = !s.preference.courseDetail[prop].show;
        ucStore.getState().update("preference", {
            ...s.preference,
            courseDetail: {
                ...s.preference.courseDetail,
                [prop]: { ...s.preference.courseDetail[prop], show: newShow },
            },
        });
    }

    function save() {
        // save is now a no-op since updates are done via store.update
    }

    const table = {
        header: ["属性", "标签", "预览", "操作"],
        flex: [1, 1, 1, 1],
        showingProps: Object.entries(courseDetail)
            .filter(prop => prop[1].show)
            .map(prop => [
                prop[0],
                <TextInput
                    style={style.input}
                    onChangeText={v => editLabel(prop[0] as CourseKeysType, v)}
                    onEndEditing={save}
                    placeholder="输入标签"
                    value={prop[1].label}
                />,
                <Text numberOfLines={2}>{activeCourse?.[prop[0] as CourseKeysType] ?? ""}</Text>,
                <Button key={prop[0]} type="clear" onPress={() => toggleShow(prop[0] as CourseKeysType)}>
                    隐藏
                </Button>,
            ]),
        availableProps: Object.entries(courseDetail)
            .filter(prop => !prop[1].show)
            .map(prop => [
                prop[0],
                <TextInput
                    style={style.input}
                    onChangeText={v => editLabel(prop[0] as CourseKeysType, v)}
                    onEndEditing={save}
                    placeholder="输入标签"
                    value={prop[1].label}
                />,
                <Text numberOfLines={2}>{activeCourse?.[prop[0] as CourseKeysType] ?? ""}</Text>,
                <Button key={prop[0]} type="clear" onPress={() => toggleShow(prop[0] as CourseKeysType)}>
                    显示
                </Button>,
            ]),
    };

    async function init() {
        const courseRes = await store.load({
            key: "courseRes",
        }).catch(e => {
            console.warn(e);
            return {};
        });
        setCourseList(courseRes?.kbList ?? []);
    }

    useEffect(() => {
        init();
    }, []);

    return (
        <KeyboardAvoidingView style={{padding: "5%"}}>
            <ScrollView style={{paddingBottom: "5%", marginBottom: "5%", maxHeight: "93%"}}>
                <Flex gap={10}>
                    <UnText variant="bodyMedium">示例课程</UnText>
                    <View style={{flex: 1}}>
                        <UnPicker selectedValue={activeCourseIndex} onValueChange={setActiveCourseIndex}>
                            {courseList.map((course, index) => (
                                <Picker.Item label={course.kcmc} value={index} key={`course-${index}`} />
                            ))}
                        </UnPicker>
                    </View>
                </Flex>
                <UnText variant="bodyMedium">修改后请点击保存</UnText>
                <Divider />
                <UnText variant="bodyMedium">已添加的条目</UnText>
                <Table style={style.table}>
                    <Row style={style.tableRow} textStyle={style.tableText} data={table.header} flexArr={table.flex} />
                    <Rows style={style.tableRow} data={table.showingProps} textStyle={style.tableText} />
                </Table>
                <Divider />
                <UnText variant="bodyMedium">已添加的条目</UnText>
                <Table style={style.table}>
                    <Row style={style.tableRow} textStyle={style.tableText} data={table.header} flexArr={table.flex} />
                    <Rows style={style.tableRow} data={table.availableProps} textStyle={style.tableText} />
                </Table>
            </ScrollView>
            <Button onPress={save}>保存</Button>
        </KeyboardAvoidingView>
    );
}
