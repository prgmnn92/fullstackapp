import { Router, Request, Response } from 'express';
import multer from 'multer';
import { parseCSV } from '../services/csvService.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

// Configure multer for memory storage (no file persistence)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'text/csv' || file.originalname.endsWith('.csv')) {
      cb(null, true);
    } else {
      cb(new Error('Only CSV files are allowed'));
    }
  },
});

// All CSV routes require authentication
router.use(authMiddleware);

// POST /api/csv/upload - Upload and parse CSV file (in-memory only)
router.post('/upload', upload.single('file'), async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.file) {
      res.status(400).json({ error: 'No file uploaded' });
      return;
    }

    // Parse CSV from buffer
    const csvData = await parseCSV(req.file.buffer);

    res.status(200).json({
      filename: req.file.originalname,
      size: req.file.size,
      data: csvData,
    });
  } catch (error) {
    if (error instanceof Error) {
      res.status(400).json({ error: error.message });
      return;
    }
    res.status(500).json({ error: 'Failed to process CSV file' });
  }
});

export default router;
