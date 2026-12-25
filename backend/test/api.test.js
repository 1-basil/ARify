import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import request from 'supertest';

process.env.JWT_SECRET = 'test-secret';
process.env.SMTP_EMAIL = 'noreply@example.com';

const { default: transporter } = await import('../config/nodemailer.js');
const { default: connectDB } = await import('../config/mongodb.js');
const { default: app } = await import('../app.js');

const PNG = Buffer.concat([Buffer.from('\x89PNG\r\n\x1a\n', 'latin1'), Buffer.alloc(32)]);
const GLB = Buffer.concat([Buffer.from('glTF'), Buffer.alloc(32)]);
const USDZ = Buffer.concat([Buffer.from('PK\x03\x04', 'latin1'), Buffer.alloc(32)]);

let mongo;
const outbox = [];

before(async () => {
  transporter.sendMail = async (mail) => outbox.push(mail);
  mongo = await MongoMemoryServer.create();
  // A query string in the URI is what Atlas gives you.
  process.env.MONGODB_URI = `${mongo.getUri()}?retryWrites=true`;
  await connectDB();
  await mongoose.model('User').init();
});

after(async () => {
  await mongoose.disconnect();
  await mongo?.stop();
});

const signup = async (name) => {
  const agent = request.agent(app);
  const res = await agent
    .post('/api/auth/signup')
    .send({ username: name, email: `${name}@Example.com`, password: 'password123' });
  assert.equal(res.status, 201, res.text);
  return agent;
};

const signupAdmin = async (name) => {
  const agent = await signup(name);
  await mongoose.model('User').updateOne({ username: name }, { role: 'admin' });
  return agent;
};

const createProduct = (agent, overrides = {}) => {
  const fields = { name: 'Lamp', category: 'Household', price: '499', description: 'A lamp', isNew: 'true', ...overrides };
  let req = agent.post('/api/products/create');
  for (const [key, value] of Object.entries(fields)) req = req.field(key, value);
  return req.attach('image', PNG, 'a.png').attach('glbModel', GLB, 'a.glb').attach('usdzModel', USDZ, 'a.usdz');
};

test('health check reports the database', async () => {
  const res = await request(app).get('/api/health');
  assert.equal(res.status, 200);
  assert.equal(res.body.database, 'connected');
});

test('signup starts a session and logout ends it', async () => {
  const agent = await signup('alice');
  const me = await agent.get('/api/user/userdata');
  assert.equal(me.body.userData.email, 'alice@example.com');
  await agent.post('/api/auth/logout');
  assert.equal((await agent.get('/api/user/userdata')).status, 401);
});

test('signup rejects duplicates, bad emails and short passwords', async () => {
  await signup('dupe');
  const post = (body) => request(app).post('/api/auth/signup').send(body);
  const base = { username: 'fresh', email: 'fresh@example.com', password: 'password123' };
  assert.equal((await post({ ...base, email: 'dupe@example.com' })).body.message, 'User already exists');
  assert.equal((await post({ ...base, username: 'dupe' })).body.message, 'That username is already taken');
  assert.equal((await post({ ...base, email: 'nope' })).status, 400);
  assert.equal((await post({ ...base, password: 'short' })).status, 400);
});

test('login accepts the right password only, and never a query object', async () => {
  await signup('bob');
  const post = (body) => request(app).post('/api/auth/login').send(body);
  assert.equal((await post({ email: 'BOB@example.com', password: 'password123' })).status, 200);
  assert.equal((await post({ email: 'bob@example.com', password: 'wrong-one' })).status, 401);
  assert.equal((await post({ email: { $gt: '' }, password: 'password123' })).status, 400);
});

test('repeated failed logins are rate limited per account', async () => {
  await signup('target');
  const attempt = (email) => request(app).post('/api/auth/login').send({ email, password: 'wrong-one' });
  for (let i = 0; i < 10; i += 1) assert.equal((await attempt('target@example.com')).status, 401);
  assert.equal((await attempt('target@example.com')).status, 429);
  assert.equal((await attempt('someone-else@example.com')).status, 401);
});

