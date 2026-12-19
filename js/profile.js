var meAvatarImg = document.getElementById("meAvatarImg");
var aiAvatarImg = document.getElementById("aiAvatarImg");
var meAvatarInput = document.getElementById("meAvatarInput");
var aiAvatarInput = document.getElementById("aiAvatarInput");
var aiNameInput = document.getElementById("aiNameInput");
var saveNameBtn = document.getElementById("saveNameBtn");
var saveTip = document.getElementById("saveTip");

var profileData = {
  me_avatar: "",
  ai_avatar: "",
  ai_name: "夏以昼"
};

function profileToast(msg) {
  if (!saveTip) return;
  saveTip.textContent = msg;
  clearTimeout(window.__profileTipTimer);
  window.__profileTipTimer = setTimeout(function () {
    saveTip.textContent = "";
  }, 1800);
}

function compressProfileImage(file, maxSize) {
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

function setAvatarBox(imgEl, dataUrl) {
  var box = imgEl.parentElement;
  if (dataUrl) {
    imgEl.src = dataUrl;
    box.classList.add("has-img");
  } else {
    imgEl.removeAttribute("src");
    box.classList.remove("has-img");
  }
}

function applyProfileToUI() {
  setAvatarBox(meAvatarImg, profileData.me_avatar);
  setAvatarBox(aiAvatarImg, profileData.ai_avatar);
  if (aiNameInput) aiNameInput.value = profileData.ai_name || "夏以昼";

  localStorage.setItem("me_avatar", profileData.me_avatar || "");
  localStorage.setItem("ai_avatar", profileData.ai_avatar || "");
  localStorage.setItem("ai_name", profileData.ai_name || "夏以昼");

  if (typeof window.refreshChatHeader === "function") {
    window.refreshChatHeader();
  }
}

function saveProfile() {
  if (sb) {
    sb.from("app_profile").upsert({
      id: 1,
      me_avatar: profileData.me_avatar || "",
      ai_avatar: profileData.ai_avatar || "",
      ai_name: profileData.ai_name || "夏以昼",
      updated_at: new Date().toISOString()
    });
  }
}

function handleAvatarChange(file, key, imgEl) {
  if (!file) return;
  compressProfileImage(file).then(function (dataUrl) {
    profileData[key] = dataUrl;
    applyProfileToUI();
    saveProfile();
    profileToast("头像已更新");
    if (typeof renderMoments === "function") renderMoments();
  }).catch(function () {
    profileToast("图片处理失败");
  });
}

if (meAvatarInput) {
  meAvatarInput.addEventListener("change", function (e) {
    handleAvatarChange(e.target.files[0], "me_avatar", meAvatarImg);
    e.target.value = "";
  });
}

if (aiAvatarInput) {
  aiAvatarInput.addEventListener("change", function (e) {
    handleAvatarChange(e.target.files[0], "ai_avatar", aiAvatarImg);
    e.target.value = "";
  });
}

if (saveNameBtn) {
  saveNameBtn.addEventListener("click", function () {
    profileData.ai_name = (aiNameInput.value || "").trim() || "曲奇饼干";
    applyProfileToUI();
    saveProfile();
    profileToast("已保存");
    if (typeof renderMoments === "function") renderMoments();
  });
}

onAuthReady(function () {
  if (!sb) return;
  sb.from("app_profile").select("*").eq("id", 1).single().then(function (res) {
    if (res && res.data) {
      profileData.me_avatar = res.data.me_avatar || "";
      profileData.ai_avatar = res.data.ai_avatar || "";
      profileData.ai_name = res.data.ai_name || "夏以昼";
    }
    applyProfileToUI();
  }).catch(function () {
    applyProfileToUI();
  });
});