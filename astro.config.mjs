// @ts-check
import { defineConfig } from 'astro/config';
import { loadEnv } from 'vite';

const env = loadEnv(process.env.NODE_ENV || 'development', process.cwd(), '');

// https://astro.build/config
export default defineConfig({
  vite: {
    define: {
      'import.meta.env.PUBLIC_SUPABASE_URL': JSON.stringify(env.PUBLIC_SUPABASE_URL || env.SUPABASE_URL || ''),
      'import.meta.env.PUBLIC_SUPABASE_ANON_KEY': JSON.stringify(env.PUBLIC_SUPABASE_ANON_KEY || env.PUBLIC_SUPABASE_KEY || env.SUPABASE_KEY || ''),
      'import.meta.env.SUPABASE_URL': JSON.stringify(env.PUBLIC_SUPABASE_URL || env.SUPABASE_URL || ''),
      'import.meta.env.SUPABASE_KEY': JSON.stringify(env.PUBLIC_SUPABASE_ANON_KEY || env.PUBLIC_SUPABASE_KEY || env.SUPABASE_KEY || ''),
    }
  }
});
