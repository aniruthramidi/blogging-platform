const express = require('express');
const router = express.Router();
const postController = require('../controllers/post.controller');
const commentRoutes = require('./comment.routes');
const validate = require('../middleware/validate.middleware');
const { authenticate } = require('../middleware/auth.middleware');
const {
  createPostSchema,
  updatePostSchema,
  getPostByIdSchema,
  listPostsQuerySchema
} = require('../validators/post.validator');

// Nested routes for comments on a post
router.use('/:postId/comments', commentRoutes);

router.get('/', validate(listPostsQuerySchema), postController.listPosts);
router.post('/', authenticate, validate(createPostSchema), postController.createPost);
router.get('/:id', validate(getPostByIdSchema), postController.getPostById);
router.put('/:id', authenticate, validate(updatePostSchema), postController.updatePost);
router.delete('/:id', authenticate, validate(getPostByIdSchema), postController.deletePost);

module.exports = router;
