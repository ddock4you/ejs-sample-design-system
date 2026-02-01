import crypto from "node:crypto";
import type { CreateTodoInput, Todo, TodoId, UpdateTodoInput } from "../../shared/todo";

type Ok<T> = { ok: true; data: T };
type Err = { ok: false; error: string; status: number };

const store: Todo[] = [];

function nowIso() {
  return new Date().toISOString();
}

function validateTitle(title: string) {
  const cleaned = title.trim().replace(/\s+/g, " ");
  if (!cleaned) return { ok: false as const, error: "Title is required" };
  if (cleaned.length > 80) return { ok: false as const, error: "Title must be <= 80 chars" };
  return { ok: true as const, value: cleaned };
}

export const todoService = {
  list(): Todo[] {
    return [...store].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  get(id: TodoId): Todo | undefined {
    return store.find((t) => t.id === id);
  },

  create(input: CreateTodoInput): Ok<Todo> | Err {
    const v = validateTitle(input.title);
    if (!v.ok) return { ok: false, error: v.error, status: 400 };

    const t: Todo = {
      id: crypto.randomUUID(),
      title: v.value,
      done: false,
      createdAt: nowIso(),
      updatedAt: nowIso()
    };
    store.push(t);
    return { ok: true, data: t };
  },

  update(id: TodoId, input: UpdateTodoInput): Ok<Todo> | Err {
    const t = store.find((x) => x.id === id);
    if (!t) return { ok: false, error: "Todo not found", status: 404 };

    const v = validateTitle(input.title);
    if (!v.ok) return { ok: false, error: v.error, status: 400 };

    t.title = v.value;
    t.done = Boolean(input.done);
    t.updatedAt = nowIso();

    return { ok: true, data: t };
  },

  remove(id: TodoId): Ok<{ id: TodoId }> | Err {
    const idx = store.findIndex((t) => t.id === id);
    if (idx < 0) return { ok: false, error: "Todo not found", status: 404 };
    store.splice(idx, 1);
    return { ok: true, data: { id } };
  }
};
