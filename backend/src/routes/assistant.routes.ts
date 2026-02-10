import { Router } from 'express';
import { process } from '../controllers/assistant.controller.js';

const router = Router();

router.post('/assistant/process', process);

export default router;
