const { createClient } = supabase;

// Replace this
const SUPABASE_URL = "https://duahcbfbatgfysalthor.supabase.co";
// Replace this
const SUPABASE_KEY = "sb_publishable_cRFs7ZLmw0-N--yqV63tig_gNxFoDaR";

const supabaseClient = createClient(SUPABASE_URL, SUPABASE_KEY);