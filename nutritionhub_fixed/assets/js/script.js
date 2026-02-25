/* =======================================
   NutritionHub - Main JavaScript
   User Auth + Profile System
   ======================================= */

/* =======================================
   USER STORAGE HELPERS
   ======================================= */
const NH = {
  // Get all registered users
  getUsers: function () {
    return JSON.parse(localStorage.getItem('nh_users') || '[]');
  },

  // Save users array
  saveUsers: function (users) {
    localStorage.setItem('nh_users', JSON.stringify(users));
  },

  // Get currently logged-in user
  getCurrentUser: function () {
    const email = localStorage.getItem('nh_current_user');
    if (!email) return null;
    const users = this.getUsers();
    return users.find(u => u.email === email) || null;
  },

  // Set current logged-in user
  setCurrentUser: function (email) {
    localStorage.setItem('nh_current_user', email);
  },

  // Update a user's data
  updateUser: function (updatedUser) {
    const users = this.getUsers();
    const idx = users.findIndex(u => u.email === updatedUser.email);
    if (idx > -1) {
      users[idx] = updatedUser;
      this.saveUsers(users);
      return true;
    }
    return false;
  },

  // Logout
  logout: function () {
    localStorage.removeItem('nh_current_user');
  },

  // Register new user
  register: function (name, email, password) {
    const users = this.getUsers();
    if (users.find(u => u.email === email)) {
      return { ok: false, msg: 'An account with this email already exists.' };
    }
    const newUser = {
      name: name,
      email: email,
      password: password,
      joined: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
      avatar: '',
      goals: { calories: 2500, protein: 180, carbs: 250, fats: 80 },
      todayLog: { calories: 0, protein: 0, carbs: 0, fats: 0 }
    };
    users.push(newUser);
    this.saveUsers(users);
    return { ok: true };
  },

  // Login
  login: function (email, password) {
    const users = this.getUsers();
    const user = users.find(u => u.email === email && u.password === password);
    if (user) {
      this.setCurrentUser(email);
      return { ok: true, user: user };
    }
    return { ok: false, msg: 'Invalid email or password. Please try again.' };
  },

  // Get initials for avatar fallback
  getInitials: function (name) {
    if (!name) return '?';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  }
};

/* =======================================
   NAVBAR COMPONENT
   ======================================= */
function renderNavbar(activePage) {
  activePage = activePage || document.body.dataset.page || '';
  const container = document.getElementById('navbar-container');
  if (!container) return;

  const user = NH.getCurrentUser();

  let userSection = '';
  if (user) {
    const initials = NH.getInitials(user.name);
    const avatarHtml = user.avatar
      ? `<div class="nav-user-avatar"><img src="${user.avatar}" alt="${user.name}"></div>`
      : `<div class="nav-user-avatar" style="font-size:0.72rem;">${initials}</div>`;

    userSection = `
      <div class="dropdown">
        <button class="nav-user-btn dropdown-toggle" data-bs-toggle="dropdown" aria-expanded="false">
          ${avatarHtml}
          <span>${user.name.split(' ')[0]}</span>
        </button>
        <ul class="dropdown-menu dropdown-menu-end" style="min-width:200px;">
          <li><a class="dropdown-item" href="dashboard.html">📊 Dashboard</a></li>
          <li><a class="dropdown-item" href="profile.html">👤 My Profile</a></li>
          <li><hr class="dropdown-divider"></li>
          <li><a class="dropdown-item" href="#" onclick="doLogout()" style="color:#e05c5c;">🚪 Logout</a></li>
        </ul>
      </div>`;
  } else {
    userSection = `
      <a href="login.html" class="btn-outline-custom" style="font-size:0.84rem;padding:0.42rem 1rem;">Login</a>
      <a href="register.html" class="btn-primary-custom" style="font-size:0.84rem;padding:0.42rem 1rem;">Sign Up Free</a>`;
  }

  container.innerHTML = `
    <nav class="navbar navbar-expand-lg">
      <div class="container">
        <a class="navbar-brand" href="index.html">
          <span class="logo-icon">🌿</span>NutritionHub
        </a>
        <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navMenu" aria-controls="navMenu" aria-expanded="false" aria-label="Toggle navigation">
          <span class="navbar-toggler-icon"></span>
        </button>
        <div class="collapse navbar-collapse" id="navMenu">
          <ul class="navbar-nav mx-auto gap-1">
            <li class="nav-item">
              <a class="nav-link ${activePage === 'home' ? 'active' : ''}" href="index.html">Home</a>
            </li>
            <li class="nav-item dropdown">
              <a class="nav-link dropdown-toggle ${activePage === 'calculators' ? 'active' : ''}" href="#" data-bs-toggle="dropdown">Nutrition Calculators</a>
              <ul class="dropdown-menu">
                <li><a class="dropdown-item" href="bmi.html">BMI Calculator <span>›</span></a></li>
                <li><a class="dropdown-item" href="calorie.html">Calorie Calculator <span>›</span></a></li>
                <li><a class="dropdown-item" href="macro.html">Macro Calculator <span>›</span></a></li>
                <li><a class="dropdown-item" href="protein.html">Protein Calculator <span>›</span></a></li>
                <li><a class="dropdown-item" href="carb.html">Carb Calculator <span>›</span></a></li>
                <li><a class="dropdown-item" href="bodyfat.html">Body Fat Calculator <span>›</span></a></li>
                <li><a class="dropdown-item" href="idealweight.html">Ideal Weight Calculator <span>›</span></a></li>
                <li><a class="dropdown-item" href="bmr.html">BMR Calculator <span>›</span></a></li>
                <li><a class="dropdown-item" href="water.html">Water Intake Calculator <span>›</span></a></li>
              </ul>
            </li>
            <li class="nav-item">
              <a class="nav-link ${activePage === 'recipes' ? 'active' : ''}" href="recipes.html">Recipes</a>
            </li>
            <li class="nav-item">
              <a class="nav-link ${activePage === 'tips' ? 'active' : ''}" href="health-tips.html">Health Tips</a>
            </li>
            <li class="nav-item">
              <a class="nav-link ${activePage === 'about' ? 'active' : ''}" href="about.html">About</a>
            </li>
          </ul>
          <div class="d-flex gap-2 mt-2 mt-lg-0 align-items-center">
            ${userSection}
          </div>
        </div>
      </div>
    </nav>`;
}

