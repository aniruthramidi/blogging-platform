const asyncHandler = require('../utils/asyncHandler');
const PostService = require('../services/post.service');

const createPost = asyncHandler(async (req, res) => {
  const post = await PostService.createPost(req.body, req.user._id);
  res.status(201).json({
    success: true,
    data: { post }
  });
});

const listPosts = asyncHandler(async (req, res) => {
  const { page, limit, search, tag } = req.query;
  const { posts, pagination } = await PostService.listPosts({ page, limit, search, tag });
  res.status(200).json({
    success: true,
    data: { posts },
    pagination
  });
});

const getPostById = asyncHandler(async (req, res) => {
  const post = await PostService.getPostById(req.params.id);
  res.status(200).json({
    success: true,
    data: { post }
  });
});

const updatePost = asyncHandler(async (req, res) => {
  const post = await PostService.updatePost(req.params.id, req.body, req.user._id);
  res.status(200).json({
    success: true,
    data: { post }
  });
});

const deletePost = asyncHandler(async (req, res) => {
  const result = await PostService.deletePost(req.params.id, req.user._id);
  res.status(200).json({
    success: true,
    data: result
  });
});

module.exports = {
  createPost,
  listPosts,
  getPostById,
  updatePost,
  deletePost
};
