
'use client';

import { useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import useLocalStorage from '@/hooks/use-local-storage';
import { ListTodo, Trash2, Plus } from 'lucide-react';

type Todo = {
  id: number;
  text: string;
  completed: boolean;
};

type TodosByDate = Record<string, Todo[]>;

interface TodoListProps {
  selectedDate: string;
}

export function TodoList({ selectedDate }: TodoListProps) {
  const [allTodos, setAllTodos] = useLocalStorage<TodosByDate>('todos-by-date', {});
  const [newTodo, setNewTodo] = useState('');
  
  const todosForDate = allTodos[selectedDate] || [];

  const updateTodosForDate = (newTodos: Todo[]) => {
    setAllTodos({ ...allTodos, [selectedDate]: newTodos });
  };

  const addTodo = (e: React.FormEvent) => {
    e.preventDefault();
    if (newTodo.trim() === '') return;
    const newTodos = [...todosForDate, { id: Date.now(), text: newTodo, completed: false }];
    updateTodosForDate(newTodos);
    setNewTodo('');
  };

  const toggleTodo = (id: number) => {
    const newTodos = todosForDate.map((todo) =>
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    );
    updateTodosForDate(newTodos);
  };

  const deleteTodo = (id: number) => {
    const newTodos = todosForDate.filter((todo) => todo.id !== id);
    updateTodosForDate(newTodos);
  };

  return (
    <div className="h-full flex flex-col select-text">
        <h4 className="text-sm font-medium flex items-center gap-2 mb-2">
           <ListTodo className="h-4 w-4 text-muted-foreground" />
           To-Do List
        </h4>
        <div className="flex-grow overflow-hidden">
          <div className="space-y-2">
            {todosForDate.length > 0 ? (
                todosForDate.map((todo) => (
              <div key={todo.id} className="flex items-center space-x-2 group">
                <Checkbox
                  id={`todo-${selectedDate}-${todo.id}`}
                  checked={todo.completed}
                  onCheckedChange={() => toggleTodo(todo.id)}
                />
                <label
                  htmlFor={`todo-${selectedDate}-${todo.id}`}
                  className={`flex-grow text-sm ${
                    todo.completed ? 'line-through text-muted-foreground' : ''
                  }`}
                >
                  {todo.text}
                </label>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 opacity-0 group-hover:opacity-100"
                  onClick={() => deleteTodo(todo.id)}
                >
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            ))
            ) : (
                <p className="text-sm text-muted-foreground text-center py-4">No tasks for this day.</p>
            )}
          </div>
        </div>
        <form onSubmit={addTodo} className="flex w-full items-center space-x-2 mt-4">
          <Input
            type="text"
            placeholder="Add a new task..."
            value={newTodo}
            onChange={(e) => setNewTodo(e.target.value)}
          />
          <Button type="submit" size="icon">
            <Plus className="h-4 w-4" />
          </Button>
        </form>
    </div>
  );
}