/* =======================================
   FOOTER COMPONENT
   ======================================= */
function renderFooter() {
  const container = document.getElementById('footer-container');
  if (!container) return;
  container.innerHTML = `
    <footer>
      <div class="container">
        <div class="row g-4">
          <div class="col-lg-4">
            <div class="footer-brand"><span class="logo-icon">🌿</span>NutritionHub</div>
            <p>Your go-to source for personalized nutrition advice and health tips. Use our calculators, explore recipes, and improve your health today.</p>
            <div class="social-links">
              <a href="#" class="social-link" aria-label="Twitter">𝕏</a>
              <a href="#" class="social-link" aria-label="LinkedIn">in</a>
              <a href="#" class="social-link" aria-label="Facebook">f</a>
              <a href="#" class="social-link" aria-label="YouTube">▶</a>
            </div>
          </div>
          <div class="col-6 col-lg-2">
            <h6>Calculators</h6>
            <ul>
              <li><a href="bmi.html">BMI Calculator</a></li>
              <li><a href="calorie.html">Calorie Calculator</a></li>
              <li><a href="macro.html">Macro Calculator</a></li>
              <li><a href="bodyfat.html">Body Fat</a></li>
              <li><a href="water.html">Water Intake</a></li>
            </ul>
          </div>
          <div class="col-6 col-lg-2">
            <h6>Pages</h6>
            <ul>
              <li><a href="index.html">Home</a></li>
              <li><a href="recipes.html">Recipes</a></li>
              <li><a href="health-tips.html">Health Tips</a></li>
              <li><a href="about.html">About</a></li>
              <li><a href="dashboard.html">Dashboard</a></li>
            </ul>
          </div>
          <div class="col-6 col-lg-2">
            <h6>Legal</h6>
            <ul>
              <li><a href="#">Privacy Policy</a></li>
              <li><a href="#">Terms of Use</a></li>
              <li><a href="#">Disclaimer</a></li>
              <li><a href="#">Cookie Policy</a></li>
            </ul>
          </div>
          <div class="col-6 col-lg-2">
            <h6>Account</h6>
            <ul>
              <li><a href="login.html">Login</a></li>
              <li><a href="register.html">Register</a></li>
              <li><a href="dashboard.html">Dashboard</a></li>
              <li><a href="profile.html">My Profile</a></li>
            </ul>
          </div>
        </div>
        <hr>
        <div class="d-flex flex-wrap justify-content-between align-items-center footer-bottom gap-2">
          <span>© 2025 NutritionHub. All rights reserved.</span>
          <span>Made with 💚 for a healthier world</span>
        </div>
      </div>
    </footer>`;
}

/* =======================================
   LOGOUT
   ======================================= */
function doLogout() {
  NH.logout();
  showToast('✓', 'Logged out successfully!');
  setTimeout(function () { window.location.href = 'index.html'; }, 800);
}

/* =======================================
   LOGIN HANDLER
   ======================================= */
function handleLogin(e) {
  e.preventDefault();
  const email = document.getElementById('login-email').value.trim();
  const pass = document.getElementById('login-pass').value;
  const errEl = document.getElementById('login-error');

  if (!email || !pass) {
    showFieldError(errEl, 'Please fill in all fields.');
    return;
  }

  const result = NH.login(email, pass);
  if (result.ok) {
    showToast('✓', 'Welcome back, ' + result.user.name.split(' ')[0] + '!');
    setTimeout(function () { window.location.href = 'dashboard.html'; }, 800);
  } else {
    showFieldError(errEl, result.msg);
  }
}

/* =======================================
   REGISTER HANDLER
   ======================================= */
function handleRegister(e) {
  e.preventDefault();
  const name = document.getElementById('reg-name').value.trim();
  const email = document.getElementById('reg-email').value.trim();
  const pass = document.getElementById('reg-pass').value;
  const confirm = document.getElementById('reg-confirm').value;
  const errEl = document.getElementById('reg-error');

  if (!name || !email || !pass || !confirm) {
    showFieldError(errEl, 'Please fill in all fields.');
    return;
  }
  if (name.length < 2) {
    showFieldError(errEl, 'Please enter your full name.');
    return;
  }
  if (pass.length < 6) {
    showFieldError(errEl, 'Password must be at least 6 characters.');
    return;
  }
  if (pass !== confirm) {
    showFieldError(errEl, 'Passwords do not match!');
    return;
  }

  const result = NH.register(name, email, pass);
  if (result.ok) {
    NH.setCurrentUser(email);
    showToast('✓', 'Account created! Welcome, ' + name.split(' ')[0] + '!');
    setTimeout(function () { window.location.href = 'dashboard.html'; }, 900);
  } else {
    showFieldError(errEl, result.msg);
  }
}

/* =======================================
   PROFILE HANDLER
   ======================================= */
function loadProfilePage() {
  const user = NH.getCurrentUser();
  if (!user) { window.location.href = 'login.html'; return; }

  const initials = NH.getInitials(user.name);

  // Avatar
  const avatarEl = document.getElementById('profile-avatar-display');
  if (avatarEl) {
    if (user.avatar) {
      avatarEl.innerHTML = '<img src="' + user.avatar + '" alt="Avatar">';
    } else {
      avatarEl.textContent = initials;
    }
  }

  // Fill fields
  setValue('prof-name', user.name);
  setValue('prof-email', user.email);
  setValue('prof-joined', user.joined);
  setValue('goal-calories', user.goals ? user.goals.calories : 2500);
  setValue('goal-protein', user.goals ? user.goals.protein : 180);
  setValue('goal-carbs', user.goals ? user.goals.carbs : 250);
  setValue('goal-fats', user.goals ? user.goals.fats : 80);
  setValue('log-calories', user.todayLog ? user.todayLog.calories : 0);
  setValue('log-protein', user.todayLog ? user.todayLog.protein : 0);
  setValue('log-carbs', user.todayLog ? user.todayLog.carbs : 0);
  setValue('log-fats', user.todayLog ? user.todayLog.fats : 0);
}