test('password reset works once and hides unknown accounts', async () => {
  await signup('carol');
  const ask = (email) => request(app).post('/api/auth/send-pass-reset-otp').send({ email });
  const known = await ask('carol@example.com');
  const unknown = await ask('ghost@example.com');
  assert.deepEqual([known.status, known.body], [unknown.status, unknown.body]);

  const mail = outbox.findLast((m) => m.to === 'carol@example.com' && /reset/.test(m.subject));
  const otp = mail.text.match(/\d{6}/)[0];
  const reset = (code) =>
    request(app)
      .post('/api/auth/reset-password')
      .send({ email: 'carol@example.com', otp: code, newPassword: 'new-password-1' });
  assert.equal((await reset('000000')).status, 400);
  assert.equal((await reset(otp)).status, 200);
  assert.equal((await reset(otp)).status, 400);
  const login = await request(app)
    .post('/api/auth/login')
    .send({ email: 'carol@example.com', password: 'new-password-1' });
  assert.equal(login.status, 200);
});

test('email verification accepts the mailed code', async () => {
  const agent = await signup('verity');
  assert.equal((await agent.post('/api/auth/send-verify-otp')).status, 200);
  const otp = outbox.findLast((m) => /verification/.test(m.subject)).text.match(/\d{6}/)[0];
  assert.equal((await agent.post('/api/auth/verify-account').send({ otp })).status, 200);
  assert.equal((await agent.get('/api/user/userdata')).body.userData.isAccountVerified, true);
});

test('an admin can create, list, download, edit and delete products', async () => {
  const owner = await signupAdmin('owner');
  const otherAdmin = await signupAdmin('other-admin');

  const created = await createProduct(owner);
  assert.equal(created.status, 201, created.text);
  const { product } = created.body;
  assert.equal(product.isNew, true);

  const list = await request(app).get('/api/products');
  assert.equal(list.body.products[0].id, product.id);

  const file = await request(app).get(product.modelUrl).buffer().parse((res, done) => {
    const chunks = [];
    res.on('data', (c) => chunks.push(c)).on('end', () => done(null, Buffer.concat(chunks)));
  });
  assert.equal(file.headers['content-type'], 'model/gltf-binary');
  assert.deepEqual(file.body, GLB);

  const edited = await otherAdmin.put(`/api/products/${product.id}`).send({ price: 10 });
  assert.equal(edited.body.product.price, 10);
  assert.equal(edited.body.product.name, 'Lamp');

  assert.equal((await owner.delete(`/api/products/${product.id}`)).status, 200);
  assert.equal((await request(app).get(product.modelUrl)).status, 404);
  assert.equal((await request(app).get(`/api/products/${product.id}`)).status, 404);
});

test('ordinary users and visitors cannot change products', async () => {
  const admin = await signupAdmin('shopkeeper');
  const { product } = (await createProduct(admin)).body;
  const url = `/api/products/${product.id}`;
  const user = await signup('shopper');

  assert.equal((await user.post('/api/products/create')).status, 403);
  assert.equal((await user.put(url).send({ price: 1 })).status, 403);
  assert.equal((await user.delete(url)).status, 403);
  assert.equal((await request(app).put(url).send({ price: 1 })).status, 401);
  assert.equal((await request(app).delete(url)).status, 401);
  assert.equal((await request(app).get(url)).body.product.price, 499);

  // Losing the role takes effect at once, even in an open session.
  await mongoose.model('User').updateOne({ username: 'shopkeeper' }, { role: 'user' });
  assert.equal((await admin.delete(url)).status, 403);
  await mongoose.model('User').updateOne({ username: 'shopkeeper' }, { role: 'admin' });
  assert.equal((await admin.delete(url)).status, 200);
});

test('signup cannot grant the admin role', async () => {
  const agent = request.agent(app);
  await agent.post('/api/auth/signup').send({
    username: 'sneaky',
    email: 'sneaky@example.com',
    password: 'password123',
    role: 'admin',
    isAdmin: true,
  });
  assert.equal((await agent.get('/api/user/userdata')).body.userData.isAdmin, false);
  assert.equal((await agent.post('/api/products/create')).status, 403);
});

test('product creation validates login, fields and file contents', async () => {
  assert.equal((await request(app).post('/api/products/create')).status, 401);
  const agent = await signupAdmin('uploader');
  assert.equal((await createProduct(agent, { price: 'abc' })).status, 400);
  assert.equal((await createProduct(agent, { category: 'Nope' })).status, 400);

  const disguised = await agent
    .post('/api/products/create')
    .attach('image', Buffer.from('<script>alert(1)</script>'), 'a.png')
    .attach('glbModel', GLB, 'a.glb')
    .attach('usdzModel', USDZ, 'a.usdz');
  assert.equal(disguised.status, 400);

  const huge = await agent.post('/api/products/create').attach('image', Buffer.alloc(11 * 1024 * 1024), 'a.png');
  assert.equal(huge.status, 413);

  const files = await mongoose.connection.db.collection('productFiles.files').countDocuments();
  assert.equal(files, 0);
});
