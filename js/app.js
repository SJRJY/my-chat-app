var drawer = document.getElementById("drawer");
var overlay = document.getElementById("overlay");
var menuBtn = document.getElementById("menuBtn");
var viewTitle = document.getElementById("viewTitle");

var titles = {
  chat: "聊天",
  moments: "朋友圈",
  reminders: "提醒备忘录",
  music: "一起听歌",
  profile: "头像/设置"
};

function openDrawer() {
  drawer.classList.add("open");
  overlay.classList.add("show");
}

function closeDrawer() {
  drawer.classList.remove("open");
  overlay.classList.remove("show");
}

menuBtn.addEventListener("click", openDrawer);
overlay.addEventListener("click", closeDrawer);

function showView(name) {
  if (!titles[name]) {
    name = "chat";
  }

  var views = document.querySelectorAll(".view");
  var i;
  for (i = 0; i < views.length; i++) {
    views[i].classList.remove("active");
  }

  var target = document.getElementById("view-" + name);
  if (target) {
    target.classList.add("active");
  }

  viewTitle.textContent = titles[name];
  closeDrawer();
}

function handleHash() {
  var name = location.hash.replace("#", "") || "chat";
  showView(name);
}

window.addEventListener("hashchange", handleHash);

var navLinks = document.querySelectorAll(".drawer-nav a");
for (var j = 0; j < navLinks.length; j++) {
  navLinks[j].addEventListener("click", function () {
    setTimeout(closeDrawer, 10);
  });
}

handleHash();