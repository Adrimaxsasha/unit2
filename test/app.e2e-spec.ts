import * as dotenv from 'dotenv';
dotenv.config({ path: '.env.test' });

import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { getModelToken } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { TestAppModule } from './test-app.module';
import { closeInMongodConnection } from './utils/test-db';

describe('Auth and Challenges API (e2e)', () => {
  let app: INestApplication;
  let userModel: Model<any>;
  let challengeModel: Model<any>;
  let submissionModel: Model<any>;
  let token: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [TestAppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    userModel = moduleFixture.get<Model<any>>(getModelToken('User'));
    challengeModel = moduleFixture.get<Model<any>>(getModelToken('Challenge'));
    submissionModel = moduleFixture.get<Model<any>>(getModelToken('Submission'));

    await Promise.all([
      userModel.deleteMany({}),
      challengeModel.deleteMany({}),
      submissionModel.deleteMany({}),
    ]);

    const manager = await userModel.create({
      name: 'Manager One',
      email: 'manager@test.com',
      password: '123456',
      role: 'manager',
    });

    const coder = await userModel.create({
      name: 'Coder One',
      email: 'coder@test.com',
      password: '123456',
      role: 'coder',
    });

    const challenge1 = await challengeModel.create({
      title: 'Challenge 1',
      description: 'First challenge',
      createdBy: manager._id,
    });

    const challenge2 = await challengeModel.create({
      title: 'Challenge 2',
      description: 'Second challenge',
      createdBy: manager._id,
    });

    await submissionModel.create({
      coder: coder._id,
      challenge: challenge1._id,
      status: 'passed',
    });

    await submissionModel.create({
      coder: coder._id,
      challenge: challenge2._id,
      status: 'failed',
    });
  });

  it('should return 401 when user is not logged in', async () => {
    await request(app.getHttpServer())
      .get('/challenges/my')
      .expect(401);
  });

  it('should return 401 when user passes an invalid token', async () => {
    await request(app.getHttpServer())
      .get('/challenges/my')
      .set('Authorization', 'Bearer invalid-token')
      .expect(401);
  });

  it('should return a valid token for correct login credentials', async () => {
    const res = await request(app.getHttpServer())
      .post('/auth/login')
      .send({
        email: 'coder@test.com',
        password: '123456',
      })
      .expect(200);

    expect(res.body.token).toBeDefined();
    token = res.body.token;
  });

  it('should return all challenges for the coder after login', async () => {
    const res = await request(app.getHttpServer())
      .get('/challenges/my')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body).toHaveLength(2);

    const statuses = res.body.map((item: any) => item.status);
    expect(statuses).toContain('Completed');
    expect(statuses).toContain('Attempted');
  });

  afterAll(async () => {
    await Promise.all([
      userModel.deleteMany({}),
      challengeModel.deleteMany({}),
      submissionModel.deleteMany({}),
    ]);

    await app.close();
    await closeInMongodConnection();
  });
});
