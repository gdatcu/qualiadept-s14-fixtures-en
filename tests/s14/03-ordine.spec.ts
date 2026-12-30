import { test as base } from '../fixtures/avansate';

type OrderFixtures = {
  autoTest: void;
  forHook: string;
  forTest: string;
};

type OrderWorkerFixtures = {
  autoWorker: void;
};

const test = base.extend<OrderFixtures, OrderWorkerFixtures>({
  autoWorker: [
    async ({}, use) => {
      console.log('worker auto: setup');
      await use();
      console.log('worker auto: teardown');
    },
    { scope: 'worker', auto: true },
  ],

  autoTest: [
    async ({}, use) => {
      console.log('  test auto: setup');
      await use();
      console.log('  test auto: teardown');
    },
    { auto: true },
  ],

  forHook: async ({}, use) => {
    console.log('  asked for by beforeEach: setup');
    await use('hook');
    console.log('  asked for by beforeEach: teardown');
  },

  forTest: async ({}, use) => {
    console.log('  asked for by the test: setup');
    await use('test');
    console.log('  asked for by the test: teardown');
  },
});

test.beforeAll(async () => {
  console.log('beforeAll');
});

test.beforeEach(async ({ forHook }) => {
  console.log(`  beforeEach (receives ${forHook})`);
});

test.afterEach(async () => {
  console.log('  afterEach');
});

test.afterAll(async () => {
  console.log('afterAll');
});

test('order for a test that asks for a fixture', async ({
  forTest,
}) => {
  console.log(`  TEST (receives ${forTest})`);
});

test('order for a test without fixtures', async () => {
  console.log('  TEST (asks for nothing)');
});

test('order when the test also asks for the hook fixture', async ({
  forHook,
  forTest,
}) => {
  console.log(`  TEST (receives ${forHook} and ${forTest})`);
});
