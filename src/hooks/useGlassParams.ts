import {useUserConfig} from "@/hooks/useUserConfig.ts";
import {defaultGlassConfig, IGlassParams, IUserGlassConfig} from "@/type/IUserConfig.ts";

export type GlassKind = keyof IUserGlassConfig;

/**
 * 读取某一类组件的玻璃参数
 *
 * 用户没调过就用默认值；老版本配置里没有这个字段也安全回退。
 */
export function useGlassParams(kind: GlassKind): IGlassParams {
    const store = useUserConfig().store;
    return store(s => s.glass?.[kind]) ?? defaultGlassConfig[kind];
}

/**
 * 把参数转成 <LiquidGlassView> 的 props
 *
 * 只做"原样透传"：不叠加任何自定义遮罩或亮度。
 * tintColor 为空字符串时表示不染色，直接不传。
 */
export function glassProps(p: IGlassParams): Record<string, any> {
    return {
        preset: p.preset,
        variant: p.variant,
        intensity: p.intensity,
        ...(p.blurRadius > 0 ? {blurRadius: p.blurRadius} : {}),
        ...(p.dim > 0 ? {dim: p.dim} : {}),
        edgeReflectionStrength: p.edgeReflectionStrength,
        thickness: p.thickness,
        borderRadius: p.borderRadius,
        rim: p.rim,
        specular: p.specular,
        interactive: p.interactive,
        ...(p.tintColor ? {tintColor: p.tintColor} : {}),
    };
}
