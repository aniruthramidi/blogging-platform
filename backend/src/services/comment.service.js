const Comment = require('../models/comment.model');
const Post = require('../models/post.model');
const ApiError = require('../utils/ApiError');

class CommentService {
  static async addComment(postId, userId, content) {
    const postExists = await Post.exists({ _id: postId });
    if (!postExists) {
      throw ApiError.notFound('Target post not found');
    }

    const comment = await Comment.create({
      post: postId,
      author: userId,
      content
    });

    return comment.populate('author', 'username email');
  }

  static async getCommentsByPost(postId) {
    const postExists = await Post.exists({ _id: postId });
    if (!postExists) {
      throw ApiError.notFound('Target post not found');
    }

    return Comment.find({ post: postId })
      .sort({ createdAt: -1 })
      .populate('author', 'username email')
      .lean();
  }

  static async deleteComment(postId, commentId, userId) {
    const comment = await Comment.findById(commentId);
    if (!comment || comment.post.toString() !== postId.toString()) {
      throw ApiError.notFound('Comment not found on this post');
    }

    // Allow comment deletion if user is comment author OR post author
    const post = await Post.findById(postId).select('author').lean();
    const isCommentAuthor = comment.author.toString() === userId.toString();
    const isPostAuthor = post && post.author.toString() === userId.toString();

    if (!isCommentAuthor && !isPostAuthor) {
      throw ApiError.forbidden('You are not authorized to delete this comment');
    }

    await comment.deleteOne();
    return { message: 'Comment deleted successfully' };
  }
}

module.exports = CommentService;
