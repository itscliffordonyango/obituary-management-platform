import request from 'supertest';
import app from '../app.js';
import sequelize from '../config/database.js';
import Obituary from '../models/obituary.js';

describe('Obituary Platform Route Integration Tests', () => {
  beforeAll(async () => {
    process.env.NODE_ENV = 'test';
    await sequelize.sync({ force: true });

    // Seed test record
    await Obituary.create({
      name: 'Test Deceased Person',
      date_of_birth: '1950-05-15',
      date_of_death: '2026-01-10',
      content: 'This is a test obituary record created specifically for integration testing.',
      author: 'Test Author',
      slug: 'test-deceased-person'
    });
  });

  afterAll(async () => {
    await sequelize.close();
  });

  describe('GET /', () => {
    test('should return 200 OK and render homepage', async () => {
      const response = await request(app).get('/');
      expect(response.statusCode).toBe(200);
      expect(response.text).toContain('In Loving Memory');
      expect(response.text).toContain('Obituary Management Platform');
    });
  });

  describe('GET /submit-obituary', () => {
    test('should return 200 OK and render submission form', async () => {
      const response = await request(app).get('/submit-obituary');
      expect(response.statusCode).toBe(200);
      expect(response.text).toContain('Submit an Obituary Notice');
      expect(response.text).toContain('Full Name of the Deceased');
    });
  });

  describe('POST /submit-obituary', () => {
    test('should reject invalid submission (empty fields) with status 422', async () => {
      const response = await request(app)
        .post('/submit-obituary')
        .send({
          name: '',
          date_of_birth: '',
          date_of_death: '',
          author: '',
          content: ''
        });

      expect(response.statusCode).toBe(422);
      expect(response.text).toContain('Full name is required');
    });

    test('should reject submission if date of death is before date of birth', async () => {
      const response = await request(app)
        .post('/submit-obituary')
        .send({
          name: 'Invalid Date Person',
          date_of_birth: '2026-01-01',
          date_of_death: '1990-01-01',
          author: 'Tester',
          content: 'A detailed story of someone whose death date is prior to birth date.'
        });

      expect(response.statusCode).toBe(422);
      expect(response.text).toContain('Date of death cannot be earlier than date of birth');
    });

    test('should accept valid submission, save to database, and redirect to detail page', async () => {
      const response = await request(app)
        .post('/submit-obituary')
        .send({
          name: 'Arthur Pendelton',
          date_of_birth: '1940-06-20',
          date_of_death: '2026-02-14',
          author: 'Margaret Pendelton',
          content: 'Arthur was a loving husband, father, and community leader who served faithfully.'
        });

      expect(response.statusCode).toBe(302);
      expect(response.header.location).toContain('/obituary/arthur-pendelton');

      const savedRecord = await Obituary.findOne({ where: { slug: 'arthur-pendelton' } });
      expect(savedRecord).not.toBeNull();
      expect(savedRecord.name).toBe('Arthur Pendelton');
    });
  });

  describe('GET /obituaries', () => {
    test('should return 200 OK and list obituaries', async () => {
      const response = await request(app).get('/obituaries');
      expect(response.statusCode).toBe(200);
      expect(response.text).toContain('Browse Obituaries');
      expect(response.text).toContain('Test Deceased Person');
    });

    test('should filter obituaries by search term', async () => {
      const response = await request(app).get('/obituaries?search=Arthur');
      expect(response.statusCode).toBe(200);
      expect(response.text).toContain('Arthur Pendelton');
    });
  });

  describe('GET /obituary/:slug', () => {
    test('should return 200 OK and render obituary detail page for valid slug', async () => {
      const response = await request(app).get('/obituary/test-deceased-person');
      expect(response.statusCode).toBe(200);
      expect(response.text).toContain('Test Deceased Person');
      expect(response.text).toContain('Test Author');
      expect(response.text).toContain('application/ld+json');
    });

    test('should return 404 for non-existent obituary slug', async () => {
      const response = await request(app).get('/obituary/non-existent-slug-xyz');
      expect(response.statusCode).toBe(404);
      expect(response.text).toContain('404');
    });
  });

  describe('GET /sitemap.xml', () => {
    test('should return XML content-type and list sitemap links', async () => {
      const response = await request(app).get('/sitemap.xml');
      expect(response.statusCode).toBe(200);
      expect(response.header['content-type']).toContain('application/xml');
      expect(response.text).toContain('<urlset');
      expect(response.text).toContain('/obituary/test-deceased-person');
    });
  });

  describe('GET /robots.txt', () => {
    test('should return text/plain with Sitemap link', async () => {
      const response = await request(app).get('/robots.txt');
      expect(response.statusCode).toBe(200);
      expect(response.header['content-type']).toContain('text/plain');
      expect(response.text).toContain('User-agent: *');
      expect(response.text).toContain('Sitemap:');
    });
  });

  describe('GET /non-existent-page', () => {
    test('should return 404 error page for unknown route', async () => {
      const response = await request(app).get('/some-random-unknown-page');
      expect(response.statusCode).toBe(404);
      expect(response.text).toContain('404');
    });
  });
});
