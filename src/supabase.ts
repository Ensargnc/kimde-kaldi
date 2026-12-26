import { createClient } from '@supabase/supabase-js'

// Bu anahtar herkese açık olabilir, sitede zaten görünür.
// Kimin neyi yapabileceğine veritabanındaki kurallar karar veriyor.
export const supabase = createClient(
  'https://tssmqwhksmfwzltciiyx.supabase.co',
  'sb_publishable_IwLvXFcl9EG_nCpscY3B5g_Y9BKRw56',
)
