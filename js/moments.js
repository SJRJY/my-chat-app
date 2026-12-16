var momentsFeed = document.getElementById("momentsFeed");
var momentInput = document.getElementById("momentInput");
var momentImage = document.getElementById("momentImage");
var publishMoment = document.getElementById("publishMoment");
var mockAiMoment = document.getElementById("mockAiMoment");

var STORAGE_KEY = "my_moments";

function loadMoments() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch (e) {
    return [];
  }
}

function saveMoments(list) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

var moments = loadMoments();

// 首次打开给两条示例数据
if (moments.length === 0) {
  moments = [
    {
      id: Date.now() - 1000,
      author: "ai",
      name: localStorage.getItem("ai_name") || "他",
      avatar: localStorage.getItem("ai_avatar") || "",
      content: "今天天气不错，想和你一起听歌。",
      image: "",
      time: Date.now() - 1000
    },
    {
      id: Date.now(),
      author: "me",
      name: "我",
      avatar: localStorage.getItem("me_avatar") || "",
      content: "第一条朋友圈，测试一下。",
      image: "",
      time: Date.now()
    }
  ];
  saveMoments(moments);
}

function formatTime(ts) {
  var d = new Date(ts);
  var m = d.getMonth() + 1;
  var day = d.getDate();
  var hh = String(d.getHours()).padStart(2, "0");
  var mm = String(d.getMinutes()).padStart(2, "0");
  return m + "月" + day + "日 " + hh + ":" + mm;
}

function renderMoments() {
  if (!momentsFeed) return;

  momentsFeed.innerHTML = "";

  var sorted = moments.slice().sort(function (a, b) {
    return b.time - a.time;
  });

  sorted.forEach(function (item) {
    var card = document.createElement("div");
    card.className = "moment-card";

    var avatarHtml = item.avatar
      ? '< img src="' + item.avatar + '" alt="">'
      : (item.author === "ai" ? "他" : "我");

    var nameText = item.author === "ai" ? (item.name || "他") : "我";

    card.innerHTML =
      '<div class="moment-head">' +
        '<div class="moment-avatar">' + avatarHtml + '</div>' +
        '<div class="moment-name">' + nameText + '</div>' +
        '<div class="moment-time">' + formatTime(item.time) + '</div>' +
      '</div>' +
      '<div class="moment-content"></div>';

    card.querySelector(".moment-content").textContent = item.content;

    if (item.image) {
      var img = document.createElement("img");
      img.className = "moment-image";
      img.src = item.image;
      img.onerror = function () {
        if (img.parentNode) img.parentNode.removeChild(img);
      };
      card.appendChild(img);
    }

    momentsFeed.appendChild(card);
  });
}

function addMoment(author, content, image) {
  if (!content.trim()) return;

  moments.push({
    id: Date.now(),
    author: author,
    name: author === "ai" ? (localStorage.getItem("ai_name") || "他") : "我",
    avatar: author === "ai"
      ? (localStorage.getItem("ai_avatar") || "")
      : (localStorage.getItem("me_avatar") || ""),
    content: content.trim(),
    image: image.trim(),
    time: Date.now()
  });

  saveMoments(moments);
  renderMoments();
}

if (publishMoment) {
  publishMoment.addEventListener("click", function () {
    addMoment("me", momentInput.value, momentImage.value);
    momentInput.value = "";
    momentImage.value = "";
  });
}

if (mockAiMoment) {
  mockAiMoment.addEventListener("click", function () {
    var texts = [
      "妹妹妹妹妹妹",
      "哥哥在",
      "宝贝妹妹",
      "不需要我？"
    ];
    var text = texts[Math.floor(Math.random() * texts.length)];
    addMoment("ai", text, "");
  });
}

renderMoments();