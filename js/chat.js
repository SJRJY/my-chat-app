var chatForm = document.getElementById("chatForm");
var chatInput = document.getElementById("chatInput");
var messageList = document.getElementById("messageList");
var plusBtn = document.getElementById("plusBtn");
var stickerBtn = document.getElementById("stickerBtn");
var plusPanel = document.getElementById("plusPanel");
var stickerPanel = document.getElementById("stickerPanel");
var stickerGrid = document.getElementById("stickerGrid");
var stickerUpload = document.getElementById("stickerUpload");
var sendBtn = document.getElementById("sendBtn");

var DEFAULT_STICKERS = [
  { id: "e1", type: "emoji", value: "😀" },
  { id: "e2", type: "emoji", value: "😂" },
  { id: "e3", type: "emoji", value: "🥺" },
  { id: "e4", type: "emoji", value: "😤" },
  { id: "e5", type: "emoji", value: "❤️" },
  { id: "e6", type: "emoji", value: "👍" }
];

var chatHistory = [];
var stickerLibrary = [];

function findSticker(id) {
  for (var i = 0; i < stickerLibrary.length; i++) {
    if (stickerLibrary[i].id === id) {
      return stickerLibrary[i];
    }
  }
  return null;
}

/* ---------- 长按删除菜单 ---------- */
var actionOverlayEl = null;
var lastTouchTime = 0;

function closeActionMenu() {
  if (actionOverlayEl && actionOverlayEl.parentNode) {
    actionOverlayEl.parentNode.removeChild(actionOverlayEl);
  }
  actionOverlayEl = null;
}

function deleteMessageById(msgId) {
  var idStr = String(msgId);
  var newList = [];

  for (var i = 0; i < chatHistory.length; i++) {
    if (String(chatHistory[i].id) !== idStr) {
      newList.push(chatHistory[i]);
    }
  }

  chatHistory = newList;

  var nodes = messageList.querySelectorAll(".msg");
  for (var j = 0; j < nodes.length; j++) {
    var node = nodes[j];
    if (node.getAttribute("data-msg-id") === idStr && node.parentNode) {
      node.parentNode.removeChild(node);
    }
  }

  if (sb) {
    sb.from("messages").delete().eq("id", idStr);
  }
}

function openDeleteMenu(msgId) {
  closeActionMenu();

  actionOverlayEl = document.createElement("div");
  actionOverlayEl.style.position = "fixed";
  actionOverlayEl.style.left = "0";
  actionOverlayEl.style.top = "0";
  actionOverlayEl.style.right = "0";
  actionOverlayEl.style.bottom = "0";
  actionOverlayEl.style.background = "rgba(0,0,0,0.35)";
  actionOverlayEl.style.zIndex = "999";
  actionOverlayEl.style.display = "flex";
  actionOverlayEl.style.alignItems = "center";
  actionOverlayEl.style.justifyContent = "center";

  var box = document.createElement("div");
  box.style.background = "#fff";
  box.style.borderRadius = "14px";
  box.style.overflow = "hidden";
  box.style.width = "220px";
  box.style.boxShadow = "0 8px 24px rgba(0,0,0,0.18)";
  box.style.textAlign = "center";

  var delBtn = document.createElement("button");
  delBtn.type = "button";
  delBtn.textContent = "删除这条消息";
  delBtn.style.display = "block";
  delBtn.style.width = "100%";
  delBtn.style.height = "50px";
  delBtn.style.border = "none";
  delBtn.style.borderBottom = "1px solid #eee";
  delBtn.style.background = "#fff";
  delBtn.style.color = "#e53935";
  delBtn.style.fontSize = "16px";

  delBtn.onclick = function () {
    deleteMessageById(msgId);
    closeActionMenu();
  };

  var cancelBtn = document.createElement("button");
  cancelBtn.type = "button";
  cancelBtn.textContent = "取消";
  cancelBtn.style.display = "block";
  cancelBtn.style.width = "100%";
  cancelBtn.style.height = "50px";
  cancelBtn.style.border = "none";
  cancelBtn.style.background = "#fff";
  cancelBtn.style.color = "#333";
  cancelBtn.style.fontSize = "16px";

  cancelBtn.onclick = function () {
    closeActionMenu();
  };

  box.appendChild(delBtn);
  box.appendChild(cancelBtn);
  actionOverlayEl.appendChild(box);

  actionOverlayEl.onclick = function (e) {
    if (e.target === actionOverlayEl) closeActionMenu();
  };

  document.body.appendChild(actionOverlayEl);
}

