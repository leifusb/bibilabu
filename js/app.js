// 页面路由注册与功能实现

router.addRoute('/login', async () => {
  await loadPage('login');
  document.getElementById('sendCodeBtn').addEventListener('click', async () => {
    const email = document.getElementById('emailInput').value;
    if (!email) return alert('请输入邮箱地址');
    try {
      await window.sendVerificationCode(email);
      alert('验证码已发送至您的邮箱！');
    } catch (e) { alert('发送失败：' + e.message); }
  });
  document.getElementById('loginBtn').addEventListener('click', async () => {
    const email = document.getElementById('emailInput').value;
    const code = document.getElementById('codeInput').value;
    if (!email || !code) return alert('请输入邮箱和验证码');
    try {
      await window.verifyOtp(email, code);
      router.navigate('/home');
    } catch (e) { alert('登录失败：' + e.message); }
  });
  document.getElementById('guestLoginBtn').addEventListener('click', () => window.guestLogin());
});

router.addRoute('/register', async () => {
  await loadPage('register');
  document.getElementById('sendCodeBtn').addEventListener('click', async () => {
    const email = document.getElementById('emailInput').value;
    if (!email) return alert('请输入邮箱地址');
    try {
      await window.sendVerificationCode(email);
      alert('验证码已发送！');
    } catch (e) { alert('发送失败：' + e.message); }
  });
  document.getElementById('registerBtn').addEventListener('click', async () => {
    const email = document.getElementById('emailInput').value;
    const code = document.getElementById('codeInput').value;
    if (!email || !code) return alert('请输入邮箱和验证码');
    try {
      await window.verifyOtp(email, code);
      router.navigate('/home');
    } catch (e) { alert('注册失败：' + e.message); }
  });
});

router.addRoute('/forgot-password', async () => {
  await loadPage('forgot-password');
  document.getElementById('sendCodeBtn').addEventListener('click', async () => {
    const email = document.getElementById('emailInput').value;
    if (!email) return alert('请输入邮箱地址');
    try {
      await window.sendVerificationCode(email);
      alert('验证码已发送！');
    } catch (e) { alert('发送失败：' + e.message); }
  });
  document.getElementById('resetBtn').addEventListener('click', async () => {
    const email = document.getElementById('emailInput').value;
    const code = document.getElementById('codeInput').value;
    const newPassword = document.getElementById('newPasswordInput').value;
    if (!email || !code || !newPassword) return alert('请填写完整信息');
    if (newPassword.length < 6) return alert('密码长度至少6位');
    try {
      await window.verifyOtp(email, code);
      await window.resetPassword(newPassword);
      alert('密码重置成功！请使用新密码登录');
      router.navigate('/login');
    } catch (e) { alert('重置失败：' + e.message); }
  });
});

