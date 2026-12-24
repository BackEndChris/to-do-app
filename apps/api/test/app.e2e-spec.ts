import 'reflect-metadata';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { createApp } from '../src/create-app';

const url = process.env.TEST_DATABASE_URL ?? 'postgres://todo:todo_dev@127.0.0.1:5433/todo_test';

describe('API', () => {
  let app: INestApplication;
  const api = () => request(app.getHttpServer());

  beforeAll(async () => {
    // The tests empty every table, so never let them near a real database.
    if (!new URL(url).pathname.endsWith('_test')) throw new Error('TEST_DATABASE_URL must end in _test');
    process.env.DATABASE_URL = url;
    app = await createApp();
    await app.init();
    await app.get(DataSource).query('TRUNCATE tasks, reminders, notes RESTART IDENTITY');
  }, 30_000);

  afterAll(() => app?.close());

  it('plans tomorrow tonight and shows it in the popup the next day', async () => {
    await api().post('/api/tasks').send({ title: '  Sample task ', dueDate: '2030-01-02' }).expect(201);
    const evening = await api().get('/api/tasks?today=2030-01-01').expect(200);
    expect(evening.body.tomorrow).toMatchObject([{ title: 'Sample task' }]);
    const morning = await api().get('/api/popup?today=2030-01-02').expect(200);
    expect(morning.body.tasks).toHaveLength(1);
  });

  it('checks a task off and hides it the day after', async () => {
    await api().patch('/api/tasks/1?today=2030-01-02').send({ done: true }).expect(200);
    expect((await api().get('/api/tasks?today=2030-01-02')).body.today).toMatchObject([{ done: true }]);
    expect((await api().get('/api/tasks?today=2030-01-03')).body.today).toEqual([]);
  });

  it('stores reminders, notes and settings', async () => {
    await api().post('/api/reminders').send({ title: 'Sample birthday', date: '2000-01-02', repeat: 'yearly' }).expect(201);
    expect((await api().get('/api/popup?today=2030-01-02')).body.reminders).toHaveLength(1);
    const note = await api().post('/api/notes').send({ title: 'Sample', body: 'Text' }).expect(201);
    await api().delete(`/api/notes/${note.body.id}`).expect(204);
    const settings = await api().patch('/api/settings').send({ intervalHours: 4 }).expect(200);
    expect(settings.body.intervalHours).toBe(4);
  });

  it('rejects bad input', async () => {
    await api().post('/api/tasks').send({ title: ' ', dueDate: '2030-01-02' }).expect(400);
    await api().post('/api/tasks').send({ title: 'x', dueDate: '2030-02-30' }).expect(400);
    await api().patch('/api/tasks/1').send({ title: null }).expect(400);
  });

  it('refuses other hosts and origins', async () => {
    await api().get('/api/tasks').set('Host', 'evil.example').expect(403);
    await api().get('/api/tasks').set('Origin', 'https://evil.example').expect(403);
  });
});
