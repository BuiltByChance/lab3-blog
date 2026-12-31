import { promises as fs } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";

type Table = "comments" | "likes" | "views";
const dbDir = path.join(process.cwd(), "data");
const globalForWrites = globalThis as typeof globalThis & { __lab3JsonWrites?: Map<Table, Promise<void>> };
const writes = globalForWrites.__lab3JsonWrites ?? (globalForWrites.__lab3JsonWrites = new Map());

export async function readTable<T>(table: Table): Promise<T[]> {
  try {
    return JSON.parse(await fs.readFile(path.join(dbDir, `${table}.json`), "utf8")) as T[];
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }
}

async function writeTable<T>(table: Table, rows: T[]): Promise<void> {
  await fs.mkdir(dbDir, { recursive: true });
  const target = path.join(dbDir, `${table}.json`);
  const temporary = `${target}.${randomUUID()}.tmp`;
  try {
    await fs.writeFile(temporary, JSON.stringify(rows, null, 2) + "\n", "utf8");
    await fs.rename(temporary, target);
  } finally {
    await fs.rm(temporary, { force: true });
  }
}

// 一个进程内同张表的读、改、写串行执行，避免并发写入覆盖。
export async function mutateTable<T, R>(table: Table, change: (rows: T[]) => R): Promise<R> {
  const prior = writes.get(table) ?? Promise.resolve();
  const operation = prior.then(async () => {
    const rows = await readTable<T>(table);
    const result = change(rows);
    await writeTable(table, rows);
    return result;
  });
  const tail = operation.then(() => undefined, () => undefined);
  writes.set(table, tail);
  try {
    return await operation;
  } finally {
    if (writes.get(table) === tail) writes.delete(table);
  }
}
