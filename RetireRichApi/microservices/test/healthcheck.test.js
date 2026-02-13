const request = require('supertest');
const app = require('../app');

describe('Health Check Endpoint', () => {
  it('should return 200 OK for /api/healthcheck', async () => {
    const response = await request(app)
      .get('/api/healthcheck')
      .expect(200);
    
    expect(response.body).toHaveProperty('status', 'OK');
    expect(response.body).toHaveProperty('message', 'Service is healthy');
    expect(response.body).toHaveProperty('timestamp');
    expect(response.body).toHaveProperty('uptime');
  });
});

describe('404 Handler', () => {
  it('should return 404 for unknown routes', async () => {
    const response = await request(app)
      .get('/unknown/route')
      .expect(404);
    
    expect(response.body).toHaveProperty('status', 'error');
    expect(response.body).toHaveProperty('message', 'Route not found');
  });
});
