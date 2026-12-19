var momentsFeed = document.getElementById("momentsFeed");
var momentInput = document.getElementById("momentInput");
var momentImage = document.getElementById("momentImage");
var publishMoment = document.getElementById("publishMoment");
var mockAiMoment = document.getElementById("mockAiMoment");

var moments = [];

function formatMomentTime(ts) {
  var d = new Date(Number(ts) || Date.now());
  return (d.getMonth() + 1) + "月" + d.getDate() + "日 " +
    String(d.getHours()).padStart(2, "0") + ":" +
    String(d.getMinutes()).padStart(2, "0");
}

function renderMoments() {
  if (!momentsFeed) return;
  momentsFeed.innerHTML = "";

  var sorted = moments.slice().sort(function (a, b) {
    return Number(b.time) - Number(a.time);
  });

  for (var i = 0; i < sorted.length; i++) {
    (function (item) {
      var card = document.createElement("div");
      card.className = "moment-card";

      var avatarHtml = item.avatar
        ? '< img src="' + item.avatar + '" alt="">'
        : (item.author === "ai" ? "他" : "我");

      card.innerHTML =
        '<div class="moment-head">' +
          '<div class="moment-avatar">' + avatarHtml + '</div>' +
          '<div class="moment-name">' + (item.author === "ai" ? (item.name || "他") : "我") + '</div>' +
          '<div class="moment-time">' + formatMomentTime(item.time) + '</div>' +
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
    })(sorted[i]);
  }
}

function addMoment(author, content, image) {
  if (!content || !content.trim()) return;

  var item = {
    id: String(Date.now()) + "_" + Math.floor(Math.random() * 9999),
    author: author,
    name: author === "ai"
      ? (localStorage.getItem("ai_name") || "夏以昼")
      : "我",
    avatar: author === "ai"
      ? (localStorage.getItem("ai_avatar") || "")
      : (localStorage.getItem("me_avatar") || ""),
    content: content.trim(),
    image: image ? image.trim() : "",
    time: Date.now()
  };

  moments.push(item);
  renderMoments();

  if (sb) {
    sb.from("posts").insert([item]);
  }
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
      "刚刚想起你说过的话，记下来了。",
      "今天有点安静，你在干嘛？",
      "分享一首刚才听到的歌。",
      "提醒你一句：别忘了休息。"
    ];
    var text = texts[Math.floor(Math.random() * texts.length)];
    addMoment("ai", text, "");
  });
}

onAuthReady(function () {
  if (!sb) return;
  sb.from("posts").select("*").order("time", { ascending: false }).then(function (res) {
    moments = res && res.data ? res.data : [];
    renderMoments();
  });
});