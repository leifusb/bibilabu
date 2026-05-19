async function getSpots(page = 1, pageSize = 10) {
  const start = (page - 1) * pageSize;
  const end = start + pageSize - 1;
  const { data, error } = await supabase
    .from('spots')
    .select('*')
    .range(start, end)
    .order('created_at', { ascending: false });
  if (error) { console.error('获取景点失败:', error); return []; }
  return data || [];
}

async function searchSpots(keyword) {
  const { data, error } = await supabase
    .from('spots')
    .select('*')
    .or(`name.ilike.%${keyword}%,location.ilike.%${keyword}%`);
  if (error) { console.error('搜索失败:', error); return []; }
  return data || [];
}

async function getSpotDetail(spotId) {
  const { data, error } = await supabase
    .from('spots')
    .select('*')
    .eq('id', spotId)
    .single();
  if (error) { console.error('获取详情失败:', error); return null; }
  return data;
}

async function toggleFavorite(spotId) {
  const user = await getCurrentUser();
  if (!user) { alert('请先登录'); return false; }
  if (isGuestMode) { alert('游客模式无法收藏，请登录后使用'); return false; }

  const { data: existing } = await supabase
    .from('favorites')
    .select('id')
    .eq('user_id', user.id)
    .eq('spot_id', spotId)
    .single();

  if (existing) {
    await supabase.from('favorites').delete().eq('id', existing.id);
    return false;
  } else {
    await supabase.from('favorites').insert({ user_id: user.id, spot_id: spotId });
    return true;
  }
}

async function getFavorites() {
  const user = await getCurrentUser();
  if (!user || isGuestMode) return [];
  const { data, error } = await supabase
    .from('favorites')
    .select('spots(*)')
    .eq('user_id', user.id);
  if (error) { console.error('获取收藏失败:', error); return []; }
  return data ? data.map(item => item.spots).filter(Boolean) : [];
}

async function addFootprint(footprintData) {
  const user = await getCurrentUser();
  if (!user || isGuestMode) { alert('请先登录'); return; }
  const { error } = await supabase.from('footprints').insert({
    user_id: user.id,
    ...footprintData
  });
  if (error) { console.error('添加足迹失败:', error); alert('添加失败，请稍后重试'); }
}

async function getMyFootprints() {
  const user = await getCurrentUser();
  if (!user || isGuestMode) return [];
  const { data, error } = await supabase
    .from('footprints')
    .select('*, spots(*)')
    .eq('user_id', user.id)
    .order('visit_date', { ascending: false });
  if (error) { console.error('获取足迹失败:', error); return []; }
  return data || [];
}

async function getProfile() {
  const user = await getCurrentUser();
  if (!user) return null;
  if (isGuestMode) return {
    id: user.id,
    username: '游客用户',
    bio: '体验中，登录后解锁完整功能',
    avatar_url: null
  };
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();
  if (error) { console.error('获取资料失败:', error); return null; }
  return data;
}

async function updateProfile(profileData) {
  const user = await getCurrentUser();
  if (!user || isGuestMode) { alert('请先登录'); return; }
  const { error } = await supabase
    .from('profiles')
    .update(profileData)
    .eq('id', user.id);
  if (error) { console.error('更新资料失败:', error); alert('更新失败'); }
}

async function uploadImage(file, bucket = 'avatars') {
  const user = await getCurrentUser();
  if (!user || isGuestMode) { alert('请先登录'); return null; }
  const fileName = `${user.id}/${Date.now()}_${file.name}`;
  const { error } = await supabase.storage.from(bucket).upload(fileName, file);
  if (error) { console.error('上传失败:', error); alert('上传失败'); return null; }
  const { data: { publicUrl } } = supabase.storage.from(bucket).getPublicUrl(fileName);
  return publicUrl;
}

async function submitFeedback(content) {
  const user = await getCurrentUser();
  if (!user || isGuestMode) { alert('请先登录'); return; }
  const { error } = await supabase.from('feedback').insert({
    user_id: user.id,
    content
  });
  if (error) { console.error('提交反馈失败:', error); alert('提交失败'); }
}