function saveProfile(e) {
  e.preventDefault();
  const user = NH.getCurrentUser();
  if (!user) return;

  const newName = document.getElementById('prof-name').value.trim();
  if (!newName) { showToast('!', 'Name cannot be empty.', true); return; }

  user.name = newName;
  user.goals = {
    calories: parseInt(document.getElementById('goal-calories').value) || 2500,
    protein: parseInt(document.getElementById('goal-protein').value) || 180,
    carbs: parseInt(document.getElementById('goal-carbs').value) || 250,
    fats: parseInt(document.getElementById('goal-fats').value) || 80
  };
  user.todayLog = {
    calories: parseInt(document.getElementById('log-calories').value) || 0,
    protein: parseInt(document.getElementById('log-protein').value) || 0,
    carbs: parseInt(document.getElementById('log-carbs').value) || 0,
    fats: parseInt(document.getElementById('log-fats').value) || 0
  };

  NH.updateUser(user);
  showToast('✓', 'Profile saved successfully!');
  // Re-render navbar with new name
  renderNavbar(document.body.dataset.page || '');
}

function handleAvatarUpload(input) {
  const file = input.files[0];
  if (!file) return;
  if (!file.type.startsWith('image/')) { showToast('!', 'Please select an image file.', true); return; }
  const reader = new FileReader();
  reader.onload = function (e) {
    const user = NH.getCurrentUser();
    if (!user) return;
    user.avatar = e.target.result;
    NH.updateUser(user);
    const avatarEl = document.getElementById('profile-avatar-display');
    if (avatarEl) avatarEl.innerHTML = '<img src="' + e.target.result + '" alt="Avatar">';
    renderNavbar(document.body.dataset.page || '');
    showToast('✓', 'Profile photo updated!');
  };
  reader.readAsDataURL(file);
}

/* =======================================
   DASHBOARD LOADER
   ======================================= */
function loadDashboard() {
  const user = NH.getCurrentUser();
  if (!user) { window.location.href = 'login.html'; return; }

  const initials = NH.getInitials(user.name);
  const log = user.todayLog || { calories: 0, protein: 0, carbs: 0, fats: 0 };
  const goals = user.goals || { calories: 2500, protein: 180, carbs: 250, fats: 80 };
  const firstName = user.name.split(' ')[0];

  // Welcome banner
  const bannerName = document.getElementById('dash-welcome-name');
  if (bannerName) bannerName.textContent = 'Welcome back, ' + firstName + '! 👋';

  const bannerAvatar = document.getElementById('dash-welcome-avatar');
  if (bannerAvatar) {
    if (user.avatar) {
      bannerAvatar.innerHTML = '<img src="' + user.avatar + '" alt="Avatar">';
    } else {
      bannerAvatar.textContent = initials;
    }
  }

  // Sidebar
  const sidebarName = document.getElementById('sidebar-name');
  if (sidebarName) sidebarName.textContent = user.name;

  const sidebarAvatar = document.getElementById('sidebar-avatar');
  if (sidebarAvatar) {
    if (user.avatar) {
      sidebarAvatar.innerHTML = '<img src="' + user.avatar + '" alt="Avatar">';
    } else {
      sidebarAvatar.textContent = initials;
    }
  }

  // Nutrition cards
  updateNutCard('cal', log.calories, goals.calories, '#2d9e6b');
  updateNutCard('pro', log.protein, goals.protein, '#4a90d9');
  updateNutCard('carb', log.carbs, goals.carbs, '#f4a836');
  updateNutCard('fat', log.fats, goals.fats, '#e05c5c');

  // Date
  const dateEl = document.getElementById('dash-date');
  if (dateEl) {
    dateEl.textContent = new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  }

  // Chart
  initDashChart(log);

  // Calculation history
  loadCalcHistory();
}

function updateNutCard(prefix, current, goal, color) {
  const valEl = document.getElementById('nut-val-' + prefix);
  const goalEl = document.getElementById('nut-goal-' + prefix);
  const barEl = document.getElementById('nut-bar-' + prefix);
  const pctEl = document.getElementById('nut-pct-' + prefix);

  if (!valEl) return;
  const pct = goal > 0 ? Math.min(Math.round((current / goal) * 100), 100) : 0;

  valEl.textContent = current.toLocaleString();
  if (goalEl) goalEl.textContent = 'Goal: ' + goal.toLocaleString();
  if (pctEl) { pctEl.textContent = pct + '% of goal'; pctEl.style.color = color; }
  if (barEl) {
    barEl.style.background = color;
    barEl.style.width = '0%';
    setTimeout(function () { barEl.style.width = pct + '%'; }, 400);
  }
}

/* =======================================
   DASHBOARD CHART (Chart.js)
   ======================================= */
function initDashChart(log) {
  const ctx = document.getElementById('nutrition-ring');
  if (!ctx) return;
  if (window.dashChart) window.dashChart.destroy();

  const data = [
    log.calories || 0,
    (log.protein || 0) * 4,
    (log.carbs || 0) * 4,
    (log.fats || 0) * 9
  ];
  const total = data.reduce(function (a, b) { return a + b; }, 0);

  window.dashChart = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: ['Calories', 'Protein', 'Carbs', 'Fats'],
      datasets: [{
        data: total > 0 ? data : [1, 1, 1, 1],
        backgroundColor: ['#2d9e6b', '#4a90d9', '#f4a836', '#e05c5c'],
        borderWidth: 0,
        hoverOffset: 8
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '72%',
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: function (ctx) { return ' ' + ctx.label + ': ' + ctx.raw + ' kcal'; }
          }
        }
      }
    }
  });

  const centerEl = document.getElementById('ring-center-val');
  if (centerEl) centerEl.textContent = (log.calories || 0).toLocaleString();
}

/* =======================================
   MACRO CHART (Chart.js)
   ======================================= */
