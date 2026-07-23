const express = require('express');
const router = express.Router({ mergeParams: true });
const commentController = require('../controllers/comment.controller');
const validate = require('../middleware/validate.middleware');
const { authenticate } = require('../middleware/auth.middleware');
const { createCommentSchema, deleteCommentSchema } = require('../validators/comment.validator');

router.get('/', commentController.getComments);
router.post('/', authenticate, validate(createCommentSchema), commentController.addComment);
router.delete('/:commentId', authenticate, validate(deleteCommentSchema), commentController.deleteComment);

module.exports = router;
