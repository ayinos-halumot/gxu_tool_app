/**
 * MD3 动态色彩（纯 JS 近似版）
 *
 * 说明：真正的 Material You 会从壁纸里提取种子色，需要读取图片像素——
 *      React Native 的 Image 拿不到像素数据，除非引入原生取色库。
 *      为了保持「纯 JS、可提 PR」，这里改成「精选种子色板」：
 *      用户选一个种子色，buildScheme 会据此推导出完整的一套 MD3 配色。
 *
 * 修改注意：新增配色只要往数组里加 {name, hex}，不需要改任何推导逻辑。
 */
export interface Md3SeedColor {
    name: string;
    hex: string;
}

export const MD3_SEED_COLORS: Md3SeedColor[] = [
    {name: "晴空蓝", hex: "#48A6EF"},
    {name: "靛青", hex: "#4A6CF7"},
    {name: "薄荷绿", hex: "#3DAE8B"},
    {name: "青竹", hex: "#2FA37A"},
    {name: "暖橙", hex: "#F0932B"},
    {name: "琥珀", hex: "#D9A404"},
    {name: "珊瑚", hex: "#EC6A78"},
    {name: "紫罗兰", hex: "#8C6BE0"},
];
