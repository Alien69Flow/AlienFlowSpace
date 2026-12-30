import { createClient } from '@supabase/supabase-js';
import type { Database } from './types';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_PUBLISHABLE_KEY =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  import.meta.env.VITE_SUPABASE_ANON_KEY;

// supabase-js throws at import time when the URL is empty, which would take
// down every page that transitively imports this module (home + contact).
// A placeholder keeps rendering alive; queries then fail inside the
// component's try/catch and the form shows its own error message instead.
const placeholderUrl = 'https://placeholder.supabase.co';
const placeholderKey = 'placeholder-anon-key';

export const supabase = createClient<Database>(
  SUPABASE_URL || placeholderUrl,
  SUPABASE_PUBLISHABLE_KEY || placeholderKey,
  {
    auth: {
      storage: localStorage,
      persistSession: true,
      autoRefreshToken: true,
    },
  }
);
