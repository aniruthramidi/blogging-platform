const { z } = require('zod');

const createCommentSchema = z.object({
  params: z.object({
    postId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid Post ID format')
  }),
  body: z.object({
    content: z.string().min(1, 'Comment text cannot be empty').max(1000, 'Comment max length is 1000 characters')
  })
});

const deleteCommentSchema = z.object({
  params: z.object({
    postId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid Post ID format'),
    commentId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid Comment ID format')
  })
});

module.exports = {
  createCommentSchema,
  deleteCommentSchema
};
