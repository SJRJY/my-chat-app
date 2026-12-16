var meAvatarImg = document.getElementById("meAvatarImg");
var meAvatarFallback = document.getElementById("meAvatarFallback");
var aiAvatarImg = document.getElementById("aiAvatarImg");
var aiAvatarFallback = document.getElementById("aiAvatarFallback");
var meAvatarInput = document.getElementById("meAvatarInput");
var aiAvatarInput = document.getElementById("aiAvatarInput");
var aiNameInput = document.getElementById("aiNameInput");
var personaInput = document.getElementById("personaInput");
var savePersonaBtn = document.getElementById("savePersonaBtn");
var exportBtn = document.getElementById("exportBtn");
var importInput = document.getElementById("importInput");
var saveTip = document.getElementById("saveTip");
var historyList = document.getElementById("historyList");

var KEYS = {
  meAvatar: "me_avatar",
  aiAvatar: "ai_avatar",
  aiName: "ai_name",
  persona: "ai_persona",
  history: "ai_persona_history"
};

var DEFAULT_PERSONA = [
  "【名字】小A",
  "【身份】我的AI陪伴角色",
  "【性格】温柔、嘴硬心软、偶尔吐槽",
  "【背景】我们认识很久，他会记得我的习惯",
  "【关系】称呼我为“你”",
  "【说话风格】短句、口语化、不要太长、不暴露AI身份",
  "【禁忌】不要替我做决定，不要长篇大论"
].join("\n");

function pad2(n) {
  return n < 10 ? "0" + n : "" + n;
}

function toast(msg) {
  if (!saveTip) return;
  saveTip.textContent = msg;
  clearTimeout(window.__profileTipTimer);
  window.__profileTipTimer = setTimeout(function () {
    saveTip.textContent = "";
  }, 2000);
}

