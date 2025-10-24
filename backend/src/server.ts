import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { createServer } from 'http';
import { Server } from 'socket.io';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import bcrypt from 'bcryptjs';
import { nanoid } from 'nanoid';
import { db, auth } from './firebase.js';
import { sendOTP } from './email.js';

const app = express();
const httpServer = createServer(app);

const io = new Server(httpServer, {
  cors: {
    origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
    credentials: true
  }
});

app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173', credentials: true }));
app.use(express.json());
app.use(cookieParser());

const uploadDir = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
const upload = multer({ dest: uploadDir });

type FirebaseUser = { uid: string; email: string };

async function authMiddleware(req: any, res: any, next: any) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Unauthorized' });
  try {
    const decodedToken = await auth.verifyIdToken(token);
    req.user = { uid: decodedToken.uid, email: decodedToken.email };
    next();
  } catch {
    return res.status(401).json({ error: 'Unauthorized' });
  }
}

// Auth: request OTP
app.post('/api/auth/request-otp', async (req, res) => {
  const { email } = req.body as { email: string };
  if (!email) {
    return res.status(400).json({ error: 'Email is required.' });
  }
  
  const code = Math.floor(100000 + Math.random() * 900000).toString();
  const hashedCode = await bcrypt.hash(code, 10);
  const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes
  
  // Store OTP in Firestore
  await db.collection('otps').doc(email).set({
    code: hashedCode,
    expiresAt,
    attempts: 0
  });
  
  // Send email
  try {
    await sendOTP(email, code);
    return res.json({ ok: true, message: 'OTP sent to your email' });
  } catch (error) {
    console.error('Email send error:', error);
    return res.json({ ok: true, code }); // Fallback for development
  }
});

// Auth: verify OTP -> Firebase custom token
app.post('/api/auth/verify-otp', async (req, res) => {
  const { email, code } = req.body as { email: string; code: string };
  
  const otpDoc = await db.collection('otps').doc(email).get();
  if (!otpDoc.exists) {
    return res.status(400).json({ error: 'Invalid OTP. Try again.' });
  }
  
  const otpData = otpDoc.data()!;
  if (otpData.expiresAt.toDate() < new Date()) {
    await db.collection('otps').doc(email).delete();
    return res.status(400).json({ error: 'OTP expired. Request a new one.' });
  }
  
  const isValid = await bcrypt.compare(code, otpData.code);
  if (!isValid) {
    const attempts = (otpData.attempts || 0) + 1;
    if (attempts >= 3) {
      await db.collection('otps').doc(email).delete();
      return res.status(400).json({ error: 'Too many attempts. Request a new OTP.' });
    }
    await db.collection('otps').doc(email).update({ attempts });
    return res.status(400).json({ error: 'Invalid OTP. Try again.' });
  }
  
  // Delete OTP after successful verification
  await db.collection('otps').doc(email).delete();
  
  // Create or get user
  let userDoc = await db.collection('users').doc(email).get();
  if (!userDoc.exists) {
    await db.collection('users').doc(email).set({
      email,
      name: 'New Student',
      regNo: `TEMP-${nanoid(6)}`,
      dept: 'UNKNOWN',
      year: 1,
      photoURL: null,
      createdAt: new Date(),
      isOnboarded: false
    });
  }
  
  // Create Firebase custom token
  const customToken = await auth.createCustomToken(email);
  return res.json({ token: customToken, email });
});

// Profile setup
app.put('/api/profile', authMiddleware, async (req: any, res) => {
  const { name, regNo, dept, year, photoUrl } = req.body as any;
  try {
    await db.collection('users').doc(req.user.email).update({
      name, regNo, dept, year, photoUrl, isOnboarded: true
    });
    const userDoc = await db.collection('users').doc(req.user.email).get();
    return res.json({ id: userDoc.id, ...userDoc.data() });
  } catch (e: any) {
    return res.status(400).json({ error: e.message });
  }
});

app.get('/api/me', authMiddleware, async (req: any, res) => {
  const userDoc = await db.collection('users').doc(req.user.email).get();
  if (!userDoc.exists) {
    return res.status(404).json({ error: 'User not found' });
  }
  return res.json({ id: userDoc.id, ...userDoc.data() });
});

// Media upload (local storage for MVP)
app.post('/api/upload', authMiddleware, upload.single('file'), async (req: any, res) => {
  const file = req.file;
  const url = `/uploads/${file.filename}`;
  return res.json({ url });
});
app.use('/uploads', express.static(uploadDir));

// Groups
app.post('/api/groups', authMiddleware, async (req: any, res) => {
  const { name, description } = req.body as any;
  const code = `G-CEG-${Math.floor(1000 + Math.random() * 9000)}`;
  const group = await prisma.group.create({
    data: {
      name,
      description,
      code,
      adminId: req.user.id,
      members: { create: [{ userId: req.user.id }] }
    }
  });
  return res.json(group);
});

