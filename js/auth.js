let isGuestMode = false;

window.guestLogin = function() {
  isGuestMode = true;
  window.guestUser = {
    id: 'guest_' + Math.random().toString(36).substr(2, 9),
    email: 'guest@example.com',
    user_metadata: { username: '游客用户' }
  };
  router.navigate('/home');
};

async function getCurrentUser() {
  if (isGuestMode) return window.guestUser;
  try {
    const { data: { user } } = await supabase.auth.getUser();
    return user;
  } catch (e) {
    return null;
  }
}

window.sendVerificationCode = async function(email) {
  if (isGuestMode) return;
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: { shouldCreateUser: true }
  });
  if (error) throw error;
};

window.verifyOtp = async function(email, token) {
  if (isGuestMode) return window.guestUser;
  const { data, error } = await supabase.auth.verifyOtp({
    email,
    token,
    type: 'email'
  });
  if (error) throw error;
  if (data.user) await createProfileIfNotExists(data.user.id);
  return data.user;
};

async function createProfileIfNotExists(userId) {
  if (isGuestMode) return;
  const { data } = await supabase.from('profiles').select('id').eq('id', userId).single();
  if (!data) {
    await supabase.from('profiles').insert({
      id: userId,
      username: '旅行者' + Math.floor(Math.random() * 10000)
    });
  }
}

window.logout = async function() {
  isGuestMode = false;
  window.guestUser = null;
  try { await supabase.auth.signOut(); } catch (e) {}
  router.navigate('/login');
};

window.resetPassword = async function(newPassword) {
  if (isGuestMode) {
    alert('游客模式无法重置密码');
    return;
  }
  const { error } = await supabase.auth.updateUser({ password: newPassword });
  if (error) throw error;
};