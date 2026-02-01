export type TodoId = string;

export interface Todo {
  id: TodoId;
  title: string;
  done: boolean;
  createdAt: string; // ISO
  updatedAt: string; // ISO
}

export interface CreateTodoInput {
  title: string;
}

export interface UpdateTodoInput {
  title: string;
  done: boolean;
}
