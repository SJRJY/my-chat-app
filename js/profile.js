const meAvatarImg = document.getElementById("meAvatarImg");
const aiAvatarImg = document.getElementById("aiAvatarImg");
const meAvatarInput = document.getElementById("meAvatarInput");
const aiAvatarInput = document.getElementById("aiAvatarInput");
const aiNameInput = document.getElementById("aiNameInput");
const saveNameBtn = document.getElementById("saveNameBtn");
const saveTip = document.getElementById("saveTip");

const KEYS = {
  meAvatar: "me_avatar",
  aiAvatar: "ai_avatar",
  aiName: "ai_name"
};

function toast(msg) {
  if (!saveTip) return;
  saveTip.textContent = msg;
  clearTimeout(window.__profileTipTimer);
  window.__profileTipTimer = setTimeout(() => {
    saveTip.textContent = "";
  }, 1800);
}

function compressImage(file, maxSize = 256) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = e => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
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

function setAvatar(imgEl, dataUrl) {
  const box = imgEl.parentElement;
  if (dataUrl) {
    imgEl.src = dataUrl;
    box.classList.add("has-img");
  } else {
    imgEl.removeAttribute("src");
    box.classList.remove("has-img");
  }
}

function loadProfile() {
  const meAvatar = localStorage.getItem(KEYS.meAvatar) || "";
  const aiAvatar = localStorage.getItem(KEYS.aiAvatar) || "";
  const aiName = localStorage.getItem(KEYS.aiName) || "夏以昼";

  setAvatar(meAvatarImg, meAvatar);
  setAvatar(aiAvatarImg, aiAvatar);
  aiNameInput.value = aiName;
}

async function handleAvatarChange(file, key, imgEl) {
  if (!file) return;
  try {
    const dataUrl = await compressImage(file);
    localStorage.setItem(key, dataUrl);
    setAvatar(imgEl, dataUrl);
    toast("头像已更新");
    if (typeof window.refreshChatHeader === "function") {
      window.refreshChatHeader();
    }
    if (typeof renderMoments === "function") renderMoments();
  } catch {
    toast("图片处理失败");
  }
}

meAvatarInput?.addEventListener("change", e => {
  handleAvatarChange(e.target.files[0], KEYS.meAvatar, meAvatarImg);
  e.target.value = "";
});

aiAvatarInput?.addEventListener("change", e => {
  handleAvatarChange(e.target.files[0], KEYS.aiAvatar, aiAvatarImg);
  e.target.value = "";
});

saveNameBtn?.addEventListener("click", () => {
  const name = aiNameInput.value.trim() || "曲奇饼干";
  localStorage.setItem(KEYS.aiName, name);
  if (typeof window.refreshChatHeader === "function") {
    window.refreshChatHeader();
  }
  if (typeof renderMoments === "function") renderMoments();
  toast("已保存");
});

loadProfile();