function bindLongPress(el, msgId) {
  var timer = null;
  var moved = false;

  function start() {
    moved = false;
    clearTimeout(timer);
    timer = setTimeout(function () {
      if (!moved) openDeleteMenu(msgId);
    }, 550);
  }

  function cancel() {
    clearTimeout(timer);
    timer = null;
  }

  el.addEventListener("touchstart", function () {
    lastTouchTime = Date.now();
    start();
  }, { passive: true });

  el.addEventListener("touchmove", function () {
    moved = true;
    cancel();
  }, { passive: true });

  el.addEventListener("touchend", cancel);
  el.addEventListener("touchcancel", cancel);

  el.addEventListener("mousedown", function (e) {
    if (e.button !== 0) return;
    if (Date.now() - lastTouchTime < 1000) return;
    start();
  });

  el.addEventListener("mouseup", cancel);
  el.addEventListener("mouseleave", cancel);

  el.addEventListener("contextmenu", function (e) {
    e.preventDefault();
    cancel();
    openDeleteMenu(msgId);
  });
}

/* ---------- 渲染消息 ---------- */
function renderMessage(msg) {
  var div = document.createElement("div");
  div.className = "msg " + (msg.role === "me" ? "me" : "ai");
  div.setAttribute("data-msg-id", String(msg.id));

  if (msg.type === "emoji") {
    div.classList.add("emoji-only");
    div.textContent = msg.content;
  } else if (msg.type === "sticker") {
    var sticker = findSticker(msg.content);
    if (sticker) {
      if (sticker.type === "emoji") {
        div.classList.add("emoji-only");
        div.textContent = sticker.value;
      } else {
        var img = document.createElement("img");
        img.className = "chat-sticker";
        img.src = sticker.value;
        div.appendChild(img);
      }
    } else {
      div.textContent = "[表情]";
    }
  } else {
    div.textContent = msg.content;
  }

  bindLongPress(div, msg.id);
  messageList.appendChild(div);
}

function renderAllMessages() {
  messageList.innerHTML = "";
  for (var i = 0; i < chatHistory.length; i++) {
    renderMessage(chatHistory[i]);
  }
  messageList.scrollTop = messageList.scrollHeight;
}

function addMessage(role, type, content) {
  var msg = {
    id: String(Date.now()) + "_" + Math.floor(Math.random() * 9999),
    role: role,
    type: type,
    content: content,
    time: Date.now()
  };

  chatHistory.push(msg);
  renderMessage(msg);
  messageList.scrollTop = messageList.scrollHeight;

  if (sb) {
    sb.from("messages").insert([msg]);
  }
  return msg;
}

function renderStickerLibrary() {
  stickerGrid.innerHTML = "";
  for (var i = 0; i < stickerLibrary.length; i++) {
    (function (s) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "sticker-item";

      if (s.type === "emoji") {
        btn.textContent = s.value;
      } else {
        var img = document.createElement("img");
        img.src = s.value;
        btn.appendChild(img);
      }

      btn.onclick = function () {
        addMessage(
          "me",
          s.type === "emoji" ? "emoji" : "sticker",
          s.type === "emoji" ? s.value : s.id
        );
        if (stickerPanel) stickerPanel.classList.remove("open");
        mockAiReply();
      };

      stickerGrid.appendChild(btn);
    })(stickerLibrary[i]);
  }
}