function calcMacros() {
  const calories = parseFloat(document.getElementById('mac-calories').value);
  const goal = document.getElementById('mac-goal').value || 'balanced';

  if (!calories || calories < 500) {
    showToast('!', 'Please enter a valid calorie target (min 500).', true);
    return;
  }

  var splits = {
    balanced: [0.30, 0.40, 0.30],
    muscle:   [0.35, 0.45, 0.20],
    lose:     [0.40, 0.30, 0.30],
    keto:     [0.25, 0.05, 0.70],
    athlete:  [0.30, 0.55, 0.15]
  };
  const s = splits[goal] || splits.balanced;
  const gP = Math.round((calories * s[0]) / 4);
  const gC = Math.round((calories * s[1]) / 4);
  const gF = Math.round((calories * s[2]) / 9);
  const cP = Math.round(calories * s[0]);
  const cC = Math.round(calories * s[1]);
  const cF = Math.round(calories * s[2]);

  const goalNames = { balanced: 'Balanced', muscle: 'Build Muscle', lose: 'Lose Weight', keto: 'Ketogenic', athlete: 'Athletic' };

  const rc = document.getElementById('mac-result');
  rc.style.display = 'block';
  rc.innerHTML = `
    <div class="result-value">${Math.round(calories).toLocaleString()}</div>
    <div class="result-unit">Calories / Day</div>
    <div class="result-label">Macro Split — ${goalNames[goal] || goal}</div>
    <div class="macro-breakdown">
      <div class="macro-box"><div class="mb-val">${gP}</div><div class="mb-unit">grams</div><div class="mb-label">Protein</div><div class="mb-cal">${cP} kcal</div></div>
      <div class="macro-box"><div class="mb-val">${gC}</div><div class="mb-unit">grams</div><div class="mb-label">Carbs</div><div class="mb-cal">${cC} kcal</div></div>
      <div class="macro-box"><div class="mb-val">${gF}</div><div class="mb-unit">grams</div><div class="mb-label">Fats</div><div class="mb-cal">${cF} kcal</div></div>
    </div>`;

  if (window.macroChart) window.macroChart.destroy();
  const ctx = document.getElementById('macro-chart-canvas');
  if (ctx) {
    window.macroChart = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: ['Protein', 'Carbs', 'Fats'],
        datasets: [{
          data: [cP, cC, cF],
          backgroundColor: ['#4a90d9', '#f4a836', '#e05c5c'],
          borderWidth: 0,
          hoverOffset: 6
        }]
      },
      options: {
        responsive: true,
        cutout: '68%',
        plugins: { legend: { position: 'bottom', labels: { padding: 16, font: { size: 13, family: "'Plus Jakarta Sans', sans-serif" } } } }
      }
    });
  }
}

/* =======================================
   BMI CALCULATOR
   ======================================= */
function calcBMI() {
  const gender = (document.querySelector('.gender-btn.active') || {}).dataset && document.querySelector('.gender-btn.active').dataset.gender || 'male';
  const height = parseFloat(document.getElementById('bmi-height').value);
  const weight = parseFloat(document.getElementById('bmi-weight').value);
  const unit = document.getElementById('bmi-unit').value || 'metric';

  if (!height || !weight || height <= 0 || weight <= 0) {
    showToast('!', 'Please enter valid height and weight.', true);
    return;
  }

  var bmi;
  if (unit === 'metric') {
    bmi = weight / Math.pow(height / 100, 2);
  } else {
    bmi = (703 * weight) / Math.pow(height, 2);
  }
  bmi = Math.round(bmi * 10) / 10;

  var category, color, desc;
  if (bmi < 18.5)      { category = 'Underweight'; color = '#4a90d9'; desc = 'Below healthy weight range. Consider consulting a nutritionist.'; }
  else if (bmi < 25)   { category = 'Normal Weight'; color = '#2d9e6b'; desc = 'You are within the healthy weight range. Great job!'; }
  else if (bmi < 30)   { category = 'Overweight'; color = '#f4a836'; desc = 'Slightly above healthy range. Diet and exercise may help.'; }
  else                 { category = 'Obese'; color = '#e05c5c'; desc = 'BMI indicates obesity. Please consult a healthcare provider.'; }

  const rc = document.getElementById('bmi-result');
  rc.style.display = 'block';
  rc.style.background = 'linear-gradient(135deg, ' + color + ', ' + color + 'cc)';
  var saveBtn = makeSaveBtn('bmi', {bmi: bmi, category: category});
  rc.innerHTML = `
    <div class="result-value">${bmi}</div>
    <div class="result-unit">kg/m²  •  Body Mass Index</div>
    <div class="result-badge">${category}</div>
    <div class="result-desc">${desc}</div>${saveBtn}`;
}

/* =======================================
   CALORIE CALCULATOR (Mifflin-St Jeor)
   ======================================= */
function calcCalories() {
  const genderBtn = document.querySelector('.gender-btn.active');
  const gender = genderBtn ? genderBtn.dataset.gender : 'male';
  const age = parseFloat(document.getElementById('cal-age').value);
  const height = parseFloat(document.getElementById('cal-height').value);
  const weight = parseFloat(document.getElementById('cal-weight').value);
  const activity = parseFloat(document.getElementById('cal-activity').value) || 1.2;
  const goal = document.getElementById('cal-goal').value || 'maintain';

  if (!age || !height || !weight || age <= 0) {
    showToast('!', 'Please fill in all fields with valid values.', true);
    return;
  }

  var bmr;
  if (gender === 'male') {
    bmr = 10 * weight + 6.25 * height - 5 * age + 5;
  } else {
    bmr = 10 * weight + 6.25 * height - 5 * age - 161;
  }

  const tdee = Math.round(bmr * activity);
  var targetCal = tdee;
  var goalLabel = 'Maintain Weight';

  var adjustments = {
    lose_fast: [-750, 'Fast Loss (−0.75 kg/wk)'],
    lose:      [-500, 'Weight Loss (−0.5 kg/wk)'],
    lose_slow: [-250, 'Slow Loss (−0.25 kg/wk)'],
    maintain:  [0,    'Maintain Weight'],
    gain_slow: [250,  'Slow Gain (+0.25 kg/wk)'],
    gain:      [500,  'Muscle Gain (+0.5 kg/wk)']
  };

  if (adjustments[goal]) {
    targetCal = tdee + adjustments[goal][0];
    goalLabel = adjustments[goal][1];
  }

  targetCal = Math.max(targetCal, 1200);

  const rc = document.getElementById('cal-result');
  rc.style.display = 'block';
  rc.innerHTML = `
    <div class="result-value">${targetCal.toLocaleString()}</div>
    <div class="result-unit">Calories / Day</div>
    <div class="result-label">${goalLabel}</div>
    <div class="result-badge">BMR: ${Math.round(bmr)} kcal &nbsp;•&nbsp; TDEE: ${tdee} kcal</div>
    <div class="result-desc">Your Basal Metabolic Rate is ${Math.round(bmr)} kcal. Total Daily Energy Expenditure is ${tdee} kcal.</div>`;

  const saveBtn2 = makeSaveBtn('calorie', {bmr: Math.round(bmr), tdee: tdee, target: targetCal, goal: goalLabel});
  rc.innerHTML += saveBtn2;
  const tbl = document.getElementById('cal-table');
  if (tbl) {
    tbl.style.display = 'block';
    setText('ct-bmr', Math.round(bmr) + ' kcal');
    setText('ct-tdee', tdee + ' kcal');
    setText('ct-target', targetCal + ' kcal');
    setText('ct-adj', (targetCal - tdee) + ' kcal');
  }
}

