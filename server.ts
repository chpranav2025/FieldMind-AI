import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { db, runMigrations } from './server/db';
import { seedDatabase } from './server/seed';
import {
  AuthenticatedRequest,
  DbUser,
  hashPassword,
  requireAdmin,
  requireAuth,
  sanitizeUser,
  signToken,
  verifyPassword,
} from './server/auth';
import { mlService } from './server/mlService';
import { buildAdminSummaryPdfBuffer, buildRecommendationPdfBuffer, CropRow } from './server/pdfService';
import { isSupportedTtsLanguage, synthesizeSpeechMp3 } from './server/ttsService';
import { normalizeEmail, validateRecommendationInput } from './server/validation';

function logActivity(userId: number | null, action: string, details: string): void {
  db.prepare('INSERT INTO user_activities (user_id, action, details) VALUES (?, ?, ?)').run(userId, action, details);
}

interface RawRecJoinRow {
  id: number;
  user_id: number;
  parameter_id: number;
  predicted_crop: string;
  confidence: number;
  top_predictions: string;
  model_version: string;
  created_at: string;
  nitrogen: number;
  phosphorus: number;
  potassium: number;
  temperature: number;
  humidity: number;
  ph: number;
  rainfall: number;
  soil_note: string | null;
}

function formatRecommendationRow(row: RawRecJoinRow) {
  const cropDetails = db.prepare('SELECT * FROM crops WHERE slug = ?').get(row.predicted_crop.toLowerCase()) as
    | CropRow
    | undefined;
  return {
    id: row.id,
    user_id: row.user_id,
    predicted_crop: row.predicted_crop,
    confidence: row.confidence,
    top_predictions: JSON.parse(row.top_predictions) as { crop: string; confidence: number }[],
    model_version: row.model_version,
    created_at: row.created_at,
    parameters: {
      id: row.parameter_id,
      nitrogen: row.nitrogen,
      phosphorus: row.phosphorus,
      potassium: row.potassium,
      temperature: row.temperature,
      humidity: row.humidity,
      ph: row.ph,
      rainfall: row.rainfall,
      soil_note: row.soil_note,
    },
    crop_details: cropDetails || null,
  };
}

