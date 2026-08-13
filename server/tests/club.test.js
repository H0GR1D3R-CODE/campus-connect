const request = require('supertest');
const app = require('../server');
const User = require('../models/User');

const registerAndLogin = async (overrides = {}) => {
  const user = {
    name: 'Test User',
    email: `user${Date.now()}${Math.random()}@test.com`,
    password: 'password123',
    ...overrides,
  };

  const res = await request(app).post('/api/auth/register').send(user);
  const token = res.body.token;

  if (overrides.role) {
    await User.findByIdAndUpdate(res.body.user.id, { role: overrides.role });
  }

  return { token, id: res.body.user.id };
};

const sampleClub = {
  name: 'Robotics Club',
  category: 'Technical',
  description: 'Building robots and having fun doing it.',
};

describe('Club routes', () => {
  it('lists clubs without authentication', async () => {
    const res = await request(app).get('/api/clubs');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.clubs)).toBe(true);
  });

  it('rejects club creation from an unauthenticated request', async () => {
    const res = await request(app).post('/api/clubs').send(sampleClub);
    expect(res.status).toBe(401);
  });

  it('rejects club creation from a student', async () => {
    const { token } = await registerAndLogin();
    const res = await request(app)
      .post('/api/clubs')
      .set('Authorization', `Bearer ${token}`)
      .send(sampleClub);

    expect(res.status).toBe(403);
  });

  it('allows a site_admin to create a club', async () => {
    const { token } = await registerAndLogin({ role: 'site_admin' });
    const res = await request(app)
      .post('/api/clubs')
      .set('Authorization', `Bearer ${token}`)
      .send(sampleClub);

    expect(res.status).toBe(201);
    expect(res.body.club.name).toBe(sampleClub.name);
  });

  it('validates required fields when creating a club', async () => {
    const { token } = await registerAndLogin({ role: 'site_admin' });
    const res = await request(app)
      .post('/api/clubs')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: '' });

    expect(res.status).toBe(400);
  });

  it('fetches a single club by id', async () => {
    const { token } = await registerAndLogin({ role: 'site_admin' });
    const createRes = await request(app)
      .post('/api/clubs')
      .set('Authorization', `Bearer ${token}`)
      .send(sampleClub);

    const res = await request(app).get(`/api/clubs/${createRes.body.club._id}`);
    expect(res.status).toBe(200);
    expect(res.body.club.name).toBe(sampleClub.name);
  });

  it('allows a site_admin to update and delete a club', async () => {
    const { token } = await registerAndLogin({ role: 'site_admin' });
    const createRes = await request(app)
      .post('/api/clubs')
      .set('Authorization', `Bearer ${token}`)
      .send(sampleClub);
    const clubId = createRes.body.club._id;

    const updateRes = await request(app)
      .put(`/api/clubs/${clubId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Robotics & AI Club' });
    expect(updateRes.status).toBe(200);
    expect(updateRes.body.club.name).toBe('Robotics & AI Club');

    const deleteRes = await request(app)
      .delete(`/api/clubs/${clubId}`)
      .set('Authorization', `Bearer ${token}`);
    expect(deleteRes.status).toBe(200);

    const getRes = await request(app).get(`/api/clubs/${clubId}`);
    expect(getRes.status).toBe(404);
  });
});
