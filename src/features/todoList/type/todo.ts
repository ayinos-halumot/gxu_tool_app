import {z} from "zod";

export const todoListIcons = [
    "format-list-bulleted",
    "book-open-variant",
    "flask-outline",
    "account-group-outline",
    "pencil-outline",
    "calendar-outline",
] as const;

export const DEFAULT_TODO_ICON = todoListIcons[0];

export const createTodoListSchema = z.object({
    name: z
        .string()
        .trim()
        .min(1, "请输入列表名称")
        .max(24, "列表名称最多 24 个字符"),
    icon: z.enum(todoListIcons).default(DEFAULT_TODO_ICON),
    color: z
        .string()
        .regex(/^#[0-9a-fA-F]{6}$/, "请选择有效的强调色")
        .nullable()
        .default(null),
});

export type CreateTodoListInput = z.input<typeof createTodoListSchema>;
export type TodoListIcon = (typeof todoListIcons)[number];
export type SmartListKey = "my_day" | "important" | "tasks";

export type TodoListTarget =
    | {kind: "smart"; key: SmartListKey}
    | {kind: "custom"; listId: number};

export type TodoListSummary = z.output<typeof createTodoListSchema> & {
    id: number;
    activeCount: number;
};

export type TodoOverview = {
    smartCounts: Record<SmartListKey, number>;
    lists: TodoListSummary[];
};
