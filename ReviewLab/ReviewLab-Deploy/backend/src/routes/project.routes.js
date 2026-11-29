const express = require('express');
const { body, param } = require('express-validator');
const projectController = require('../controllers/project.controller');
const authMiddleware = require('../middlewares/auth.middleware');

const router = express.Router();

const validateCreateProject = [
  body('title').trim().notEmpty().withMessage('Title is required')
    .isLength({ max: 255 }).withMessage('Title must be at most 255 characters'),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('category').optional().trim()
    .isLength({ max: 100 }).withMessage('Category must be at most 100 characters'),
  body('image_url').optional({ checkFalsy: true }).trim()
    .isLength({ max: 500 }).withMessage('Image URL must be at most 500 characters')
    .isURL({ protocols: ['http', 'https'], require_protocol: true, require_tld: false })
    .withMessage('Image URL must use HTTP or HTTPS')
];

router.post('/', authMiddleware, validateCreateProject, projectController.createProject);
router.get('/', projectController.listProjects);
router.get('/:id',
  param('id').matches(/^[1-9]\d*$/).bail()
    .isInt({ min: 1, max: 2147483647 }).withMessage('Project id must be a positive integer'),
  projectController.getProjectDetail
);

module.exports = router;