async function startServer() {
  runMigrations();
  mlService.ensureLoaded();
  seedDatabase();

  const app = express();
  app.use(express.json());

  // Health endpoint
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', ml_model_ready: mlService.isReady() });
  });

  // Text-to-Speech endpoint (defaults to English 'en' when lang is omitted)
  app.get('/api/tts', async (req, res) => {
    const rawLang = typeof req.query.lang === 'string' && req.query.lang.trim() ? req.query.lang.trim() : 'en';
    const rawText = typeof req.query.text === 'string' ? req.query.text.trim() : '';

    if (!isSupportedTtsLanguage(rawLang)) {
      res.status(400).json({ detail: 'Unsupported language code.' });
      return;
    }
    if (!rawText) {
      res.status(400).json({ detail: 'Text parameter is required.' });
      return;
    }
    if (rawText.length > 2000) {
      res.status(400).json({ detail: 'Text parameter exceeds maximum allowed length.' });
      return;
    }

    try {
      const mp3Buffer = await synthesizeSpeechMp3(rawLang, rawText);
      res.setHeader('Content-Type', 'audio/mpeg');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.send(mp3Buffer);
    } catch (err) {
      console.error('TTS synthesis failed:', err);
      res.status(502).json({ detail: 'Unable to synthesize speech for the requested language.' });
    }
  });

  // Public site settings summary (non-sensitive flags like maintenance_mode & site_name)
  app.get('/api/public/config', (_req, res) => {
    const rows = db.prepare('SELECT key, value FROM system_settings').all() as { key: string; value: string }[];
    const map: Record<string, string> = {};
    for (const r of rows) map[r.key] = r.value;
    res.json({
      site_name: map.site_name || 'FieldMind',
      allow_registration: map.allow_registration !== 'false',
      maintenance_mode: map.maintenance_mode === 'true',
      confidence_threshold: Number(map.confidence_threshold || 0.5),
    });
  });

  // ---------- AUTHENTICATION ----------
  app.post('/api/auth/register', (req, res) => {
    const allowReg = db.prepare("SELECT value FROM system_settings WHERE key = 'allow_registration'").get() as
      | { value: string }
      | undefined;
    if (allowReg && allowReg.value === 'false') {
      res.status(403).json({ detail: 'New registrations are currently disabled by an administrator.' });
      return;
    }

    const { full_name, email, password, phone, location, farm_size_acres } = req.body ?? {};
    const cleanEmail = normalizeEmail(email);
    if (!cleanEmail) {
      res.status(400).json({ detail: 'Please provide a valid email address.' });
      return;
    }
    if (typeof full_name !== 'string' || full_name.trim().length < 2) {
      res.status(400).json({ detail: 'Full name must be at least 2 characters.' });
      return;
    }
    if (typeof password !== 'string' || password.length < 6) {
      res.status(400).json({ detail: 'Password must be at least 6 characters.' });
      return;
    }

    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(cleanEmail);
    if (existing) {
      res.status(409).json({ detail: 'An account with this email already exists.' });
      return;
    }

    const parsedAcres =
      farm_size_acres !== undefined && farm_size_acres !== null && farm_size_acres !== ''
        ? Number(farm_size_acres)
        : null;
    if (parsedAcres !== null && (!Number.isFinite(parsedAcres) || parsedAcres < 0)) {
      res.status(400).json({ detail: 'Farm size must be a positive number.' });
      return;
    }

    const insert = db
      .prepare(
        `INSERT INTO users (full_name, email, password_hash, role, phone, location, farm_size_acres, is_active)
         VALUES (?, ?, ?, 'farmer', ?, ?, ?, 1)`,
      )
      .run(
        full_name.trim(),
        cleanEmail,
        hashPassword(password),
        typeof phone === 'string' && phone.trim() ? phone.trim() : null,
        typeof location === 'string' && location.trim() ? location.trim() : null,
        parsedAcres,
      );

    const userRow = db.prepare('SELECT * FROM users WHERE id = ?').get(Number(insert.lastInsertRowid)) as unknown as DbUser;
    const safe = sanitizeUser(userRow);
    logActivity(safe.id, 'REGISTER', `New farmer account created (${safe.email})`);
    res.status(201).json({ access_token: signToken(safe), token_type: 'bearer', user: safe });
  });

  app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body ?? {};
    const cleanEmail = normalizeEmail(email);
    if (!cleanEmail || typeof password !== 'string' || !password) {
      res.status(400).json({ detail: 'Email and password are required.' });
      return;
    }

    const userRow = db.prepare('SELECT * FROM users WHERE email = ?').get(cleanEmail) as DbUser | undefined;
    if (!userRow || !verifyPassword(password, userRow.password_hash)) {
      res.status(401).json({ detail: 'Invalid email or password.' });
      return;
    }
    if (!userRow.is_active) {
      res.status(403).json({ detail: 'Your account has been suspended. Contact an administrator.' });
      return;
    }

    const safe = sanitizeUser(userRow);
    logActivity(safe.id, 'LOGIN', `${safe.role === 'admin' ? 'Admin' : 'Farmer'} signed in`);
    res.json({ access_token: signToken(safe), token_type: 'bearer', user: safe });
  });

  app.get('/api/auth/me', requireAuth, (req: AuthenticatedRequest, res) => {
    res.json(req.user);
  });

  // ---------- USER PROFILE ----------
  app.put('/api/users/profile', requireAuth, (req: AuthenticatedRequest, res) => {
    const { full_name, phone, location, farm_size_acres } = req.body ?? {};
    if (typeof full_name !== 'string' || full_name.trim().length < 2) {
      res.status(400).json({ detail: 'Full name must be at least 2 characters.' });
      return;
    }
    const parsedAcres =
      farm_size_acres !== undefined && farm_size_acres !== null && farm_size_acres !== ''
        ? Number(farm_size_acres)
        : null;
    if (parsedAcres !== null && (!Number.isFinite(parsedAcres) || parsedAcres < 0)) {
      res.status(400).json({ detail: 'Farm size must be a valid non-negative number.' });
      return;
    }

    db.prepare('UPDATE users SET full_name = ?, phone = ?, location = ?, farm_size_acres = ? WHERE id = ?').run(
      full_name.trim(),
      typeof phone === 'string' && phone.trim() ? phone.trim() : null,
      typeof location === 'string' && location.trim() ? location.trim() : null,
      parsedAcres,
      req.user!.id,
    );
    logActivity(req.user!.id, 'PROFILE_UPDATE', 'Updated profile and farm details');
    const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user!.id) as unknown as DbUser;
    res.json(sanitizeUser(updated));
  });

  app.put('/api/users/password', requireAuth, (req: AuthenticatedRequest, res) => {
    const { current_password, new_password } = req.body ?? {};
    if (typeof current_password !== 'string' || typeof new_password !== 'string' || new_password.length < 6) {
      res.status(400).json({ detail: 'New password must be at least 6 characters.' });
      return;
    }
    const userRow = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user!.id) as unknown as DbUser;
    if (!verifyPassword(current_password, userRow.password_hash)) {
      res.status(400).json({ detail: 'Current password is incorrect.' });
      return;
    }
    db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(hashPassword(new_password), req.user!.id);
    logActivity(req.user!.id, 'PASSWORD_CHANGE', 'Changed account password');
    res.json({ message: 'Password updated successfully.' });
  });

  // ---------- CROPS ----------
  app.get('/api/crops', (req, res) => {
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
    const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
    const season = typeof req.query.season === 'string' ? req.query.season.trim() : '';

    const clauses: string[] = [];
    const params: string[] = [];

    if (search) {
      clauses.push('(LOWER(name) LIKE ? OR LOWER(scientific_name) LIKE ? OR LOWER(category) LIKE ? OR LOWER(soil_type) LIKE ?)');
      const term = `%${search.toLowerCase()}%`;
      params.push(term, term, term, term);
    }
    if (category && category.toLowerCase() !== 'all') {
      clauses.push('LOWER(category) = ?');
      params.push(category.toLowerCase());
    }
    if (season && season.toLowerCase() !== 'all') {
      clauses.push('LOWER(season) LIKE ?');
      params.push(`%${season.toLowerCase()}%`);
    }

    const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
    const rows = db.prepare(`SELECT * FROM crops ${where} ORDER BY name ASC`).all(...params) as unknown as CropRow[];
    res.json(rows);
  });

  app.get('/api/crops/:id', (req, res) => {
    const row = db.prepare('SELECT * FROM crops WHERE id = ?').get(Number(req.params.id)) as CropRow | undefined;
    if (!row) {
      res.status(404).json({ detail: 'Crop not found.' });
      return;
    }
    res.json(row);
  });

  // ---------- FARMING GUIDANCE ----------
  app.get('/api/guidance', (req, res) => {
    const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
    const rows =
      category && category.toLowerCase() !== 'all'
        ? db.prepare('SELECT * FROM farming_guidance WHERE LOWER(category) = ? ORDER BY id ASC').all(category.toLowerCase())
        : db.prepare('SELECT * FROM farming_guidance ORDER BY id ASC').all();

    res.json(
      (rows as { id: number; title: string; category: string; season: string; summary: string; steps: string; created_at: string }[]).map(
        (g) => ({
          ...g,
          steps: JSON.parse(g.steps) as string[],
        }),
      ),
    );
  });

  // ---------- RECOMMENDATIONS (ML + HISTORY + PDF) ----------
  app.post('/api/recommendations/predict', requireAuth, (req: AuthenticatedRequest, res) => {
    const check = validateRecommendationInput(req.body ?? {});
    if (!check.valid || !check.data) {
      res.status(400).json({ detail: 'Validation failed.', errors: check.errors });
      return;
    }

    const prediction = mlService.predict(check.data);
    const paramRes = db
      .prepare(
        `INSERT INTO recommendation_parameters (nitrogen, phosphorus, potassium, temperature, humidity, ph, rainfall, soil_note)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(
        check.data.nitrogen,
        check.data.phosphorus,
        check.data.potassium,
        check.data.temperature,
        check.data.humidity,
        check.data.ph,
        check.data.rainfall,
        check.data.soil_note ?? null,
      );

    const recRes = db
      .prepare(
        `INSERT INTO recommendation_records (user_id, parameter_id, predicted_crop, confidence, top_predictions, model_version)
         VALUES (?, ?, ?, ?, ?, ?)`,
      )
      .run(
        req.user!.id,
        Number(paramRes.lastInsertRowid),
        prediction.predicted_crop,
        prediction.confidence,
        JSON.stringify(prediction.top_predictions),
        prediction.model_version,
      );

    logActivity(
      req.user!.id,
      'RECOMMENDATION_CREATED',
      `Predicted ${prediction.predicted_crop} (${(prediction.confidence * 100).toFixed(1)}%)`,
    );

    const joined = db
      .prepare(
        `SELECT r.*, p.nitrogen, p.phosphorus, p.potassium, p.temperature, p.humidity, p.ph, p.rainfall, p.soil_note
         FROM recommendation_records r
         JOIN recommendation_parameters p ON p.id = r.parameter_id
         WHERE r.id = ?`,
      )
      .get(Number(recRes.lastInsertRowid)) as unknown as RawRecJoinRow;

    res.status(201).json(formatRecommendationRow(joined));
  });

  app.get('/api/recommendations/stats', requireAuth, (req: AuthenticatedRequest, res) => {
    const rows = db
      .prepare('SELECT predicted_crop, confidence FROM recommendation_records WHERE user_id = ? ORDER BY created_at DESC, id DESC')
      .all(req.user!.id) as { predicted_crop: string; confidence: number }[];

    const total = rows.length;
    const avgConf = total ? Number((rows.reduce((s, r) => s + r.confidence, 0) / total).toFixed(4)) : 0;
    const distinctCrops = new Set(rows.map((r) => r.predicted_crop)).size;
    const totalCatalogCrops = (db.prepare('SELECT COUNT(*) as c FROM crops').get() as { c: number }).c;

    res.json({
      total_recommendations: total,
      average_confidence: avgConf,
      distinct_crops_predicted: distinctCrops,
      latest_crop: rows[0]?.predicted_crop ?? null,
      total_catalog_crops: totalCatalogCrops,
    });
  });

  app.get('/api/recommendations/history', requireAuth, (req: AuthenticatedRequest, res) => {
    const rows = db
      .prepare(
        `SELECT r.*, p.nitrogen, p.phosphorus, p.potassium, p.temperature, p.humidity, p.ph, p.rainfall, p.soil_note
         FROM recommendation_records r
         JOIN recommendation_parameters p ON p.id = r.parameter_id
         WHERE r.user_id = ?
         ORDER BY r.created_at DESC, r.id DESC`,
      )
      .all(req.user!.id) as unknown as RawRecJoinRow[];

    res.json(rows.map(formatRecommendationRow));
  });

  app.get('/api/recommendations/:id', requireAuth, (req: AuthenticatedRequest, res) => {
    const row = db
      .prepare(
        `SELECT r.*, p.nitrogen, p.phosphorus, p.potassium, p.temperature, p.humidity, p.ph, p.rainfall, p.soil_note
         FROM recommendation_records r
         JOIN recommendation_parameters p ON p.id = r.parameter_id
         WHERE r.id = ?`,
      )
      .get(Number(req.params.id)) as unknown as RawRecJoinRow | undefined;

    if (!row) {
      res.status(404).json({ detail: 'Recommendation record not found.' });
      return;
    }
    if (row.user_id !== req.user!.id && req.user!.role !== 'admin') {
      res.status(403).json({ detail: 'Not authorized to view this recommendation.' });
      return;
    }
    res.json(formatRecommendationRow(row));
  });

  app.get('/api/recommendations/:id/pdf', requireAuth, async (req: AuthenticatedRequest, res) => {
    const row = db
      .prepare(
        `SELECT r.*, p.nitrogen, p.phosphorus, p.potassium, p.temperature, p.humidity, p.ph, p.rainfall, p.soil_note
         FROM recommendation_records r
         JOIN recommendation_parameters p ON p.id = r.parameter_id
         WHERE r.id = ?`,
      )
      .get(Number(req.params.id)) as unknown as RawRecJoinRow | undefined;

    if (!row) {
      res.status(404).json({ detail: 'Recommendation record not found.' });
      return;
    }
    if (row.user_id !== req.user!.id && req.user!.role !== 'admin') {
      res.status(403).json({ detail: 'Not authorized to export this report.' });
      return;
    }

    const ownerRow = db.prepare('SELECT * FROM users WHERE id = ?').get(row.user_id) as unknown as DbUser;
    const formatted = formatRecommendationRow(row);
    const pdfBuf = await buildRecommendationPdfBuffer(
      formatted,
      sanitizeUser(ownerRow),
      formatted.crop_details ?? undefined,
    );

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="fieldmind-recommendation-${row.id}.pdf"`);
    res.send(pdfBuf);
  });

  // ---------- ADMIN APIs ----------
  app.get('/api/admin/stats', requireAdmin, (_req, res) => {
    const totalUsers = (db.prepare('SELECT COUNT(*) as c FROM users').get() as { c: number }).c;
    const totalFarmers = (db.prepare("SELECT COUNT(*) as c FROM users WHERE role = 'farmer'").get() as { c: number }).c;
    const totalCrops = (db.prepare('SELECT COUNT(*) as c FROM crops').get() as { c: number }).c;
    const recAgg = db
      .prepare('SELECT COUNT(*) as c, COALESCE(AVG(confidence), 0) as avg_conf FROM recommendation_records')
      .get() as { c: number; avg_conf: number };

    res.json({
      total_users: totalUsers,
      total_farmers: totalFarmers,
      total_crops: totalCrops,
      total_recommendations: recAgg.c,
      average_confidence: Number(recAgg.avg_conf.toFixed(4)),
      ml_model_ready: mlService.isReady(),
    });
  });

  app.get('/api/admin/users', requireAdmin, (_req, res) => {
    const rows = db.prepare('SELECT * FROM users ORDER BY created_at DESC, id DESC').all() as unknown as DbUser[];
    res.json(rows.map(sanitizeUser));
  });

  app.patch('/api/admin/users/:id', requireAdmin, (req: AuthenticatedRequest, res) => {
    const targetId = Number(req.params.id);
    const userRow = db.prepare('SELECT * FROM users WHERE id = ?').get(targetId) as DbUser | undefined;
    if (!userRow) {
      res.status(404).json({ detail: 'User not found.' });
      return;
    }

    const { role, is_active } = req.body ?? {};
    if (targetId === req.user!.id && is_active === false) {
      res.status(400).json({ detail: 'You cannot suspend your own administrator account.' });
      return;
    }
    if (role !== undefined && role !== 'farmer' && role !== 'admin') {
      res.status(400).json({ detail: 'Invalid role value.' });
      return;
    }

    const nextRole = role ?? userRow.role;
    const nextActive = is_active !== undefined ? (is_active ? 1 : 0) : userRow.is_active;

    db.prepare('UPDATE users SET role = ?, is_active = ? WHERE id = ?').run(nextRole, nextActive, targetId);
    logActivity(req.user!.id, 'ADMIN_USER_UPDATE', `Updated user ${userRow.email} (role=${nextRole}, active=${Boolean(nextActive)})`);

    const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(targetId) as unknown as DbUser;
    res.json(sanitizeUser(updated));
  });

  app.post('/api/admin/crops', requireAdmin, (req: AuthenticatedRequest, res) => {
    const b = req.body ?? {};
    const slug = typeof b.slug === 'string' ? b.slug.trim().toLowerCase() : '';
    if (!slug || typeof b.name !== 'string' || !b.name.trim()) {
      res.status(400).json({ detail: 'Crop slug and name are required.' });
      return;
    }
    if (db.prepare('SELECT id FROM crops WHERE slug = ?').get(slug)) {
      res.status(409).json({ detail: 'A crop with this slug already exists.' });
      return;
    }

    const r = db
      .prepare(
        `INSERT INTO crops (
          slug, name, scientific_name, category, season, soil_type, water_requirement,
          growth_duration_days, optimal_n, optimal_p, optimal_k, optimal_temp,
          optimal_humidity, optimal_ph, optimal_rainfall, expected_yield,
          description, fertilizer_tips, image_url
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(
        slug,
        b.name.trim(),
        b.scientific_name || 'Botanical species',
        b.category || 'Cereal',
        b.season || 'Kharif',
        b.soil_type || 'Loamy',
        b.water_requirement || 'Moderate',
        b.growth_duration_days || '90-120 days',
        b.optimal_n || '60-100 kg/ha',
        b.optimal_p || '35-60 kg/ha',
        b.optimal_k || '35-45 kg/ha',
        b.optimal_temp || '20-30 °C',
        b.optimal_humidity || '60-80%',
        b.optimal_ph || '6.0-7.5',
        b.optimal_rainfall || '80-150 mm',
        b.expected_yield || '3-5 tons/ha',
        b.description || '',
        b.fertilizer_tips || '',
        b.image_url || '/src/assets/images/crop_cereal_fields_1794893971805.jpg',
      );

    logActivity(req.user!.id, 'CROP_CREATED', `Added crop ${b.name.trim()}`);
    res.status(201).json(db.prepare('SELECT * FROM crops WHERE id = ?').get(Number(r.lastInsertRowid)));
  });

  app.put('/api/admin/crops/:id', requireAdmin, (req: AuthenticatedRequest, res) => {
    const id = Number(req.params.id);
    const existing = db.prepare('SELECT * FROM crops WHERE id = ?').get(id) as CropRow | undefined;
    if (!existing) {
      res.status(404).json({ detail: 'Crop not found.' });
      return;
    }

    const b = req.body ?? {};
    const slug = typeof b.slug === 'string' && b.slug.trim() ? b.slug.trim().toLowerCase() : existing.slug;
    db.prepare(
      `UPDATE crops SET
        slug = ?, name = ?, scientific_name = ?, category = ?, season = ?, soil_type = ?,
        water_requirement = ?, growth_duration_days = ?, optimal_n = ?, optimal_p = ?, optimal_k = ?,
        optimal_temp = ?, optimal_humidity = ?, optimal_ph = ?, optimal_rainfall = ?,
        expected_yield = ?, description = ?, fertilizer_tips = ?, image_url = ?
       WHERE id = ?`,
    ).run(
      slug,
      b.name ?? existing.name,
      b.scientific_name ?? existing.scientific_name,
      b.category ?? existing.category,
      b.season ?? existing.season,
      b.soil_type ?? existing.soil_type,
      b.water_requirement ?? existing.water_requirement,
      b.growth_duration_days ?? existing.growth_duration_days,
      b.optimal_n ?? existing.optimal_n,
      b.optimal_p ?? existing.optimal_p,
      b.optimal_k ?? existing.optimal_k,
      b.optimal_temp ?? existing.optimal_temp,
      b.optimal_humidity ?? existing.optimal_humidity,
      b.optimal_ph ?? existing.optimal_ph,
      b.optimal_rainfall ?? existing.optimal_rainfall,
      b.expected_yield ?? existing.expected_yield,
      b.description ?? existing.description,
      b.fertilizer_tips ?? existing.fertilizer_tips,
      b.image_url ?? existing.image_url,
      id,
    );

    logActivity(req.user!.id, 'CROP_UPDATED', `Updated crop ${b.name ?? existing.name}`);
    res.json(db.prepare('SELECT * FROM crops WHERE id = ?').get(id));
  });

  app.delete('/api/admin/crops/:id', requireAdmin, (req: AuthenticatedRequest, res) => {
    const id = Number(req.params.id);
    const existing = db.prepare('SELECT * FROM crops WHERE id = ?').get(id) as CropRow | undefined;
    if (!existing) {
      res.status(404).json({ detail: 'Crop not found.' });
      return;
    }
    db.prepare('DELETE FROM crops WHERE id = ?').run(id);
    logActivity(req.user!.id, 'CROP_DELETED', `Deleted crop ${existing.name}`);
    res.json({ message: `Deleted crop ${existing.name}` });
  });

  app.get('/api/admin/analytics', requireAdmin, (_req, res) => {
    const distribution = db
      .prepare(
        `SELECT predicted_crop as crop, COUNT(*) as count, AVG(confidence) as avg_confidence
         FROM recommendation_records
         GROUP BY predicted_crop
         ORDER BY count DESC`,
      )
      .all() as { crop: string; count: number; avg_confidence: number }[];

    const avgParams = db
      .prepare(
        `SELECT
           COALESCE(AVG(nitrogen), 0) as nitrogen,
           COALESCE(AVG(phosphorus), 0) as phosphorus,
           COALESCE(AVG(potassium), 0) as potassium,
           COALESCE(AVG(temperature), 0) as temperature,
           COALESCE(AVG(humidity), 0) as humidity,
           COALESCE(AVG(ph), 0) as ph,
           COALESCE(AVG(rainfall), 0) as rainfall
         FROM recommendation_parameters`,
      )
      .get() as Record<string, number>;

    const recent = db
      .prepare(
        `SELECT r.id, u.full_name as farmer_name, r.predicted_crop, r.confidence, r.created_at,
                p.nitrogen, p.phosphorus, p.potassium, p.ph
         FROM recommendation_records r
         JOIN users u ON u.id = r.user_id
         JOIN recommendation_parameters p ON p.id = r.parameter_id
         ORDER BY r.created_at DESC, r.id DESC
         LIMIT 25`,
      )
      .all();

    res.json({
      crop_distribution: distribution.map((d) => ({
        crop: d.crop,
        count: Number(d.count),
        avg_confidence: Number(d.avg_confidence.toFixed(4)),
      })),
      average_parameters: Object.fromEntries(
        Object.entries(avgParams).map(([k, v]) => [k, Number(v.toFixed(2))]),
      ),
      recent_recommendations: recent,
      model_metrics: mlService.getMetrics(),
    });
  });

  app.post('/api/admin/ml/retrain', requireAdmin, (req: AuthenticatedRequest, res) => {
    const metrics = mlService.retrain();
    logActivity(
      req.user!.id,
      'ML_RETRAINED',
      `Retrained Random Forest (Accuracy ${(metrics.accuracy * 100).toFixed(2)}%, F1 ${(metrics.f1_weighted * 100).toFixed(2)}%)`,
    );
    res.json(metrics);
  });

  app.get('/api/admin/activity', requireAdmin, (_req, res) => {
    const rows = db
      .prepare(
        `SELECT a.id, a.user_id, COALESCE(u.full_name, 'System') as user_name, a.action, a.details, a.created_at
         FROM user_activities a
         LEFT JOIN users u ON u.id = a.user_id
         ORDER BY a.created_at DESC, a.id DESC
         LIMIT 100`,
      )
      .all();
    res.json(rows);
  });

  app.get('/api/admin/reports/pdf', requireAdmin, async (_req, res) => {
    const totalUsers = (db.prepare('SELECT COUNT(*) as c FROM users').get() as { c: number }).c;
    const totalFarmers = (db.prepare("SELECT COUNT(*) as c FROM users WHERE role = 'farmer'").get() as { c: number }).c;
    const totalCrops = (db.prepare('SELECT COUNT(*) as c FROM crops').get() as { c: number }).c;
    const recAgg = db
      .prepare('SELECT COUNT(*) as c, COALESCE(AVG(confidence), 0) as avg_conf FROM recommendation_records')
      .get() as { c: number; avg_conf: number };

    const distribution = db
      .prepare(
        `SELECT predicted_crop as crop, COUNT(*) as count, AVG(confidence) as avg_confidence
         FROM recommendation_records GROUP BY predicted_crop ORDER BY count DESC`,
      )
      .all() as { crop: string; count: number; avg_confidence: number }[];

    const recent = db
      .prepare(
        `SELECT r.id, u.full_name as farmer_name, r.predicted_crop, r.confidence, r.created_at,
                p.nitrogen, p.phosphorus, p.potassium, p.ph
         FROM recommendation_records r
         JOIN users u ON u.id = r.user_id
         JOIN recommendation_parameters p ON p.id = r.parameter_id
         ORDER BY r.created_at DESC, r.id DESC LIMIT 20`,
      )
      .all() as {
      id: number;
      farmer_name: string;
      predicted_crop: string;
      confidence: number;
      nitrogen: number;
      phosphorus: number;
      potassium: number;
      ph: number;
      created_at: string;
    }[];

    const pdfBuf = await buildAdminSummaryPdfBuffer(
      {
        total_users: totalUsers,
        total_farmers: totalFarmers,
        total_crops: totalCrops,
        total_recommendations: recAgg.c,
        average_confidence: recAgg.avg_conf,
      },
      distribution,
      recent,
    );

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="fieldmind-executive-report.pdf"');
    res.send(pdfBuf);
  });

  app.get('/api/admin/settings', requireAdmin, (_req, res) => {
    const rows = db.prepare('SELECT key, value, description, updated_at FROM system_settings').all() as {
      key: string;
      value: string;
      description: string | null;
      updated_at: string;
    }[];
    const out: Record<string, { value: string; description: string | null; updated_at: string }> = {};
    for (const r of rows) {
      out[r.key] = { value: r.value, description: r.description, updated_at: r.updated_at };
    }
    res.json(out);
  });

  app.put('/api/admin/settings', requireAdmin, (req: AuthenticatedRequest, res) => {
    const settings = req.body?.settings;
    if (!settings || typeof settings !== 'object') {
      res.status(400).json({ detail: 'Invalid settings payload.' });
      return;
    }

    const upsert = db.prepare(`
      INSERT INTO system_settings (key, value, updated_at)
      VALUES (?, ?, datetime('now'))
      ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = datetime('now')
    `);
    for (const [k, v] of Object.entries(settings)) {
      upsert.run(k, String(v));
    }
    logActivity(req.user!.id, 'SETTINGS_UPDATED', 'Updated platform configuration');
    res.json({ message: 'Settings updated successfully.' });
  });

  // Vite dev middleware vs static production build
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  const port = Number(process.env.PORT || 3000);
  app.listen(port, '0.0.0.0', () => {
    console.log(`FieldMind server listening on http://localhost:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start FieldMind server:', err);
  process.exit(1);
});
