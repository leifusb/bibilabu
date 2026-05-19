class Router {
  constructor() {
    this.routes = {};
    this.currentRoute = null;
    window.addEventListener('hashchange', () => this.handleRoute());
  }

  addRoute(path, pageLoader) {
    this.routes[path] = pageLoader;
  }

  async handleRoute() {
    const hash = window.location.hash.slice(1) || '/login';
    const [path, query] = hash.split('?');
    const publicPaths = ['/login', '/register', '/forgot-password'];
    if (!publicPaths.includes(path)) {
      const user = await getCurrentUser();
      if (!user) {
        this.navigate('/login');
        return;
      }
    }
    if (this.routes[path]) {
      this.currentRoute = path;
      const queryParams = new URLSearchParams(query || '');
      await this.routes[path](queryParams);
    } else {
      this.navigate('/home');
    }
  }

  navigate(path) {
    window.location.hash = path;
  }
}

const router = new Router();

async function loadPage(pageName) {
  try {
    const response = await fetch(`pages/${pageName}.html`);
    if (!response.ok) throw new Error(`页面 ${pageName} 加载失败`);
    const html = await response.text();
    document.getElementById('app').innerHTML = html;
  } catch (e) {
    console.error(e);
    document.getElementById('app').innerHTML = `
      <div class="page-container" style="text-align:center;margin-top:100px;">
        <h2>页面加载失败</h2>
        <p style="color:#7F8C8D;margin-top:16px;">请检查网络连接后重试</p>
        <button onclick="router.navigate('/home')" class="btn-primary" style="margin-top:20px;">返回首页</button>
      </div>`;
  }
}