app.post('/api/groups/join', authMiddleware, async (req: any, res) => {
  const { code } = req.body as { code: string };
  const group = await prisma.group.findUnique({ where: { code } });
  if (!group) return res.status(404).json({ error: 'Group not found' });
  await prisma.groupMember.upsert({
    where: { groupId_userId: { groupId: group.id, userId: req.user.id } },
    update: {},
    create: { groupId: group.id, userId: req.user.id }
  });
  return res.json(group);
});

app.get('/api/groups', authMiddleware, async (req: any, res) => {
  const groups = await prisma.groupMember.findMany({
    where: { userId: req.user.id },
    include: { group: true }
  });
  return res.json(groups.map(g => g.group));
});

app.get('/api/groups/:groupId/messages', authMiddleware, async (req: any, res) => {
  const { groupId } = req.params;
  const messages = await prisma.message.findMany({ where: { groupId }, orderBy: { createdAt: 'asc' } });
  return res.json(messages);
});

app.post('/api/groups/:groupId/messages', authMiddleware, async (req: any, res) => {
  const { groupId } = req.params;
  const { content, mediaUrl } = req.body as any;
  const msg = await prisma.message.create({ data: { groupId, senderId: req.user.id, content, mediaUrl } });
  io.to(groupId).emit('message:new', msg);
  return res.json(msg);
});

// Communities
app.post('/api/communities', authMiddleware, async (req: any, res) => {
  const { name, type, description, coverUrl, isOfficial } = req.body as any;
  const community = await prisma.community.create({
    data: { name, type, description, coverUrl, adminId: req.user.id, isOfficial: !!isOfficial }
  });
  return res.json(community);
});

app.get('/api/communities', authMiddleware, async (_req: any, res) => {
  const communities = await prisma.community.findMany({ orderBy: { createdAt: 'desc' } });
  return res.json(communities);
});

app.post('/api/communities/:id/follow', authMiddleware, async (req: any, res) => {
  const { id } = req.params;
  const follow = await prisma.follow.upsert({
    where: { userId_communityId: { userId: req.user.id, communityId: id } },
    update: {},
    create: { userId: req.user.id, communityId: id }
  });
  return res.json(follow);
});

app.delete('/api/communities/:id/follow', authMiddleware, async (req: any, res) => {
  const { id } = req.params;
  const community = await prisma.community.findUnique({ where: { id } });
  if (community?.isOfficial) return res.status(400).json({ error: 'Cannot unfollow official community' });
  await prisma.follow.delete({ where: { userId_communityId: { userId: req.user.id, communityId: id } } });
  return res.json({ ok: true });
});

app.get('/api/feed', authMiddleware, async (req: any, res) => {
  const follows = await prisma.follow.findMany({ where: { userId: req.user.id } });
  const ids = follows.map(f => f.communityId);
  const posts = await prisma.post.findMany({ where: { communityId: { in: ids } }, orderBy: { createdAt: 'desc' } });
  return res.json(posts);
});

app.post('/api/communities/:id/posts', authMiddleware, async (req: any, res) => {
  const { id } = req.params;
  const { content, mediaUrl, allowReplies } = req.body as any;
  const post = await prisma.post.create({ data: { communityId: id, content, mediaUrl, allowReplies: allowReplies ?? true } });
  // create notifications to followers
  const followers = await prisma.follow.findMany({ where: { communityId: id } });
  await prisma.notification.createMany({ data: followers.map(f => ({ userId: f.userId, message: `New Post in community` })) });
  return res.json(post);
});

// Notifications
app.get('/api/notifications', authMiddleware, async (req: any, res) => {
  const notifications = await prisma.notification.findMany({ where: { userId: req.user.id }, orderBy: { createdAt: 'desc' } });
  return res.json(notifications);
});

// Socket.IO rooms per group
io.on('connection', (socket) => {
  socket.on('join', (groupId: string) => {
    socket.join(groupId);
  });
});

const port = Number(process.env.PORT || 4000);
httpServer.listen(port, async () => {
  // Seed official communities if not present
  const official = [
    { name: 'CEG Official Announcements', type: 'Official', isOfficial: true },
    { name: 'ACOE Exam Updates', type: 'Official', isOfficial: true },
    { name: 'Placement Cell CEG', type: 'Official', isOfficial: true }
  ];
  for (const o of official) {
    const exists = await prisma.community.findUnique({ where: { name: o.name } });
    if (!exists) {
      await prisma.community.create({ data: { name: o.name, type: o.type, adminId: (await ensureSystemUser()).id, isOfficial: true } });
    }
  }
  console.log(`API ready on :${port}`);
});

async function ensureSystemUser() {
  const email = 'system@student.ceg.ac.in';
  let u = await prisma.user.findUnique({ where: { email } });
  if (!u) {
    u = await prisma.user.create({ data: { email, name: 'System', regNo: 'SYSTEM-0000', dept: 'ADMIN', year: 1 } });
  }
  return u;
}


