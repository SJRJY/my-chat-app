var SUPABASE_URL = "https://uevlqqtxqmkzgcgadkio.supabase.co/rest/v1/";
var SUPABASE_ANON_KEY = "sb_publishable_ENtFSMUT7ou8XyD8N2Mdbg_jCU5Lw5i";

var sb = null;
if (window.supabase && SUPABASE_URL.indexOf("http") === 0) {
  sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
}

var appAuthed = false;
var authReadyCallbacks = [];

function onAuthReady(cb) {
  if (appAuthed) {
    cb();
  } else {
    authReadyCallbacks.push(cb);
  }
}

function fireAuthReady() {
  if (appAuthed) return;
  appAuthed = true;
  var modal = document.getElementById("loginModal");
  if (modal) modal.style.display = "none";

  var list = authReadyCallbacks.slice();
  authReadyCallbacks = [];
  for (var i = 0; i < list.length; i++) {
    list[i]();
  }
}

function showLogin(msg) {
  var modal = document.getElementById("loginModal");
  var msgEl = document.getElementById("loginMsg");
  if (modal) modal.style.display = "flex";
  if (msgEl && msg) msgEl.textContent = msg;
}

function initAuth() {
  var btn = document.getElementById("loginBtn");
  var emailEl = document.getElementById("loginEmail");
  var passEl = document.getElementById("loginPassword");
  var msgEl = document.getElementById("loginMsg");

  if (btn) {
    btn.onclick = function () {
      var email = emailEl.value.trim();
      var password = passEl.value;

      if (!email || !password) {
        msgEl.textContent = "请输入邮箱和密码";
        return;
      }
      if (!sb) {
        msgEl.textContent = "请先填写 db.js 里的 URL 和 Key";
        return;
      }

      msgEl.textContent = "登录中...";
      sb.auth.signInWithPassword({
        email: email,
        password: password
      }).then(function (res) {
        if (res.error) {
          msgEl.textContent = res.error.message || "登录失败";
        } else {
          msgEl.textContent = "";
          fireAuthReady();
        }
      }).catch(function (err) {
        msgEl.textContent = (err && err.message) || "登录失败";
      });
    };
  }

  if (!sb) {
    showLogin("请先填写 js/db.js 的 URL 和 anon key");
    return;
  }

  sb.auth.getSession().then(function (res) {
    var session = res && res.data ? res.data.session : null;
    if (session) {
      fireAuthReady();
    } else {
      showLogin("");
    }
  }).catch(function () {
    showLogin("");
  });
}

initAuth();// JavaScript Document