/* =======================================
   GENDER TOGGLE
   ======================================= */
document.addEventListener('click', function (e) {
  if (e.target.classList.contains('gender-btn')) {
    const parent = e.target.closest('.gender-toggle');
    if (parent) {
      parent.querySelectorAll('.gender-btn').forEach(function (b) { b.classList.remove('active'); });
      e.target.classList.add('active');
    }
  }
});

/* =======================================
   UNIT SWITCHER (BMI page)
   ======================================= */
function handleUnitChange() {
  const unitEl = document.getElementById('bmi-unit');
  if (!unitEl) return;
  const imperial = unitEl.value === 'imperial';
  const hLabel = document.getElementById('h-unit-label');
  const wLabel = document.getElementById('w-unit-label');
  const hInput = document.getElementById('bmi-height');
  const wInput = document.getElementById('bmi-weight');
  if (hLabel) hLabel.textContent = imperial ? '(inches)' : '(cm)';
  if (wLabel) wLabel.textContent = imperial ? '(lbs)' : '(kg)';
  if (hInput) { hInput.placeholder = imperial ? '69' : '175'; hInput.value = ''; }
  if (wInput) { wInput.placeholder = imperial ? '154' : '70'; wInput.value = ''; }
}

/* =======================================
   PASSWORD TOGGLE
   ======================================= */
function togglePass(id) {
  const inp = document.getElementById(id);
  if (!inp) return;
  inp.type = inp.type === 'password' ? 'text' : 'password';
}

/* =======================================
   RECIPE FILTER
   ======================================= */
function filterRecipes(cat, btn) {
  document.querySelectorAll('.filter-btn').forEach(function (b) { b.classList.remove('active'); });
  btn.classList.add('active');
  document.querySelectorAll('#recipes-grid [data-cat]').forEach(function (card) {
    card.style.display = (cat === 'all' || card.dataset.cat.includes(cat)) ? 'block' : 'none';
  });
}

/* =======================================
   UPDATE GOALS (Dashboard)
   ======================================= */
function updateGoals() {
  const user = NH.getCurrentUser();
  if (!user) { window.location.href = 'login.html'; return; }
  window.location.href = 'profile.html';
}

/* =======================================
   UTILITY FUNCTIONS
   ======================================= */
function showToast(icon, msg, isError) {
  const existing = document.querySelector('.toast-wrap');
  if (existing) existing.remove();

  const wrap = document.createElement('div');
  wrap.className = 'toast-wrap';
  wrap.innerHTML = '<div class="toast-msg' + (isError ? ' error' : '') + '"><span class="toast-icon">' + icon + '</span> ' + msg + '</div>';
  document.body.appendChild(wrap);
  setTimeout(function () { if (wrap.parentNode) wrap.remove(); }, 3500);
}

function showFieldError(el, msg) {
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  setTimeout(function () { el.classList.remove('show'); }, 4000);
}

function setValue(id, val) {
  const el = document.getElementById(id);
  if (el) el.value = val || '';
}

function setText(id, val) {
  const el = document.getElementById(id);
  if (el) el.textContent = val || '';
}

function scrollAnimate() {
  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll('.feature-card, .calc-list-item, .recipe-card, .tip-card').forEach(function (el) {
    el.style.opacity = '0';
    el.style.transform = 'translateY(20px)';
    el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
    observer.observe(el);
  });
}

/* =======================================
   DOM READY INIT
   ======================================= */
document.addEventListener('DOMContentLoaded', function () {
  const page = document.body.dataset.page || '';

  // Always render navbar + footer
  renderNavbar(page);
  renderFooter();

  // Page-specific init
  if (page === 'dashboard') {
    loadDashboard();
  }

  if (page === 'profile') {
    loadProfilePage();
  }

  // Attach form handlers
  const loginForm = document.getElementById('login-form');
  if (loginForm) loginForm.addEventListener('submit', handleLogin);

  const regForm = document.getElementById('reg-form');
  if (regForm) regForm.addEventListener('submit', handleRegister);

  const profForm = document.getElementById('profile-form');
  if (profForm) profForm.addEventListener('submit', saveProfile);

  const unitSel = document.getElementById('bmi-unit');
  if (unitSel) unitSel.addEventListener('change', handleUnitChange);

  // Scroll animations
  scrollAnimate();
});

/* =======================================
   PROTEIN CALCULATOR
   ======================================= */
function calcProtein() {
  const weight = parseFloat(document.getElementById('prot-weight').value);
  const activity = document.getElementById('prot-activity').value;
  const goal = document.getElementById('prot-goal').value;
  const genderBtn = document.querySelector('.gender-btn.active');
  const gender = genderBtn ? genderBtn.dataset.gender : 'male';

  if (!weight || weight <= 0) {
    showToast('!', 'Please enter a valid weight.', true);
    return;
  }

  // Base multipliers (g per kg body weight)
  var multipliers = {
    sedentary: { maintain: 0.8, lose: 1.0, muscle: 1.4, athlete: 1.2 },
    light:     { maintain: 1.0, lose: 1.2, muscle: 1.6, athlete: 1.4 },
    moderate:  { maintain: 1.2, lose: 1.4, muscle: 1.8, athlete: 1.6 },
    very:      { maintain: 1.4, lose: 1.6, muscle: 2.0, athlete: 1.9 },
    extra:     { maintain: 1.6, lose: 1.8, muscle: 2.2, athlete: 2.4 }
  };

  var act = multipliers[activity] || multipliers.moderate;
  var multiplier = act[goal] || act.maintain;
  // Small adjustment for women
  if (gender === 'female') multiplier *= 0.9;

  var minG = Math.round(weight * (multiplier - 0.1));
  var maxG = Math.round(weight * (multiplier + 0.1));
  var recG = Math.round(weight * multiplier);
  var recKcal = recG * 4;

  var goalNames = { maintain: 'Maintain Weight', lose: 'Weight Loss', muscle: 'Build Muscle', athlete: 'Athletic Performance' };
  var colors = { maintain: '#4a90d9', lose: '#f4a836', muscle: '#2d9e6b', athlete: '#e05c5c' };
  var color = colors[goal] || '#4a90d9';

  var rc = document.getElementById('protein-result');
  rc.style.display = 'block';
  rc.style.background = 'linear-gradient(135deg, ' + color + ', ' + color + 'cc)';
  rc.innerHTML = '<div class="result-value">' + recG + '</div>' +
    '<div class="result-unit">grams / day</div>' +
    '<div class="result-badge">' + goalNames[goal] + ' — ' + multiplier.toFixed(1) + ' g/kg</div>' +
    '<div class="result-desc">Recommended range: ' + minG + ' – ' + maxG + ' g/day &nbsp;•&nbsp; ~' + recKcal + ' kcal from protein</div>' +
    makeSaveBtn('protein', {grams: recG, goal: goalNames[goal]});
}