router.addRoute('/home', async () => {
  await loadPage('home');
  const spots = await getSpots();
  const container = document.getElementById('spotsList');
  if (spots.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
        <p>还没有景点数据</p>
        <p class="hint">请先在 Supabase 的 spots 表中添加一些景点吧</p>
      </div>`;
  } else {
    container.innerHTML = spots.map(spot => `
      <div class="card" onclick="router.navigate('/spot-detail?id=${spot.id}')" style="cursor:pointer;">
        <img src="${spot.image_url || 'https://via.placeholder.com/400x200'}" alt="${spot.name}" style="width:100%;height:180px;object-fit:cover;border-radius:12px;margin-bottom:12px;">
        <h3 style="margin-bottom:8px;">${spot.name}</h3>
        <p style="color:#7F8C8D;font-size:14px;">${spot.location || '未知地点'}</p>
      </div>
    `).join('');
  }
});

router.addRoute('/spot-detail', async (query) => {
  await loadPage('spot-detail');
  const spotId = query.get('id');
  if (!spotId) { alert('景点ID不存在'); router.navigate('/home'); return; }
  const spot = await getSpotDetail(spotId);
  if (!spot) { alert('景点不存在'); router.navigate('/home'); return; }
  document.getElementById('spotName').textContent = spot.name;
  document.getElementById('spotImage').src = spot.image_url || 'https://via.placeholder.com/400x250';
  document.getElementById('spotLocation').textContent = spot.location || '未知地点';
  document.getElementById('spotDescription').textContent = spot.description || '暂无描述';
  document.getElementById('favoriteBtn').addEventListener('click', async () => {
    const isFav = await toggleFavorite(spotId);
    alert(isFav ? '已收藏！' : '已取消收藏');
  });
});

router.addRoute('/search', async () => {
  await loadPage('search');
  document.getElementById('searchBtn').addEventListener('click', async () => {
    const keyword = document.getElementById('searchInput').value.trim();
    if (!keyword) return alert('请输入搜索关键词');
    const results = await searchSpots(keyword);
    const container = document.getElementById('searchResults');
    if (results.length === 0) {
      container.innerHTML = '<div class="empty-state"><p>未找到相关景点</p></div>';
      return;
    }
    container.innerHTML = results.map(spot => `
      <div class="card" onclick="router.navigate('/spot-detail?id=${spot.id}')" style="cursor:pointer;">
        <img src="${spot.image_url || 'https://via.placeholder.com/400x200'}" alt="${spot.name}" style="width:100%;height:180px;object-fit:cover;border-radius:12px;margin-bottom:12px;">
        <h3>${spot.name}</h3><p style="color:#7F8C8D;">${spot.location || ''}</p>
      </div>
    `).join('');
  });
});

router.addRoute('/profile', async () => {
  await loadPage('profile');
  const profile = await getProfile();
  if (profile) {
    document.getElementById('username').textContent = profile.username || '旅行者';
    document.getElementById('bio').textContent = profile.bio || '';
    if (profile.avatar_url) document.getElementById('avatar').src = profile.avatar_url;
  }
});

router.addRoute('/edit-profile', async () => {
  await loadPage('edit-profile');
  const profile = await getProfile();
  if (profile) {
    document.getElementById('usernameInput').value = profile.username || '';
    document.getElementById('bioInput').value = profile.bio || '';
    if (profile.avatar_url) document.getElementById('avatarPreview').src = profile.avatar_url;
  }
  document.getElementById('uploadAvatarBtn').addEventListener('click', () => document.getElementById('avatarInput').click());
  document.getElementById('avatarInput').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => document.getElementById('avatarPreview').src = e.target.result;
    reader.readAsDataURL(file);
    const url = await uploadImage(file);
    if (url) await updateProfile({ avatar_url: url });
  });
  document.getElementById('saveBtn').addEventListener('click', async () => {
    const username = document.getElementById('usernameInput').value.trim();
    const bio = document.getElementById('bioInput').value.trim();
    if (!username) return alert('用户名不能为空');
    await updateProfile({ username, bio });
    alert('资料修改成功！');
    router.navigate('/profile');
  });
});

router.addRoute('/my-footprints', async () => {
  await loadPage('my-footprints');
  const footprints = await getMyFootprints();
  const container = document.getElementById('footprintsList');
  if (footprints.length === 0) {
    container.innerHTML = '<div class="empty-state"><p>还没有足迹，快去添加吧！</p></div>';
  } else {
    container.innerHTML = footprints.map(fp => `
      <div class="card">
        <div style="display:flex;gap:16px;">
          <img src="${fp.spots?.image_url || 'https://via.placeholder.com/80'}" style="width:80px;height:80px;object-fit:cover;border-radius:8px;">
          <div>
            <h3>${fp.spots?.name || '未知景点'}</h3>
            <p style="color:#7F8C8D;">${fp.visit_date || ''}</p>
            <p>${fp.note || ''}</p>
          </div>
        </div>
      </div>
    `).join('');
  }

  const spots = await getSpots(1, 100);
  const select = document.getElementById('spotSelect');
  select.innerHTML = '<option value="">请选择景点</option>';
  spots.forEach(spot => {
    const opt = document.createElement('option');
    opt.value = spot.id;
    opt.textContent = spot.name;
    select.appendChild(opt);
  });

  document.getElementById('addFootprintBtn').addEventListener('click', () => {
    document.getElementById('addFootprintModal').style.display = 'flex';
  });
  document.getElementById('closeModalBtn').addEventListener('click', () => {
    document.getElementById('addFootprintModal').style.display = 'none';
  });
  document.getElementById('submitFootprintBtn').addEventListener('click', async () => {
    const spotId = document.getElementById('spotSelect').value;
    const visitDate = document.getElementById('visitDateInput').value;
    const note = document.getElementById('footprintNote').value;
    if (!spotId || !visitDate) return alert('请选择景点和日期');
    await addFootprint({ spot_id: spotId, visit_date: visitDate, note });
    alert('添加成功！');
    document.getElementById('addFootprintModal').style.display = 'none';
    router.handleRoute();
  });
});

router.addRoute('/favorites', async () => {
  await loadPage('favorites');
  const favorites = await getFavorites();
  const container = document.getElementById('favoritesList');
  if (favorites.length === 0) {
    container.innerHTML = '<div class="empty-state"><p>还没有收藏任何景点</p></div>';
  } else {
    container.innerHTML = favorites.map(spot => `
      <div class="card" onclick="router.navigate('/spot-detail?id=${spot.id}')" style="cursor:pointer;">
        <img src="${spot.image_url || 'https://via.placeholder.com/400x200'}" style="width:100%;height:180px;object-fit:cover;border-radius:12px;margin-bottom:12px;">
        <h3>${spot.name}</h3><p style="color:#7F8C8D;">${spot.location || ''}</p>
      </div>
    `).join('');
  }
});

router.addRoute('/settings', async () => {
  await loadPage('settings');
  const toggle = document.getElementById('darkModeToggle');
  if (localStorage.getItem('darkMode') === 'true') {
    toggle.checked = true;
    document.body.classList.add('dark-mode');
  }
  toggle.addEventListener('change', () => {
    if (toggle.checked) {
      document.body.classList.add('dark-mode');
      localStorage.setItem('darkMode', 'true');
    } else {
      document.body.classList.remove('dark-mode');
      localStorage.setItem('darkMode', 'false');
    }
  });
});

router.addRoute('/feedback', async () => {
  await loadPage('feedback');
  document.getElementById('submitFeedbackBtn').addEventListener('click', async () => {
    const content = document.getElementById('feedbackContent').value.trim();
    if (!content) return alert('请输入反馈内容');
    await submitFeedback(content);
    alert('反馈提交成功，感谢您的建议！');
    router.navigate('/settings');
  });
});

router.addRoute('/earth', async () => await loadPage('earth'));
router.addRoute('/terms', async () => await loadPage('terms'));
router.addRoute('/privacy', async () => await loadPage('privacy'));

window.clearCache = function() {
  if (confirm('确定要清除所有缓存吗？')) {
    localStorage.clear();
    sessionStorage.clear();
    alert('缓存已清除');
    router.navigate('/home');
  }
};

if (localStorage.getItem('darkMode') === 'true') {
  document.body.classList.add('dark-mode');
}

router.handleRoute();