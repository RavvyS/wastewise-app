// database.js - Final SQLite Implementation
import * as SQLite from 'expo-sqlite';

let db = null;

// Initialize database
export const initDatabase = async () => {
  try {
    console.log('🔧 Initializing SQLite database...');
    
    // Open database
    db = await SQLite.openDatabaseAsync('wastelogger.db');
    console.log('✅ Database opened');
    
    // Create tables
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS waste_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        waste_type TEXT NOT NULL,
        quantity INTEGER NOT NULL,
        bin_type TEXT NOT NULL,
        notes TEXT,
        created_at TEXT NOT NULL
      );
    `);

    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS recycling_centers (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        address TEXT NOT NULL,
        rating REAL,
        distance REAL,
        phone TEXT,
        hours TEXT,
        services TEXT,
        website TEXT,
        created_at TEXT NOT NULL
      );
    `);

    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS inquiries (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        question TEXT NOT NULL,
        category TEXT,
        status TEXT NOT NULL DEFAULT 'draft',
        response TEXT,
        created_at TEXT NOT NULL,
        sent_at TEXT,
        responded_at TEXT
      );
    `);
    
    console.log('✅ Database table ready');
    
    // Verify tables exist
    const wasteLogsResult = await db.getFirstAsync('SELECT COUNT(*) as count FROM waste_logs');
    console.log(`✅ Current waste logs in database: ${wasteLogsResult.count}`);
    
    const centersResult = await db.getFirstAsync('SELECT COUNT(*) as count FROM recycling_centers');
    console.log(`✅ Current recycling centers in database: ${centersResult.count}`);
    
    const inquiriesResult = await db.getFirstAsync('SELECT COUNT(*) as count FROM inquiries');
    console.log(`✅ Current inquiries in database: ${inquiriesResult.count}`);
    
    return true;
  } catch (error) {
    console.error('❌ Database error:', error);
    throw error;
  }
};

// Ensure database is ready
const ensureDbReady = async () => {
  if (!db) {
    await initDatabase();
  }
};

// CREATE - Add new waste log
export const addWasteLog = async (wasteType, quantity, binType, notes = '') => {
  try {
    await ensureDbReady();
    
    const result = await db.runAsync(
      'INSERT INTO waste_logs (waste_type, quantity, bin_type, notes, created_at) VALUES (?, ?, ?, ?, ?)',
      [wasteType, quantity, binType, notes, new Date().toISOString()]
    );
    
    console.log('✅ Added waste log ID:', result.lastInsertRowId);
    return result.lastInsertRowId;
  } catch (error) {
    console.error('❌ Error adding log:', error);
    throw error;
  }
};

// READ - Get all waste logs
export const getAllWasteLogs = async () => {
  try {
    await ensureDbReady();
    
    const logs = await db.getAllAsync('SELECT * FROM waste_logs ORDER BY created_at DESC');
    console.log(`✅ Retrieved ${logs.length} logs`);
    return logs;
  } catch (error) {
    console.error('❌ Error getting logs:', error);
    return [];
  }
};

// UPDATE - Edit existing waste log
export const updateWasteLog = async (id, wasteType, quantity, binType, notes = '') => {
  try {
    await ensureDbReady();
    
    const result = await db.runAsync(
      'UPDATE waste_logs SET waste_type = ?, quantity = ?, bin_type = ?, notes = ? WHERE id = ?',
      [wasteType, quantity, binType, notes, id]
    );
    
    console.log(`✅ Updated log ${id}, rows affected: ${result.changes}`);
    return result.changes > 0;
  } catch (error) {
    console.error('❌ Error updating log:', error);
    throw error;
  }
};

// DELETE - Remove waste log
export const deleteWasteLog = async (id) => {
  try {
    await ensureDbReady();
    
    const result = await db.runAsync('DELETE FROM waste_logs WHERE id = ?', [id]);
    console.log(`✅ Deleted log ${id}, rows affected: ${result.changes}`);
    return result.changes > 0;
  } catch (error) {
    console.error('❌ Error deleting log:', error);
    throw error;
  }
};

// ===== RECYCLING CENTERS CRUD =====

// CREATE - Add new recycling center
export const addRecyclingCenter = async (name, address, phone = '', hours = '', services = [], website = '', rating = 0, distance = 0) => {
  try {
    await ensureDbReady();
    
    const result = await db.runAsync(
      'INSERT INTO recycling_centers (name, address, phone, hours, services, website, rating, distance, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [
        name, 
        address, 
        phone, 
        hours, 
        JSON.stringify(services), 
        website,
        rating,
        distance,
        new Date().toISOString()
      ]
    );
    
    console.log('✅ Added recycling center ID:', result.lastInsertRowId);
    return result.lastInsertRowId;
  } catch (error) {
    console.error('❌ Error adding recycling center:', error);
    throw error;
  }
};

// READ - Get all recycling centers
export const getAllRecyclingCenters = async () => {
  try {
    await ensureDbReady();
    
    const centers = await db.getAllAsync('SELECT * FROM recycling_centers ORDER BY created_at DESC');
    
    // Parse JSON fields
    const parsedCenters = centers.map(center => ({
      ...center,
      services: JSON.parse(center.services || '[]')
    }));
    
    console.log(`✅ Retrieved ${parsedCenters.length} recycling centers`);
    return parsedCenters;
  } catch (error) {
    console.error('❌ Error getting recycling centers:', error);
    return [];
  }
};

// UPDATE - Edit existing recycling center
export const updateRecyclingCenter = async (id, name, address, phone = '', hours = '', services = [], website = '', rating = 0, distance = 0) => {
  try {
    await ensureDbReady();
    
    const result = await db.runAsync(
      'UPDATE recycling_centers SET name = ?, address = ?, phone = ?, hours = ?, services = ?, website = ?, rating = ?, distance = ? WHERE id = ?',
      [
        name, 
        address, 
        phone, 
        hours, 
        JSON.stringify(services), 
        website,
        rating,
        distance,
        id
      ]
    );
    
    console.log(`✅ Updated recycling center ${id}, rows affected: ${result.changes}`);
    return result.changes > 0;
  } catch (error) {
    console.error('❌ Error updating recycling center:', error);
    throw error;
  }
};

// DELETE - Remove recycling center
export const deleteRecyclingCenter = async (id) => {
  try {
    await ensureDbReady();
    
    const result = await db.runAsync('DELETE FROM recycling_centers WHERE id = ?', [id]);
    console.log(`✅ Deleted recycling center ${id}, rows affected: ${result.changes}`);
    return result.changes > 0;
  } catch (error) {
    console.error('❌ Error deleting recycling center:', error);
    throw error;
  }
};

// ===== INQUIRIES CRUD =====

// CREATE - Add new inquiry
export const addInquiry = async (title, question, category = '') => {
  try {
    await ensureDbReady();
    
    const result = await db.runAsync(
      'INSERT INTO inquiries (title, question, category, status, created_at) VALUES (?, ?, ?, ?, ?)',
      [title, question, category, 'draft', new Date().toISOString()]
    );
    
    console.log('✅ Added inquiry ID:', result.lastInsertRowId);
    return result.lastInsertRowId;
  } catch (error) {
    console.error('❌ Error adding inquiry:', error);
    throw error;
  }
};

// READ - Get all inquiries
export const getAllInquiries = async () => {
  try {
    await ensureDbReady();
    
    const inquiries = await db.getAllAsync('SELECT * FROM inquiries ORDER BY created_at DESC');
    console.log(`✅ Retrieved ${inquiries.length} inquiries`);
    return inquiries;
  } catch (error) {
    console.error('❌ Error getting inquiries:', error);
    return [];
  }
};

// UPDATE - Edit existing inquiry (only if status is 'draft')
export const updateInquiry = async (id, title, question, category = '') => {
  try {
    await ensureDbReady();
    
    // First check if inquiry is still in draft status
    const inquiry = await db.getFirstAsync('SELECT status FROM inquiries WHERE id = ?', [id]);
    if (!inquiry || inquiry.status !== 'draft') {
      throw new Error('Cannot edit inquiry that has been sent');
    }
    
    const result = await db.runAsync(
      'UPDATE inquiries SET title = ?, question = ?, category = ? WHERE id = ? AND status = ?',
      [title, question, category, id, 'draft']
    );
    
    console.log(`✅ Updated inquiry ${id}, rows affected: ${result.changes}`);
    return result.changes > 0;
  } catch (error) {
    console.error('❌ Error updating inquiry:', error);
    throw error;
  }
};

// DELETE - Remove inquiry (only if status is 'draft')
export const deleteInquiry = async (id) => {
  try {
    await ensureDbReady();
    
    const result = await db.runAsync('DELETE FROM inquiries WHERE id = ? AND status = ?', [id, 'draft']);
    console.log(`✅ Deleted inquiry ${id}, rows affected: ${result.changes}`);
    return result.changes > 0;
  } catch (error) {
    console.error('❌ Error deleting inquiry:', error);
    throw error;
  }
};

// SEND - Mark inquiry as sent (changes status from 'draft' to 'sent')
export const sendInquiry = async (id) => {
  try {
    await ensureDbReady();
    
    const result = await db.runAsync(
      'UPDATE inquiries SET status = ?, sent_at = ? WHERE id = ? AND status = ?',
      ['sent', new Date().toISOString(), id, 'draft']
    );
    
    console.log(`✅ Sent inquiry ${id}, rows affected: ${result.changes}`);
    return result.changes > 0;
  } catch (error) {
    console.error('❌ Error sending inquiry:', error);
    throw error;
  }
};

// RESPOND - Add response to inquiry (changes status from 'sent' to 'answered')
export const respondToInquiry = async (id, response) => {
  try {
    await ensureDbReady();
    
    const result = await db.runAsync(
      'UPDATE inquiries SET response = ?, status = ?, responded_at = ? WHERE id = ? AND status = ?',
      [response, 'answered', new Date().toISOString(), id, 'sent']
    );
    
    console.log(`✅ Responded to inquiry ${id}, rows affected: ${result.changes}`);
    return result.changes > 0;
  } catch (error) {
    console.error('❌ Error responding to inquiry:', error);
    throw error;
  }
};

// GET SENT INQUIRIES - Get all inquiries that need responses or have been answered
export const getSentInquiries = async () => {
  try {
    await ensureDbReady();
    
    const inquiries = await db.getAllAsync(
      'SELECT * FROM inquiries WHERE status IN (?, ?) ORDER BY CASE WHEN status = ? THEN 0 ELSE 1 END, sent_at DESC', 
      ['sent', 'answered', 'sent']
    );
    console.log(`✅ Retrieved ${inquiries.length} sent and answered inquiries`);
    return inquiries;
  } catch (error) {
    console.error('❌ Error getting sent inquiries:', error);
    return [];
  }
};