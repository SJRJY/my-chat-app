const backBtn = document.getElementById("backBtn");
const chatHeader = document.getElementById("chatHeader");
const viewTitle = document.getElementById("viewTitle");
const headerName = document.getElementById("headerName");
const headerAvatarImg = document.getElementById("headerAvatarImg");
const headerAvatarDefault = document.getElementById("headerAvatarDefault");

const titles = {
  chat: "聊天",
  moments: "朋友圈",
  music: "一起听歌",
  profile: "个人资料"
};

function closeBottomPanels() {
  document.getElementById("stickerPanel")?.classList.remove("open");
  document.getElementById("plusPanel")?.classList.remove("open");
}

function refreshChatHeader() {
  const name = localStorage.getItem("ai_name") || "曲奇饼干";
  const avatar = localStorage.getItem("ai_avatar") || "";
  headerName.textContent = name + " >";

  if (avatar) {
    headerAvatarImg.src = avatar;
    headerAvatarImg.hidden = false;
    headerAvatarDefault.hidden = true;
  } else {
    headerAvatarImg.hidden = true;
    headerAvatarDefault.hidden = false;
  }
}

window.refreshChatHeader = refreshChatHeader;

function showView(name) {
  if (!titles[name]) name = "chat";

  document.querySelectorAll(".view").forEach(v => v.classList.remove("active"));
  document.getElementById("view-" + name)?.classList.add("active");

  closeBottomPanels();

  if (name === "chat") {
    chatHeader.hidden = false;
    viewTitle.hidden = true;
    backBtn.hidden = true;
    refreshChatHeader();
  } else {
    chatHeader.hidden = true;
    viewTitle.hidden = false;
    viewTitle.textContent = titles[name];
    backBtn.hidden = false;
  }
}

function handleHash() {
  const name = location.hash.replace("#", "") || "chat";
  showView(name);
}

window.addEventListener("hashchange", handleHash);

backBtn?.addEventListener("click", () => {
  location.hash = "#chat";
});

document.querySelectorAll(".plus-item").forEach(btn => {
  btn.addEventListener("click", () => {
    closeBottomPanels();
    location.hash = "#" + btn.dataset.go;
  });
});

chatHeader?.addEventListener("click", () => {
  location.hash = "#profile";
});

refreshChatHeader();
handleHash();