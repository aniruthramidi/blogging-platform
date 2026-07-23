const { z } = require('zod');

const createPostSchema = z.object({
  body: z.object({
    title: z.string().min(3, 'Title must be at least 3 characters').max(150, 'Title max length is 150'),
    content: z.string().min(10, 'Content must be at least 10 characters'),
    tags: z.array(z.string()).optional().default([])
  })
});

const updatePostSchema = z.object({
  params: z.object({
    id: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid Post ID format')
  }),
  body: z.object({
    title: z.string().min(3, 'Title must be at least 3 characters').max(150, 'Title max length is 150').optional(),
    content: z.string().min(10, 'Content must be at least 10 characters').optional(),
    tags: z.array(z.string()).optional()
  })
});

const getPostByIdSchema = z.object({
  params: z.object({
    id: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid Post ID format')
  })
});

const listPostsQuerySchema = z.object({
  query: z.object({
    page: z.string().optional().transform(val => (val ? parseInt(val, 10) : 1)),
    limit: z.string().optional().transform(val => (val ? parseInt(val, 10) : 10)),
    search: z.string().optional(),
    tag: z.string().optional()
  })
});

module.exports = {
  createPostSchema,
  updatePostSchema,
  getPostByIdSchema,
  listPostsQuerySchema
};
