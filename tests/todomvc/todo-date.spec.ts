import { test, expect } from '../fixtures/todomvc';
import todos from '../data/todos.json';

test.describe('TodoMVC – one test for each text', () => {
  for (const text of todos) {
    test(`adds “${text}” to an empty list`, async ({ todoPage }) => {
      await todoPage.addTodo(text);

      await expect(todoPage.todoItem(text)).toBeVisible();
      await expect(todoPage.items).toHaveCount(1);
    });
  }
});

test.describe('TodoMVC – the whole list from todos.json', () => {
  test('all texts from the data appear in the list and counter', async ({
    todoPage,
  }) => {
    await todoPage.addTodos(...todos);

    await expect(todoPage.items).toHaveCount(todos.length);
    await expect(todoPage.counter).toContainText(String(todos.length));
  });

  test('the Active filter hides the first checked text', async ({
    todoPage,
  }) => {
    await todoPage.addTodos(...todos);
    await todoPage.toggleTodo(todos[0]);
    await todoPage.filterBy('Active');

    await expect(todoPage.items).toHaveCount(todos.length - 1);
    await expect(todoPage.todoItem(todos[0])).toHaveCount(0);
  });

  test('Clear completed empties the list after Mark all', async ({
    todoPage,
  }) => {
    await todoPage.addTodos(...todos);
    await todoPage.completeAll();
    await todoPage.clearCompleted();

    await expect(todoPage.items).toHaveCount(0);
  });
});