function compressImage(file, maxSize) {
  maxSize = maxSize || 256;
  return new Promise(function (resolve, reject) {
    var reader = new FileReader();
    reader.onload = function (e) {
      var img = new Image();
      img.onload = function () {
        var scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        var canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        var ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.85));
      };
      img.onerror = reject;
      img.src = e.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function setAvatar(imgEl, fallbackEl, dataUrl) {
  var box = imgEl.parentElement;
  if (dataUrl) {
    imgEl.src = dataUrl;
    box.classList.add("has-img");
  } else {
    imgEl.removeAttribute("src");
    box.classList.remove("has-img");
  }
}

function loadProfile() {
  var meAvatar = localStorage.getItem(KEYS.meAvatar) || "";
  var aiAvatar = localStorage.getItem(KEYS.aiAvatar) || "";
  var aiName = localStorage.getItem(KEYS.aiName) || "";
  var persona = localStorage.getItem(KEYS.persona) || DEFAULT_PERSONA;

  if (meAvatarImg) setAvatar(meAvatarImg, meAvatarFallback, meAvatar);
  if (aiAvatarImg) setAvatar(aiAvatarImg, aiAvatarFallback, aiAvatar);
  if (aiNameInput) aiNameInput.value = aiName;
  if (personaInput) personaInput.value = persona;

  if (!localStorage.getItem(KEYS.persona)) {
    localStorage.setItem(KEYS.persona, DEFAULT_PERSONA);
  }
}

function getHistory() {
  try {
    return JSON.parse(localStorage.getItem(KEYS.history)) || [];
  } catch (err) {
    return [];
  }
}

function saveHistory(list) {
  localStorage.setItem(KEYS.history, JSON.stringify(list));
}

function formatTime(ts) {
  var d = new Date(ts);
  return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate()) + " " + pad2(d.getHours()) + ":" + pad2(d.getMinutes());
}

function renderHistory() {
  if (!historyList) return;
  var history = getHistory();
  historyList.innerHTML = "";

  if (history.length === 0) {
    var empty = document.createElement("div");
    empty.className = "history-text";
    empty.textContent = "还没有历史版本，点一次“保存设定并记录版本”就会出现在这里。";
    historyList.appendChild(empty);
    return;
  }

  for (var i = 0; i < history.length; i++) {
    (function (item) {
      var div = document.createElement("div");
      div.className = "history-item";

      var meta = document.createElement("div");
      meta.className = "history-meta";

      var time = document.createElement("span");
      time.textContent = formatTime(item.time);

      var restoreBtn = document.createElement("button");
      restoreBtn.type = "button";
      restoreBtn.textContent = "恢复这个版本";
      restoreBtn.onclick = function () {
        personaInput.value = item.content;
        localStorage.setItem(KEYS.persona, item.content);
        toast("已恢复该版本到当前设定");
      };

      meta.appendChild(time);
      meta.appendChild(restoreBtn);

      var text = document.createElement("div");
      text.className = "history-text";
      text.textContent = item.content;

      div.appendChild(meta);
      div.appendChild(text);
      historyList.appendChild(div);
    })(history[i]);
  }
}

function handleAvatarChange(file, key, imgEl, fallbackEl) {
  if (!file) return;
  compressImage(file).then(function (dataUrl) {
    localStorage.setItem(key, dataUrl);
    setAvatar(imgEl, fallbackEl, dataUrl);
    toast("头像已保存");
    if (typeof renderMoments === "function") {
      renderMoments();
    }
  }).catch(function () {
    toast("图片处理失败，换一张试试");
  });
}

if (meAvatarInput) {
  meAvatarInput.addEventListener("change", function (e) {
    handleAvatarChange(e.target.files[0], KEYS.meAvatar, meAvatarImg, meAvatarFallback);
    e.target.value = "";
  });
}

if (aiAvatarInput) {
  aiAvatarInput.addEventListener("change", function (e) {
    handleAvatarChange(e.target.files[0], KEYS.aiAvatar, aiAvatarImg, aiAvatarFallback);
    e.target.value = "";
  });
}

if (savePersonaBtn) {
  savePersonaBtn.addEventListener("click", function () {
    var name = aiNameInput ? aiNameInput.value.trim() : "";
    var content = personaInput ? personaInput.value.trim() : "";

    if (!content) {
      toast("人设内容不能为空");
      return;
    }

    localStorage.setItem(KEYS.aiName, name);
    localStorage.setItem(KEYS.persona, content);

    var history = getHistory();
    var latest = history[0];
    if (!latest || latest.content !== content) {
      history.unshift({
        id: Date.now(),
        time: Date.now(),
        content: content
      });
      saveHistory(history);
    }

    renderHistory();
    toast("已保存当前设定并记录版本");
    if (typeof renderMoments === "function") {
      renderMoments();
    }
  });
}

if (exportBtn) {
  exportBtn.addEventListener("click", function () {
    var backup = {
      me_avatar: localStorage.getItem(KEYS.meAvatar) || "",
      ai_avatar: localStorage.getItem(KEYS.aiAvatar) || "",
      ai_name: localStorage.getItem(KEYS.aiName) || "",
      ai_persona: localStorage.getItem(KEYS.persona) || "",
      ai_persona_history: getHistory()
    };

    var blob = new Blob([JSON.stringify(backup, null, 2)], {
      type: "application/json"
    });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = "persona-backup.json";
    a.click();
    URL.revokeObjectURL(url);
  });
}

if (importInput) {
  importInput.addEventListener("change", function (e) {
    var file = e.target.files[0];
    if (!file) return;

    var reader = new FileReader();
    reader.onload = function (ev) {
      try {
        var data = JSON.parse(ev.target.result);
        if (data.me_avatar) localStorage.setItem(KEYS.meAvatar, data.me_avatar);
        if (data.ai_avatar) localStorage.setItem(KEYS.aiAvatar, data.ai_avatar);
        if (typeof data.ai_name === "string") localStorage.setItem(KEYS.aiName, data.ai_name);
        if (typeof data.ai_persona === "string") localStorage.setItem(KEYS.persona, data.ai_persona);
        if (Array.isArray(data.ai_persona_history)) {
          saveHistory(data.ai_persona_history);
        }
        loadProfile();
        renderHistory();
        toast("导入成功");
        if (typeof renderMoments === "function") {
          renderMoments();
        }
      } catch (err) {
        toast("备份文件格式不对");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  });
}

loadProfile();
renderHistory();