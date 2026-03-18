// server/routes/reports.js
const express = require('express');
const router = express.Router();
const reportsController = require('../controllers/reportsController');

/**
 * Middleware to check admin secret (robust)
 * Accepts any of the following environment variable names:
 *  - ADMIN_SECRET
 *  - ADMIN_SECRET_KEY
 *  - ADMIN_KEY
 *
 * Frontend must send header: x-admin-secret: <secret>
 */
const checkAdminSecret = (req, res, next) => {
  const headerSecret = req.headers['x-admin-secret'];

  // Support multiple env variable names for backward compatibility
  const envSecret =
    process.env.ADMIN_SECRET ||
    process.env.ADMIN_SECRET_KEY ||
    process.env.ADMIN_KEY ||
    '';

  // Helpful log if environment not configured (server-side only)
  if (!envSecret) {
    console.warn(
      '[WARN] No admin secret set in environment. Please set ADMIN_SECRET or ADMIN_SECRET_KEY.'
    );
  }

  if (!headerSecret || headerSecret !== envSecret) {
    return res
      .status(403)
      .json({ message: 'Unauthorized: Invalid admin key.' });
  }

  next();
};

// --- USER & ADMIN ROUTES (Public/Private Access) ---

// Public: Submit a new report
router.post('/', reportsController.submitReport);

// Public: Get report by alias (for tracking)
router.get('/alias/:alias', reportsController.getReportById);

// Public: Post a message (anonymous user -> admin chat)
router.post('/message/user/:alias', reportsController.postMessage);

// --- ADMIN ONLY ROUTES ---

// GET /api/reports: Fetch all reports (Admin only)
router.get('/', checkAdminSecret, reportsController.getReports);

// PATCH /api/reports/:id/status: Update report status (Admin only)
router.patch('/:id/status', checkAdminSecret, reportsController.updateReportStatus);

// PATCH /api/reports/:id/assign: Assign case/simulate SMS (Admin only - NEW)
router.patch('/:id/assign', checkAdminSecret, reportsController.assignCase);

// POST /api/reports/message/admin/:id: Send message to user (Admin only)
router.post(
  '/message/admin/:id',
  checkAdminSecret,
  reportsController.postMessage
);

module.exports = router;
