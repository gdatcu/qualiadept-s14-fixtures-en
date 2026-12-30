import { test as base } from './avansate';
import type { Priority } from '../pages/TaskTrackerPage';
import type { AdvancedOptions } from './avansate';
import smoke from '../data/tasks.json';
import regression from '../data/regresie.json';

export { expect } from './avansate';

export interface TaskData {
  name: string;
  priority: Priority;
  label: string;
}

export type DataSet = 'smoke' | 'regression';

export type DataOptions = {
  dataSet: DataSet;
};

export type S14Options = AdvancedOptions & DataOptions;

const SETS: Record<DataSet, TaskData[]> = {
  smoke: smoke as TaskData[],
  regression: regression as TaskData[],
};

export const test = base.extend<DataOptions & { data: TaskData[] }>({
  dataSet: ['smoke', { option: true }],
  data: async ({ dataSet }, use) => {
    await use(SETS[dataSet]);
  },
});