/* =======================================
   CARB CALCULATOR
   ======================================= */
function calcCarbs() {
  var calories = parseFloat(document.getElementById('carb-calories').value);
  var weight = parseFloat(document.getElementById('carb-weight').value);
  var activity = document.getElementById('carb-activity').value;
  var goal = document.getElementById('carb-goal').value;

  if (!calories || calories < 500) {
    showToast('!', 'Please enter a valid daily calorie target (min 500).', true);
    return;
  }

  // Carb % of total calories by goal
  var carbPct = { balanced: 0.45, lose: 0.35, keto: 0.05, muscle: 0.50, endurance: 0.60 };
  // Activity modifier
  var actMod = { low: -0.05, moderate: 0, high: 0.05, athlete: 0.10 };

  var pct = (carbPct[goal] || 0.45) + (actMod[activity] || 0);
  pct = Math.max(0.05, Math.min(0.70, pct));

  var carbKcal = Math.round(calories * pct);
  var carbGrams = Math.round(carbKcal / 4);
  var perKg = weight > 0 ? (carbGrams / weight).toFixed(1) : '—';

  var goalNames = { balanced: 'Balanced Diet', lose: 'Weight Loss', keto: 'Ketogenic', muscle: 'Muscle Building', endurance: 'Endurance Performance' };
  var colors = { balanced: '#f4a836', lose: '#4a90d9', keto: '#e05c5c', muscle: '#2d9e6b', endurance: '#9c27b0' };
  var color = colors[goal] || '#f4a836';

  var rc = document.getElementById('carb-result');
  rc.style.display = 'block';
  rc.style.background = 'linear-gradient(135deg, ' + color + ', ' + color + 'cc)';
  rc.innerHTML = '<div class="result-value">' + carbGrams + '</div>' +
    '<div class="result-unit">grams / day</div>' +
    '<div class="result-badge">' + goalNames[goal] + ' — ' + Math.round(pct * 100) + '% of calories</div>' +
    '<div class="result-desc">' + carbKcal + ' kcal from carbs &nbsp;•&nbsp; ~' + perKg + ' g/kg body weight</div>' +
    makeSaveBtn('carb', {grams: carbGrams, goal: goalNames[goal]});
}

/* =======================================
   BODY FAT CALCULATOR (US Navy Method)
   ======================================= */
function calcBodyFat() {
  var genderBtn = document.querySelector('.gender-btn.active');
  var gender = genderBtn ? genderBtn.dataset.gender : 'male';
  var height = parseFloat(document.getElementById('bf-height').value);
  var neck = parseFloat(document.getElementById('bf-neck').value);
  var waist = parseFloat(document.getElementById('bf-waist').value);
  var hip = parseFloat(document.getElementById('bf-hip').value) || 0;

  if (!height || !neck || !waist || height <= 0) {
    showToast('!', 'Please enter valid measurements.', true);
    return;
  }
  if (gender === 'female' && !hip) {
    showToast('!', 'Please enter hip measurement (required for women).', true);
    return;
  }
  if (waist <= neck) {
    showToast('!', 'Waist must be larger than neck measurement.', true);
    return;
  }

  var bf;
  if (gender === 'male') {
    bf = 495 / (1.0324 - 0.19077 * Math.log10(waist - neck) + 0.15456 * Math.log10(height)) - 450;
  } else {
    if (waist + hip <= neck) {
      showToast('!', 'Please check your measurements.', true);
      return;
    }
    bf = 495 / (1.29579 - 0.35004 * Math.log10(waist + hip - neck) + 0.22100 * Math.log10(height)) - 450;
  }
  bf = Math.round(bf * 10) / 10;

  var leanMass = parseFloat(document.getElementById('bf-weight') ? document.getElementById('bf-weight').value : 0);
  var category, color;
  if (gender === 'male') {
    if (bf < 6)       { category = 'Essential Fat'; color = '#9c27b0'; }
    else if (bf < 14) { category = 'Athlete'; color = '#2d9e6b'; }
    else if (bf < 18) { category = 'Fitness'; color = '#4a90d9'; }
    else if (bf < 25) { category = 'Average'; color = '#f4a836'; }
    else              { category = 'Obese'; color = '#e05c5c'; }
  } else {
    if (bf < 14)      { category = 'Essential Fat'; color = '#9c27b0'; }
    else if (bf < 21) { category = 'Athlete'; color = '#2d9e6b'; }
    else if (bf < 25) { category = 'Fitness'; color = '#4a90d9'; }
    else if (bf < 32) { category = 'Average'; color = '#f4a836'; }
    else              { category = 'Obese'; color = '#e05c5c'; }
  }

  var rc = document.getElementById('bf-result');
  rc.style.display = 'block';
  rc.style.background = 'linear-gradient(135deg, ' + color + ', ' + color + 'cc)';
  rc.innerHTML = '<div class="result-value">' + bf + '%</div>' +
    '<div class="result-unit">Body Fat Percentage</div>' +
    '<div class="result-badge">' + category + '</div>' +
    '<div class="result-desc">Estimated using the U.S. Navy circumference method.</div>' +
    makeSaveBtn('bodyfat', {bf: bf, category: category});
}

