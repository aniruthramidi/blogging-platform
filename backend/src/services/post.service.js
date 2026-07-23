const Post = require('../models/post.model');
const Comment = require('../models/comment.model');
const ApiError = require('../utils/ApiError');
const { getPaginationMeta } = require('../utils/pagination');

class PostService {
  static async createPost(postData, authorId) {
    const post = await Post.create({
      ...postData,
      author: authorId
    });
    return post.populate('author', 'username email');
  }

  static async listPosts({ page = 1, limit = 10, search, tag }) {
    const filter = {};

    // Text search or regex fallback
    if (search && search.trim()) {
      const searchRegex = new RegExp(search.trim(), 'i');
      filter.$or = [
        { title: searchRegex },
        { content: searchRegex },
        { tags: searchRegex }
      ];
    }

    if (tag && tag.trim()) {
      filter.tags = tag.trim().toLowerCase();
    }

    const skip = (page - 1) * limit;

    // Use lean() for read performance optimization
    const [posts, totalItems] = await Promise.all([
      Post.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('author', 'username email')
        .lean(),
      Post.countDocuments(filter)
    ]);

    const pagination = getPaginationMeta(totalItems, page, limit);

    return { posts, pagination };
  }

  static async getPostById(id) {
    const post = await Post.findById(id)
      .populate('author', 'username email')
      .lean();

    if (!post) {
      throw ApiError.notFound('Blog post not found');
    }

    return post;
  }

  static async updatePost(id, updateData, userId) {
    const post = await Post.findById(id);

    if (!post) {
      throw ApiError.notFound('Blog post not found');
    }

    // Verify ownership
    if (post.author.toString() !== userId.toString()) {
      throw ApiError.forbidden('You are not authorized to edit this post');
    }

    if (updateData.title !== undefined) post.title = updateData.title;
    if (updateData.content !== undefined) post.content = updateData.content;
    if (updateData.tags !== undefined) post.tags = updateData.tags;

    await post.save();
    return post.populate('author', 'username email');
  }

  static async deletePost(id, userId) {
    const post = await Post.findById(id);

    if (!post) {
      throw ApiError.notFound('Blog post not found');
    }

    if (post.author.toString() !== userId.toString()) {
      throw ApiError.forbidden('You are not authorized to delete this post');
    }

    // Delete associated comments
    await Comment.deleteMany({ post: id });
    await post.deleteOne();

    return { message: 'Post and associated comments deleted successfully' };
  }
}

module.exports = PostService;
