import { body } from 'express-validator';

export const obituaryValidationRules = [
  body('name')
    .trim()
    .notEmpty().withMessage('Full name is required.')
    .isLength({ min: 2, max: 100 }).withMessage('Name must be between 2 and 100 characters.'),

  body('date_of_birth')
    .trim()
    .notEmpty().withMessage('Date of birth is required.')
    .isISO8601().withMessage('Please provide a valid date of birth (YYYY-MM-DD).'),

  body('date_of_death')
    .trim()
    .notEmpty().withMessage('Date of death is required.')
    .isISO8601().withMessage('Please provide a valid date of death (YYYY-MM-DD).')
    .custom((value, { req }) => {
      const dob = new Date(req.body.date_of_birth);
      const dod = new Date(value);
      if (dob > dod) {
        throw new Error('Date of death cannot be earlier than date of birth.');
      }
      return true;
    }),

  body('author')
    .trim()
    .notEmpty().withMessage('Author / Submitter name is required.')
    .isLength({ min: 2, max: 100 }).withMessage('Author name must be between 2 and 100 characters.'),

  body('content')
    .trim()
    .notEmpty().withMessage('Obituary content is required.')
    .isLength({ min: 10 }).withMessage('Obituary content must be at least 10 characters long.')
];