/* =======================================
   IDEAL WEIGHT CALCULATOR
   ======================================= */
function calcIdealWeight() {
  var genderBtn = document.querySelector('.gender-btn.active');
  var gender = genderBtn ? genderBtn.dataset.gender : 'male';
  var height = parseFloat(document.getElementById('iw-height').value);
  var frame = document.getElementById('iw-frame').value;

  if (!height || height < 100) {
    showToast('!', 'Please enter a valid height (min 100 cm).', true);
    return;
  }

  // Convert to inches for formulas
  var heightIn = height / 2.54;
  var over5ft = heightIn - 60; // inches over 5 feet

  // Devine Formula
  var devine = gender === 'male' ? 50 + 2.3 * over5ft : 45.5 + 2.3 * over5ft;
  // Robinson Formula
  var robinson = gender === 'male' ? 52 + 1.9 * over5ft : 49 + 1.7 * over5ft;
  // Miller Formula
  var miller = gender === 'male' ? 56.2 + 1.41 * over5ft : 53.1 + 1.36 * over5ft;
  // Hamwi Formula
  var hamwi = gender === 'male' ? 48 + 2.7 * over5ft : 45.4 + 2.3 * over5ft;

  // Frame size adjustment
  var frameAdj = frame === 'small' ? -0.9 : frame === 'large' ? 0.9 : 1;
  if (frame === 'small') {
    devine -= 2.5; robinson -= 2.5; miller -= 2.5; hamwi -= 2.5;
  } else if (frame === 'large') {
    devine += 2.5; robinson += 2.5; miller += 2.5; hamwi += 2.5;
  }

  var avg = Math.round((devine + robinson + miller + hamwi) / 4 * 10) / 10;
  var minW = Math.round(Math.min(devine, robinson, miller, hamwi) * 10) / 10;
  var maxW = Math.round(Math.max(devine, robinson, miller, hamwi) * 10) / 10;

  var rc = document.getElementById('iw-result');
  rc.style.display = 'block';
  rc.style.background = 'linear-gradient(135deg, #2d9e6b, #2d9e6bcc)';
  rc.innerHTML = '<div class="result-value">' + avg + ' kg</div>' +
    '<div class="result-unit">Ideal Body Weight (Average)</div>' +
    '<div class="result-badge">Range: ' + minW + ' – ' + maxW + ' kg</div>' +
    '<div class="result-desc">Devine: ' + Math.round(devine * 10) / 10 + ' kg &nbsp;•&nbsp; Robinson: ' + Math.round(robinson * 10) / 10 + ' kg &nbsp;•&nbsp; Miller: ' + Math.round(miller * 10) / 10 + ' kg &nbsp;•&nbsp; Hamwi: ' + Math.round(hamwi * 10) / 10 + ' kg</div>' +
    makeSaveBtn('idealweight', {avg: avg, range: minW + '-' + maxW + ' kg'});
}

/* =======================================
   BMR CALCULATOR (Standalone)
   ======================================= */
function calcBMR() {
  var genderBtn = document.querySelector('.gender-btn.active');
  var gender = genderBtn ? genderBtn.dataset.gender : 'male';
  var age = parseFloat(document.getElementById('bmr-age').value);
  var height = parseFloat(document.getElementById('bmr-height').value);
  var weight = parseFloat(document.getElementById('bmr-weight').value);
  var formula = document.getElementById('bmr-formula').value;
  var bodyFatPct = parseFloat(document.getElementById('bmr-bodyfat') ? document.getElementById('bmr-bodyfat').value : 20) || 20;

  if (!age || !height || !weight || age <= 0) {
    showToast('!', 'Please fill in all fields.', true);
    return;
  }

  var bmr;
  if (formula === 'mifflin') {
    bmr = gender === 'male'
      ? 10 * weight + 6.25 * height - 5 * age + 5
      : 10 * weight + 6.25 * height - 5 * age - 161;
  } else if (formula === 'harris') {
    bmr = gender === 'male'
      ? 88.362 + 13.397 * weight + 4.799 * height - 5.677 * age
      : 447.593 + 9.247 * weight + 3.098 * height - 4.330 * age;
  } else {
    // Katch-McArdle: uses lean body mass
    var lbm = weight * (1 - bodyFatPct / 100);
    bmr = 370 + 21.6 * lbm;
  }
  bmr = Math.round(bmr);

  var activities = [
    { label: 'Sedentary', mult: 1.2 },
    { label: 'Lightly Active', mult: 1.375 },
    { label: 'Moderately Active', mult: 1.55 },
    { label: 'Very Active', mult: 1.725 },
    { label: 'Extra Active', mult: 1.9 }
  ];

  var tableRows = activities.map(function(a) {
    return '<div class="info-row"><span class="info-key">' + a.label + '</span><span class="info-val">' + Math.round(bmr * a.mult).toLocaleString() + ' kcal</span></div>';
  }).join('');

  var rc = document.getElementById('bmr-result');
  rc.style.display = 'block';
  rc.style.background = 'linear-gradient(135deg, #e05c5c, #e05c5ccc)';
  rc.innerHTML = '<div class="result-value">' + bmr.toLocaleString() + '</div>' +
    '<div class="result-unit">Calories / Day at Rest (BMR)</div>' +
    '<div class="result-badge">Formula: ' + (formula === 'mifflin' ? 'Mifflin-St Jeor' : formula === 'harris' ? 'Harris-Benedict' : 'Katch-McArdle') + '</div>' +
    '<div class="result-desc">TDEE by activity level:</div>' +
    '<div style="text-align:left;margin-top:0.75rem;">' + tableRows + '</div>' +
    makeSaveBtn('bmr', {bmr: bmr});
}

/* =======================================
   WATER INTAKE CALCULATOR
   ======================================= */
