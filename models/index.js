import sequelize from '../config/database.js';
import Obituary from './obituary.js';

const db = {
  sequelize,
  Obituary
};

export async function initDb() {
  try {
    await sequelize.authenticate();
    console.log('Database connection established successfully.');
    await sequelize.sync({ alter: true });

    // Check if initial seed is needed
    const count = await Obituary.count();
    if (count === 0 && process.env.NODE_ENV !== 'test' && !process.env.JEST_WORKER_ID) {
      console.log('Seeding initial sample obituaries...');
      await Obituary.bulkCreate([
        {
          name: 'John Kamau Njoroge',
          date_of_birth: '1945-03-12',
          date_of_death: '2026-01-15',
          content: 'It is with deep sorrow that we announce the passing of John Kamau Njoroge, a cherished father, grandfather, and dedicated community educator. John served as a beloved high school principal for over three decades, touching thousands of young minds with his wisdom, patience, and kindness. He is survived by his wife Margaret, three children, and six grandchildren. His legacy of generosity and passion for education will remain forever in our hearts.',
          author: 'Grace Kamau (Daughter)',
          submission_date: new Date('2026-01-16T10:00:00Z'),
          slug: 'john-kamau-njoroge'
        },
        {
          name: 'Dr. Elizabeth Wambui Harrison',
          date_of_birth: '1958-08-24',
          date_of_death: '2026-02-02',
          content: 'We celebrate the extraordinary life of Dr. Elizabeth Wambui Harrison, a pioneering physician and humanitarian who dedicated her career to rural healthcare and maternal health initiatives. Elizabeth received numerous awards for her selfless service and compassionate care. She was a beacon of hope and strength to her family, colleagues, and patients alike. A memorial celebration will be held at St. Andrew Church.',
          author: 'David Harrison',
          submission_date: new Date('2026-02-03T14:30:00Z'),
          slug: 'dr-elizabeth-wambui-harrison'
        },
        {
          name: 'Samuel Kiprop Cheruiyot',
          date_of_birth: '1962-11-05',
          date_of_death: '2026-03-10',
          content: 'Samuel Kiprop Cheruiyot passed away peacefully surrounded by his family. An accomplished agriculturalist, avid marathon supporter, and pillar of his local town, Samuel brought joy and vitality to everyone he met. His humor, integrity, and warmth will be deeply missed by all who had the privilege of knowing him.',
          author: 'Mary Cheruiyot',
          submission_date: new Date('2026-03-11T09:15:00Z'),
          slug: 'samuel-kiprop-cheruiyot'
        },
        {
          name: 'Amina Hassan Mohamed',
          date_of_birth: '1970-04-18',
          date_of_death: '2026-04-20',
          content: 'In loving memory of Amina Hassan Mohamed, an inspiring artist, environmental advocate, and devoted mother. Amina used her creative talents to raise awareness for wildlife conservation and community art programs. Her gentle spirit, radiant smile, and artistic contributions leave an indelible mark on our community.',
          author: 'Tariq Hassan',
          submission_date: new Date('2026-04-21T11:45:00Z'),
          slug: 'amina-hassan-mohamed'
        },
        {
          name: 'Peter Ochieng Otieno',
          date_of_birth: '1952-09-30',
          date_of_death: '2026-05-14',
          content: 'Remembering Peter Ochieng Otieno, an esteemed civil engineer and mentor who helped shape critical infrastructure projects across the region. Peter was known for his unwavering work ethic, humble leadership, and love for traditional acoustic music. May his soul rest in eternal peace.',
          author: 'Brian Ochieng',
          submission_date: new Date('2026-05-15T16:00:00Z'),
          slug: 'peter-ochieng-otieno'
        }
      ]);
      console.log('Sample obituaries seeded successfully.');
    }
  } catch (error) {
    console.error('Database connection error:', error);
  }
}

export default db;
