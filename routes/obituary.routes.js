import express from 'express';
import {
  getSubmitForm,
  postSubmitObituary,
  getObituaries,
  getObituaryBySlug
} from '../controllers/obituary.controller.js';
import { obituaryValidationRules } from '../utils/validation.js';
import { upload } from '../middleware/upload.middleware.js';

const router = express.Router();

router.get('/submit-obituary', getSubmitForm);
router.post('/submit-obituary', (req, res, next) => {
  upload.single('image')(req, res, (err) => {
    if (err) {
      req.fileValidationError = err.message;
    }
    next();
  });
}, obituaryValidationRules, postSubmitObituary);

router.get('/obituaries', getObituaries);
router.get('/obituary/:slug', getObituaryBySlug);

export default router;