function calcWater() {
  var weight = parseFloat(document.getElementById('water-weight').value);
  var activity = document.getElementById('water-activity').value;
  var climate = document.getElementById('water-climate').value;

  if (!weight || weight <= 0) {
    showToast('!', 'Please enter a valid weight.', true);
    return;
  }

  // Base: 35ml per kg
  var base = weight * 35;

  // Activity adjustments (ml)
  var actAdd = { sedentary: 0, light: 350, moderate: 600, very: 900, extra: 1200 };
  // Climate adjustments (ml)
  var climAdd = { cool: -200, moderate: 0, hot: 500 };

  var total = base + (actAdd[activity] || 0) + (climAdd[climate] || 0);
  var totalL = (total / 1000).toFixed(1);
  var cups = Math.round(total / 237); // 1 cup = ~237ml
  var glasses = Math.round(total / 250); // 250ml glasses

  var rc = document.getElementById('water-result');
  rc.style.display = 'block';
  rc.style.background = 'linear-gradient(135deg, #4a90d9, #4a90d9cc)';
  rc.innerHTML = '<div class="result-value">' + totalL + ' L</div>' +
    '<div class="result-unit">Water / Day</div>' +
    '<div class="result-badge">≈ ' + glasses + ' glasses (250ml) &nbsp;•&nbsp; ' + cups + ' cups</div>' +
    '<div class="result-desc">Base: ' + (base / 1000).toFixed(1) + ' L &nbsp;+&nbsp; Activity bonus: ' + ((actAdd[activity] || 0) / 1000).toFixed(2) + ' L &nbsp;+&nbsp; Climate: ' + ((climAdd[climate] || 0) / 1000).toFixed(2) + ' L</div>' +
    makeSaveBtn('water', {liters: totalL, glasses: glasses});
}


/* =======================================
   SAVE PROGRESS BUTTON HELPER
   ======================================= */
/* =======================================
   SAVE PROGRESS BUTTON HELPER
   ======================================= */
function makeSaveBtn(type, data) {
  var user = NH.getCurrentUser();
  if (!user) return '';

  var dataStr = JSON.stringify(data).replace(/'/g, "&#39;");

  return '<div style="margin-top:1rem;">' +
    '<button type="button" onclick="saveToProgress(\'' + type + '\',' + dataStr.replace(/"/g, '&quot;') + ')" ' +
    'style="background:rgba(255,255,255,0.2);color:#fff;border:1.5px solid rgba(255,255,255,0.5);border-radius:8px;padding:0.4rem 1.2rem;font-size:0.85rem;cursor:pointer;font-weight:600;">' +
    '💾 Save to My Progress</button></div>';
}
/* =======================================
   SAVE CALCULATION TO PROGRESS
   ======================================= */
function saveToProgress(type, data) {
  var user = NH.getCurrentUser();
  if (!user) return;

  if (!user.calcHistory) user.calcHistory = [];

  var entry = {
    type: type,
    date: new Date().toISOString(),
    dateLabel: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    data: data
  };

  user.calcHistory.unshift(entry);
  // Keep last 50 entries
  if (user.calcHistory.length > 50) user.calcHistory.length = 50;

  // Auto-update goals if relevant
  if (type === 'calorie' && data.tdee) {
    user.goals = user.goals || {};
    user.goals.calories = data.target;
  }
  if (type === 'protein' && data.grams) {
    user.goals = user.goals || {};
    user.goals.protein = data.grams;
  }
  if (type === 'carb' && data.grams) {
    user.goals = user.goals || {};
    user.goals.carbs = data.grams;
  }

  NH.updateUser(user);
  showToast('✓', 'Saved to your progress history!');
}

/* =======================================
   LOAD CALCULATION HISTORY (Dashboard)
   ======================================= */
function loadCalcHistory() {
  var user = NH.getCurrentUser();
  var container = document.getElementById('calc-history-list');
  if (!container) return;
  if (!user || !user.calcHistory || user.calcHistory.length === 0) {
    container.innerHTML = '<p style="color:var(--text-light);font-size:0.88rem;">No saved calculations yet. Use any calculator and click "Save to My Progress"!</p>';
    return;
  }

  var icons = { bmi: '⚖️', calorie: '🔥', protein: '🥩', carb: '🌾', bodyfat: '📊', idealweight: '🎯', bmr: '❤️', water: '💧', macro: '🥗' };
  var labels = { bmi: 'BMI', calorie: 'Calories', protein: 'Protein', carb: 'Carbs', bodyfat: 'Body Fat', idealweight: 'Ideal Weight', bmr: 'BMR', water: 'Water Intake', macro: 'Macros' };

  var html = '<div style="display:grid;gap:0.6rem;">';
  user.calcHistory.forEach(function(entry) {
    var icon = icons[entry.type] || '📋';
    var label = labels[entry.type] || entry.type;
    var detail = '';
    var d = entry.data || {};
    if (entry.type === 'bmi') detail = 'BMI: ' + d.bmi + ' (' + (d.category || '') + ')';
    else if (entry.type === 'calorie') detail = 'Target: ' + (d.target || '') + ' kcal — ' + (d.goal || '');
    else if (entry.type === 'protein') detail = d.grams + 'g/day — ' + (d.goal || '');
    else if (entry.type === 'carb') detail = d.grams + 'g/day — ' + (d.goal || '');
    else if (entry.type === 'bodyfat') detail = d.bf + '% — ' + (d.category || '');
    else if (entry.type === 'idealweight') detail = d.avg + ' kg (range: ' + (d.range || '') + ')';
    else if (entry.type === 'bmr') detail = 'BMR: ' + (d.bmr || '') + ' kcal/day';
    else if (entry.type === 'water') detail = d.liters + ' L/day (' + (d.glasses || '') + ' glasses)';

    html += '<div style="display:flex;align-items:center;gap:0.75rem;padding:0.65rem 1rem;background:var(--gray-bg);border-radius:10px;font-size:0.86rem;">' +
      '<span style="font-size:1.25rem;">' + icon + '</span>' +
      '<div style="flex:1;min-width:0;">' +
        '<div style="font-weight:600;color:var(--text-main);">' + label + '</div>' +
        '<div style="color:var(--text-light);font-size:0.8rem;">' + detail + '</div>' +
      '</div>' +
      '<div style="color:var(--text-light);font-size:0.76rem;white-space:nowrap;">' + (entry.dateLabel || '') + '</div>' +
    '</div>';
  });
  html += '</div>';
  container.innerHTML = html;
}

function clearHistory() {
  var user = NH.getCurrentUser();
  if (!user) return;
  user.calcHistory = [];
  NH.updateUser(user);
  loadCalcHistory();
  showToast('✓', 'History cleared!');
}
