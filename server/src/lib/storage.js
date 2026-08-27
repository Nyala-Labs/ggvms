import { createClient } from '@supabase/supabase-js';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const UPLOADS_DIR = path.join(__dirname, '../../uploads');

const hasSupabase = process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_KEY;
const supabase = hasSupabase
  ? createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY)
  : null;

/**
 * Upload a file buffer. Uses Supabase Storage when configured,
 * otherwise falls back to saving locally under server/uploads
 * (served at /uploads via express.static).
 *
 * Returns a public URL string.
 */
export async function uploadFile(buffer, { folder = 'avatars', filename }) {
  const safeName = filename.replace(/[^a-zA-Z0-9._-]/g, '_');
  const key = `${folder}/${Date.now()}-${safeName}`;

  if (supabase) {
    const { error } = await supabase.storage.from('gg-vms').upload(key, buffer, {
      contentType: 'application/octet-stream',
      upsert: true,
    });
    if (!error) {
      const { data } = supabase.storage.from('gg-vms').getPublicUrl(key);
      return data.publicUrl;
    }
    // eslint-disable-next-line no-console
    console.error('[storage] Supabase upload failed, falling back to local:', error.message);
  }

  fs.mkdirSync(path.join(UPLOADS_DIR, folder), { recursive: true });
  const localName = path.basename(key);
  fs.writeFileSync(path.join(UPLOADS_DIR, folder, localName), buffer);
  return `/uploads/${folder}/${localName}`;
}
