import {View} from "react-native";
import {Flex, NumberInput, UnText} from "@/components/un-ui";
import {useTheme} from "@rneui/themed";
import {useState} from "react";

export const ScoreAccountSheet = () => {
    const {theme} = useTheme();

    const demo = {
        id: "1",
        name: "平时分",
        weight: 40,
        score: null,
    };

    const [target, setTarget] = useState<string>();

    return (
        <View>
            <Flex>
                <UnText size={20} style={{fontWeight: "bold", marginTop: 8}}>
                    成绩占比
                </UnText>
            </Flex>

            <Flex>
                <UnText>平时分</UnText>
                <NumberInput value={30} />
            </Flex>
        </View>
    );
};
