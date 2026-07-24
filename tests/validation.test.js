import { generateUniqueSlug } from '../utils/slugGenerator.js';
import sequelize from '../config/database.js';
import Obituary from '../models/obituary.js';

describe('Validation & Utility Functions', () => {
  beforeAll(async () => {
    process.env.NODE_ENV = 'test';
    await sequelize.sync({ force: true });
  });

  afterAll(async () => {
    await sequelize.close();
  });

  test('generateUniqueSlug converts full name to lower-case slug', async () => {
    const slug = await generateUniqueSlug('John Kamau Njoroge');
    expect(slug).toBe('john-kamau-njoroge');
  });

  test('generateUniqueSlug handles duplicate names by adding numeric counter', async () => {
    await Obituary.create({
      name: 'Jane Doe',
      date_of_birth: '1960-01-01',
      date_of_death: '2025-01-01',
      content: 'In loving memory of Jane Doe who lived a wonderful life.',
      author: 'John Doe',
      slug: 'jane-doe'
    });

    const secondSlug = await generateUniqueSlug('Jane Doe');
    expect(secondSlug).toBe('jane-doe-2');
  });

  test('Obituary model throws error if mandatory fields are missing', async () => {
    await expect(Obituary.create({
      name: ''
    })).rejects.toThrow();
  });
});
