import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const SUPABASE_URL = 'https://cgjmqzqfdfknontdwhcj.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_tua5qYLBxzo4IpeGmvRKCg_8mLUcrJp';

window.supabaseClient = createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY
);
