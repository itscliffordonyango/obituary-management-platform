import slugify from 'slugify';
import Obituary from '../models/obituary.js';
import { Op } from 'sequelize';

/**
 * Generates a URL-friendly unique slug for an obituary name.
 * e.g., "John Kamau" -> "john-kamau"
 * If "john-kamau" exists, returns "john-kamau-2", "john-kamau-3", etc.
 */
export async function generateUniqueSlug(name) {
  if (!name || typeof name !== 'string') {
    throw new Error('Name must be a non-empty string to generate a slug');
  }

  const baseSlug = slugify(name, {
    lower: true,
    strict: true,
    trim: true
  }) || 'obituary';

  let uniqueSlug = baseSlug;
  let counter = 1;

  while (true) {
    const existing = await Obituary.findOne({
      where: { slug: uniqueSlug }
    });

    if (!existing) {
      return uniqueSlug;
    }

    counter++;
    uniqueSlug = `${baseSlug}-${counter}`;
  }
}
