import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://cbhiglxmzicflimvwbzz.supabase.co';

const supabaseKey = 'sb_publishable_eXq7xFhSDxxGLb_ZX5tLYw_DhUgV8GV';

export const supabase = createClient(supabaseUrl, supabaseKey);
