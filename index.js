import express from 'express';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import morgan from 'morgan';

const app = express();
app.use(helmet());
app.use(rateLimit());
app.use(morgan('combined'));
app.use(express.json());

const posts = [];

app.get('/posts', async (req, res) => {
  const term = req.query.term;
  if (term) {
    const filtered = posts.filter(p => p.title.includes(term));
    return res.json(filtered);
  }
  return res.json(posts);
});

app.get('/posts/:id', async (req, res) => {
  const id = req.params.id;
  const post = posts.find(p => p.id === id);
  if (!post) return res.status(404).json({ message: 'Post not found.' });
  return res.json(post);
});

app.post('/posts', async (req, res) => {
  if (!req.body) return res.status(400).json({ message: 'Request body required.' });
  if (!req.body.hasOwnProperty('title')) return res.status(400).json({ message: 'Title required.' });
  if (!req.body.hasOwnProperty('content')) return res.status(400).json({ message: 'Content required.' });
  if (!req.body.hasOwnProperty('category')) return res.status(400).json({ message: 'Category required.' });
  if (!req.body.hasOwnProperty('tags')) return res.status(400).json({ message: 'Tags array required.' });
  const post = {
    id: crypto.randomUUID(),
    ...req.body,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  posts.push(post);
  return res.status(201).json(post)
});

app.put('/posts/:id', async (req, res) => {
  const id = req.params.id;
  const postIndex = posts.findIndex(p => p.id === id);
  console.log(postIndex);
  if (postIndex === -1) return res.status(404).json({ message: 'Post not found' });
  posts[postIndex] = { ...posts[postIndex], ...req.body }
  return res.json(posts[postIndex]);
});

app.delete('/posts/:id', async (req, res) => {
  const id = req.params.id;
  const postIndex = posts.findIndex(p => p.id === id);
  if (postIndex === -1) return res.status(404).json({ message: 'Post not found' });
  posts.splice(postIndex, 1);
  return res.sendStatus(204);
});

const port = process.env.PORT || 8000;
app.listen(port, () => {
  console.log(`Server started at http://localhost:${port}`);
});
