const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('http');
const app = require('../src/app');
const { connectDB, closeDB } = require('../src/config/db');

let server;
let baseUrl;
let authToken = '';
let userId = '';
let createdPostId = '';
let createdCommentId = '';

function makeRequest(path, options = {}) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, baseUrl);
    const reqOptions = {
      method: options.method || 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {})
      }
    };

    const req = http.request(url, reqOptions, (res) => {
      let data = '';
      res.on('data', chunk => { data += chunk; });
      res.on('end', () => {
        try {
          const json = data ? JSON.parse(data) : {};
          resolve({ status: res.statusCode, body: json });
        } catch (e) {
          resolve({ status: res.statusCode, body: data });
        }
      });
    });

    req.on('error', reject);

    if (options.body) {
      req.write(JSON.stringify(options.body));
    }
    req.end();
  });
}

test.before(async () => {
  process.env.NODE_ENV = 'test';
  await connectDB();
  await new Promise((resolve) => {
    server = app.listen(0, () => {
      const port = server.address().port;
      baseUrl = `http://127.0.0.1:${port}`;
      resolve();
    });
  });
});

test.after(async () => {
  if (server) {
    await new Promise(resolve => server.close(resolve));
  }
  await closeDB();
});

test('1. Health Check Endpoint (/health)', async () => {
  const res = await makeRequest('/health');
  assert.equal(res.status, 200);
  assert.equal(res.body.status, 'UP');
  assert.equal(res.body.database.connected, true);
});

test('2. Request Validation Error on Invalid User Register (Zod Validation)', async () => {
  const res = await makeRequest('/api/auth/register', {
    method: 'POST',
    body: { username: 'a', email: 'not-an-email', password: '123' }
  });
  assert.equal(res.status, 400);
  assert.equal(res.body.success, false);
  assert.equal(res.body.error.message, 'Validation Error');
  assert.ok(Array.isArray(res.body.error.details));
});

test('3. Register User Successfully', async () => {
  const res = await makeRequest('/api/auth/register', {
    method: 'POST',
    body: {
      username: 'testauthor',
      email: 'author@example.com',
      password: 'password123'
    }
  });
  assert.equal(res.status, 201);
  assert.equal(res.body.success, true);
  assert.ok(res.body.data.token);
  authToken = res.body.data.token;
  userId = res.body.data.user._id;
});

test('4. Login User Successfully', async () => {
  const res = await makeRequest('/api/auth/login', {
    method: 'POST',
    body: {
      email: 'author@example.com',
      password: 'password123'
    }
  });
  assert.equal(res.status, 200);
  assert.equal(res.body.success, true);
  assert.ok(res.body.data.token);
});

test('5. Create Blog Post (Authenticated)', async () => {
  const res = await makeRequest('/api/posts', {
    method: 'POST',
    headers: { Authorization: `Bearer ${authToken}` },
    body: {
      title: 'Mastering Node.js Backend Best Practices',
      content: 'This guide covers Error Handling, Request Validation with Zod, Security, Logging, and Mongoose ODM safety.',
      tags: ['nodejs', 'express', 'backend']
    }
  });
  assert.equal(res.status, 201);
  assert.equal(res.body.success, true);
  assert.equal(res.body.data.post.title, 'Mastering Node.js Backend Best Practices');
  createdPostId = res.body.data.post._id;
});

test('6. List Posts with Search and Pagination', async () => {
  const res = await makeRequest('/api/posts?page=1&limit=5&search=Mastering');
  assert.equal(res.status, 200);
  assert.equal(res.body.success, true);
  assert.equal(res.body.data.posts.length, 1);
  assert.equal(res.body.pagination.currentPage, 1);
  assert.equal(res.body.pagination.totalItems, 1);
});

test('7. Add Comment to Blog Post', async () => {
  const res = await makeRequest(`/api/posts/${createdPostId}/comments`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${authToken}` },
    body: { content: 'Excellent article! Very informative.' }
  });
  assert.equal(res.status, 201);
  assert.equal(res.body.success, true);
  assert.equal(res.body.data.comment.content, 'Excellent article! Very informative.');
  createdCommentId = res.body.data.comment._id;
});

test('8. Delete Comment from Blog Post', async () => {
  const res = await makeRequest(`/api/posts/${createdPostId}/comments/${createdCommentId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${authToken}` }
  });
  assert.equal(res.status, 200);
  assert.equal(res.body.success, true);
});

test('9. Update Blog Post (Authenticated Owner)', async () => {
  const res = await makeRequest(`/api/posts/${createdPostId}`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${authToken}` },
    body: { title: 'Mastering Node.js Backend Best Practices (Updated Edition)' }
  });
  assert.equal(res.status, 200);
  assert.equal(res.body.success, true);
  assert.equal(res.body.data.post.title, 'Mastering Node.js Backend Best Practices (Updated Edition)');
});

test('10. 404 Route Not Found Standard Handler', async () => {
  const res = await makeRequest('/api/nonexistent-route');
  assert.equal(res.status, 404);
  assert.equal(res.body.success, false);
  assert.equal(res.body.error.statusCode, 404);
});
