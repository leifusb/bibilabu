// 替换成你自己的项目信息！
const SUPABASE_URL = "https://rsmmnyfaziwfmfswekqg.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJzbW1ueWZheml3Zm1mc3dla3FnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ4OTgyNDgsImV4cCI6MjA5MDQ3NDI0OH0.IheRVoDym9T1T7JJFUdjZagbpsNGEK8qDklOvG--xcE";

// 初始化 Supabase 客户端，挂载到 window 全局
window.supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// 兼容旧代码的全局变量
const supabase = window.supabaseClient;