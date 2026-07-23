const asyncHandler = require('../utils/asyncHandler');
const CommentService = require('../services/comment.service');

const addComment = asyncHandler(async (req, res) => {
  const comment = await CommentService.addComment(req.params.postId, req.user._id, req.body.content);
  res.status(201).json({
    success: true,
    data: { comment }
  });
});

const getComments = asyncHandler(async (req, res) => {
  const comments = await CommentService.getCommentsByPost(req.params.postId);
  res.status(200).json({
    success: true,
    data: { comments }
  });
});

const deleteComment = asyncHandler(async (req, res) => {
  const result = await CommentService.deleteComment(req.params.postId, req.params.commentId, req.user._id);
  res.status(200).json({
    success: true,
    data: result
  });
});

module.exports = {
  addComment,
  getComments,
  deleteComment
};