function loadStickers() {
  if (!sb) return;
  sb.from("stickers").select("*").order("time", { ascending: true }).then(function (res) {
    var rows = res && res.data ? res.data : [];
    if (rows.length === 0) {
      var inserts = [];
      for (var i = 0; i < DEFAULT_STICKERS.length; i++) {
        inserts.push({
          id: DEFAULT_STICKERS[i].id,
          type: DEFAULT_STICKERS[i].type,
          value: DEFAULT_STICKERS[i].value,
          time: Date.now() + i
        });
      }
      stickerLibrary = DEFAULT_STICKERS.slice();
      sb.from("stickers").insert(inserts);
    } else {
      stickerLibrary = rows;
    }
    renderStickerLibrary();
    loadMessages();
  });
}

function loadMessages() {
  if (!sb) return;
  sb.from("messages").select("*").order("time", { ascending: true }).then(function (res) {
    chatHistory = res && res.data ? res.data : [];

    if (chatHistory.length === 0) {
      var hello = {
        id: "init_" + Date.now(),
        role: "ai",
        type: "text",
        content: "你好，今天想聊点什么？",
        time: Date.now()
      };
      chatHistory.push(hello);
      sb.from("messages").insert([hello]);
    }

    renderAllMessages();
  });
}

function compressSticker(file, maxSize) {
  maxSize = maxSize || 128;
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
        resolve(canvas.toDataURL("image/jpeg", 0.8));
      };
      img.onerror = reject;
      img.src = e.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

if (stickerUpload) {
  stickerUpload.addEventListener("change", function (e) {
    var files = Array.prototype.slice.call(e.target.files);
    var index = 0;

    function next() {
      if (index >= files.length) {
        renderStickerLibrary();
        e.target.value = "";
        return;
      }

      compressSticker(files[index]).then(function (dataUrl) {
        var item = {
          id: "img_" + Date.now() + "_" + Math.floor(Math.random() * 999),
          type: "image",
          value: dataUrl,
          time: Date.now()
        };
        stickerLibrary.push(item);
        if (sb) sb.from("stickers").insert([item]);
        index++;
        next();
      }).catch(function () {
        index++;
        next();
      });
    }

    next();
  });
}

if (plusBtn) {
  plusBtn.addEventListener("click", function () {
    if (stickerPanel) stickerPanel.classList.remove("open");
    if (plusPanel) plusPanel.classList.toggle("open");
    messageList.scrollTop = messageList.scrollHeight;
  });
}

if (stickerBtn) {
  stickerBtn.addEventListener("click", function () {
    if (plusPanel) plusPanel.classList.remove("open");
    if (stickerPanel) stickerPanel.classList.toggle("open");
    messageList.scrollTop = messageList.scrollHeight;
  });
}

if (chatInput) {
  chatInput.addEventListener("input", function () {
    if (sendBtn) sendBtn.hidden = chatInput.value.trim() === "";
  });
}

function mockAiReply() {
  var textReplies = [
    "收到，我在呢。",
    "嗯，然后呢？",
    "这个我记下来了。",
    "你今天话有点多，我喜欢。"
  ];

  var text = textReplies[Math.floor(Math.random() * textReplies.length)];
  addMessage("ai", "text", text);

  if (Math.random() < 0.6 && stickerLibrary.length) {
    var s = stickerLibrary[Math.floor(Math.random() * stickerLibrary.length)];
    setTimeout(function () {
      if (s.type === "emoji") {
        addMessage("ai", "emoji", s.value);
      } else {
        addMessage("ai", "sticker", s.id);
      }
    }, 300);
  }
}

if (chatForm) {
  chatForm.addEventListener("submit", function (e) {
    e.preventDefault();
    var text = chatInput.value.trim();
    if (!text) return;

    addMessage("me", "text", text);
    chatInput.value = "";
    if (sendBtn) sendBtn.hidden = true;
    if (plusPanel) plusPanel.classList.remove("open");
    if (stickerPanel) stickerPanel.classList.remove("open");

    setTimeout(function () {
      mockAiReply();
    }, 400);
  });
}

onAuthReady(function () {
  loadStickers();
});