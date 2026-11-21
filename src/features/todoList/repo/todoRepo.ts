import dayjs from "dayjs";
import {and, count, eq, sql} from "drizzle-orm";
import {db, initDB} from "@/core/db";
import {todoItems, todoLists} from "@/core/schema";
import {mmkv} from "@/store/mmkv";
import {
    createTodoListSchema,
    DEFAULT_TODO_ICON,
    type CreateTodoListInput,
    type TodoListSummary,
    type TodoOverview,
    todoListIcons,
} from "../type/todo";
import {SEEDED_LISTS} from "../utils/todoPresets";

const SEED_KEY = "todo:lists_seeded";
const activeItems = eq(todoItems.isCompleted, false);

/** 首次访问时补齐预置列表。单条 INSERT 原子检查空表并写入，MMKV 只在写入成功后置位。 */
export async function ensureSeeded(): Promise<void> {
    if (mmkv.getBoolean(SEED_KEY)) return;

    await initDB();
    const now = Date.now();
    const rows = SEEDED_LISTS.map(
        ({name, icon}, index) =>
            sql`(${name}, ${icon}, ${index}, ${now}, ${now})`,
    );
    await db.run(sql`
        with presets(name, icon, sortOrder, createdAt, updatedAt) as (values ${sql.join(rows, sql`, `)})
        insert into ${todoLists} (name, icon, sortOrder, createdAt, updatedAt)
        select * from presets
        where not exists (select 1 from ${todoLists})
    `);
    mmkv.set(SEED_KEY, true);
}

/** 读取设备本地的清单与真实未完成数。我的一天按设备的当前自然日查询。 */
export async function listOverview(): Promise<TodoOverview> {
    await initDB();
    await ensureSeeded();

    const today = dayjs().format("YYYY-MM-DD");
    const [smartCounts] = await db
        .select({
            my_day: sql<number>`count(case when ${todoItems.myDayDate} = ${today} then 1 end)`,
            important: sql<number>`count(case when ${todoItems.isImportant} = 1 then 1 end)`,
            tasks: sql<number>`count(case when ${todoItems.listId} is null then 1 end)`,
        })
        .from(todoItems)
        .where(activeItems);
    const lists = await db
        .select({
            id: todoLists.id,
            name: todoLists.name,
            icon: todoLists.icon,
            color: todoLists.color,
            activeCount: count(todoItems.id),
        })
        .from(todoLists)
        .leftJoin(
            todoItems,
            and(eq(todoItems.listId, todoLists.id), activeItems),
        )
        .groupBy(todoLists.id)
        .orderBy(todoLists.sortOrder, todoLists.id);

    return {
        smartCounts,
        lists: lists.map(list => ({
            ...list,
            icon:
                todoListIcons.find(icon => icon === list.icon) ??
                DEFAULT_TODO_ICON,
            color: /^#[0-9a-f]{6}$/i.test(list.color ?? "") ? list.color : null,
        })),
    };
}

/** 校验并追加一个自定义清单。排序值在写入语句内计算，以支持并发创建。 */
export async function createList(
    input: CreateTodoListInput,
): Promise<TodoListSummary> {
    const values = createTodoListSchema.parse(input);
    await initDB();
    await ensureSeeded();

    const now = new Date();
    const [{id}] = await db
        .insert(todoLists)
        .values({
            ...values,
            sortOrder: sql`(select coalesce(max(sortOrder), -1) + 1 from ${todoLists})`,
            createdAt: now,
            updatedAt: now,
        })
        .returning({id: todoLists.id});

    return {...values, id, activeCount: 0};
}
