import React, {useEffect, useMemo} from "react";
import {ThemeProvider} from "@rneui/themed";
import {generateUiTheme} from "@/shared/theme.ts";
import {Root} from "./src/screens/Root.tsx";
import {useColorScheme} from "react-native";
import {SafeAreaProvider} from "react-native-safe-area-context";
import {PaperProvider} from "react-native-paper";
import {buildPaperTheme} from "@/shared/paperTheme.ts";
import {useUserConfig} from "@/hooks/useUserConfig.ts";
import {openAppEvent} from "@/features/feedback/api/event.ts";
import {migrateTemplates} from "@/features/evaluation/store/defaultTemplate.ts";
import {initDB} from "@/core/db.ts";
import {ensureStartDay} from "@/features/courseSchedule/repo/startDay.ts";
import {checkOTA, cleanStaleOTA} from "@/core/ota.ts";
import {JwMachine} from "@/core/auth/Jw/JwMachine.ts";
import {syncInfo} from "@/core/repo/userProfileServer.ts";

function safe<T>(p: Promise<T>, label: string) {
    return p.catch(e => console.warn(`${label}:`, e));
}

function App(): React.JSX.Element {
    const colorScheme = useColorScheme();
    /*
     * @rneui 主题也要跟用户主题色走：
     * 以前这里用的是静态的 theme（buildScheme 写死 #48A6EF），
     * 导致 un-ui 那 18 个仍读 rneui colors 的组件永远不变色。
     * 现在改用 generateUiTheme(config) 按 primaryColor 现场生成。
     */
    const {store: ucStoreForTheme} = useUserConfig();
    const primaryColorForTheme = ucStoreForTheme(s => s.theme.primaryColor);
    /*
     * 深浅色要跟「主题与外观 → 深浅模式」走：
     * auto 用系统值，light / dark 强制指定。
     * 以前这里直接用 colorScheme，导致用户选深色但 @rneui 仍是浅色板 → 标题白、卡片文字黑。
     */
    const md3ModeForTheme = ucStoreForTheme(s => s.theme.md3Mode) ?? "auto";
    const effectiveScheme: "light" | "dark" =
        md3ModeForTheme === "auto" ? ((colorScheme ?? "light") as "light" | "dark") : md3ModeForTheme;
    const currentTheme = useMemo(
        () => generateUiTheme(ucStoreForTheme.getState(), effectiveScheme),
        [primaryColorForTheme, effectiveScheme],
    );

    /*
     * Paper 的 MD3 主题：种子色取用户自选的主题色（默认 #48A6EF），
     * 由 buildPaperTheme 推导整套 tonal 色板，深浅色跟随系统。
     */
    const {store: ucStore} = useUserConfig();
    const primaryColor = ucStore(s => s.theme.primaryColor);
    const md3Scheme = ucStore(s => s.theme.md3Scheme) ?? "tonalSpot";
    const md3Contrast = ucStore(s => s.theme.md3Contrast) ?? "standard";
    const md3Mode = ucStore(s => s.theme.md3Mode) ?? "auto";
    const dark = md3Mode === "auto" ? (colorScheme ?? "light") === "dark" : md3Mode === "dark";
    const paperTheme = useMemo(
        () => buildPaperTheme(primaryColor || "#48A6EF", dark, md3Scheme, md3Contrast),
        [primaryColor, dark, md3Scheme, md3Contrast],
    );

    // 应用初始化
    useEffect(() => {
        // 非 DB、不阻塞首屏：与 DB 初始化并行，各自失败不影响别处
        safe(openAppEvent(), "openAppEvent");
        safe(cleanStaleOTA().then(() => checkOTA()), "checkOTA");
        safe(ensureStartDay(),"ensureStartDay");
        (async () => {
            // DB 是硬前提，先就绪；失败则后续 DB 依赖任务都会失败，但错误隔离不会崩
            await safe(initDB(), "initDB");
            // 依赖 DB 的任务并行拉取
            await Promise.all([
                safe(migrateTemplates(), "migrateTemplates"),
                safe(
                    JwMachine.loadAccount().then(a => (a?.username ? syncInfo(a.username) : null)),
                    "syncInfo",
                ),
            ]);
        })();
    }, []);

    return (
        <ThemeProvider theme={currentTheme} key={effectiveScheme}>
            <PaperProvider theme={paperTheme}>
                <SafeAreaProvider>
                    <Root />
                </SafeAreaProvider>
            </PaperProvider>
        </ThemeProvider>
    );
}

export default App;
