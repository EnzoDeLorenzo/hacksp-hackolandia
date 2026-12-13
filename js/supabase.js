
const SUPABASE_URL = "https://podflmhcpfkfvbykqehh.supabase.co";
const SUPABASE_KEY = "sb_publishable_VubDgzH9wxAW9NSXEKhdsA_pMyi2-EQ";

window.supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);
