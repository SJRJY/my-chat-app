const chatForm = document.getElementById("chatForm");
const chatInput = document.getElementById("chatInput");
const messageList = document.getElementById("messageList");
const plusBtn = document.getElementById("plusBtn");
const stickerBtn = document.getElementById("stickerBtn");
const plusPanel = document.getElementById("plusPanel");
const stickerPanel = document.getElementById("stickerPanel");
const stickerGrid = document.getElementById("stickerGrid");
const stickerUpload = document.getElementById("stickerUpload");
const sendBtn = document.getElementById("sendBtn");

const CHAT_KEY = "chat_history_v1";
const STICKER_KEY = "sticker_library_v1";

const DEFAULT_STICKERS = [
  { id: "e1", type: "emoji", value: "😀" },
  { id: "e2", type: "emoji", value: "😂" },
  { id: "e3", type: "emoji", value: "🥺" },
  { id: "e4", type: "emoji", value: "😤" },
  { id: "e5", type: "emoji", value: "❤️" },
  { id: "e6", type: "emoji", value: "👍" }
];

function loadJSON(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) || fallback;
  } catch {
    return fallback;
  }
}

function saveJSON(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

let chatHistory = loadJSON(CHAT_KEY, []);
let stickerLibrary = loadJSON(STICKER_KEY, DEFAULT_STICKERS);

if (!Array.isArray(stickerLibrary) || stickerLibrary.length === 0) {
  stickerLibrary = DEFAULT_STICKERS;
  saveJSON(STICKER_KEY, stickerLibrary);
}

function findSticker(id) {
  return stickerLibrary.find(s => s.id === id);
}

function renderMessage(msg, append = true) {
  const div = document.createElement("div");
  div.className = "msg " + (msg.role === "me" ? "me" : "ai");

  if (msg.type === "emoji") {
    div.classList.add("emoji-only");
    div.textContent = msg.content;
  } else if (msg.type === "sticker") {
    const sticker = findSticker(msg.content);
    if (sticker) {
      if (sticker.type === "emoji") {
        div.classList.add("emoji-only");
        div.textContent = sticker.value;
      } else {
        const img = document.createElement("img");
        img.className = "chat-sticker";
        img.src = sticker.value;
        div.appendChild(img);
      }
    } else {
      div.textContent = "[表情不存在]";
    }
  } else {
    div.textContent = msg.content;
  }

  if (append) messageList.appendChild(div);
  return div;
}

function renderAllMessages() {
  messageList.innerHTML = "";

  if (chatHistory.length === 0) {
    chatHistory.push({
      id: Date.now(),
      role: "ai",
      type: "text",
      content: "你好，今天想聊点什么？",
      time: Date.now()
    });
    saveJSON(CHAT_KEY, chatHistory);
  }

  chatHistory.forEach(m => renderMessage(m));
  messageList.scrollTop = messageList.scrollHeight;
}

function addMessage(role, type, content) {
  const msg = {
    id: Date.now() + Math.random(),
    role,
    type,
    content,
    time: Date.now()
  };
  chatHistory.push(msg);
  saveJSON(CHAT_KEY, chatHistory);
  renderMessage(msg);
  messageList.scrollTop = messageList.scrollHeight;
  return msg;
}

function renderStickerLibrary() {
  stickerGrid.innerHTML = "";
  stickerLibrary.forEach(s => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "sticker-item";

    if (s.type === "emoji") {
      btn.textContent = s.value;
    } else {
      const img = document.createElement("img");
      img.src = s.value;
      btn.appendChild(img);
    }

    btn.onclick = () => {
      addMessage(
        "me",
        s.type === "emoji" ? "emoji" : "sticker",
        s.type === "emoji" ? s.value : s.id
      );
      stickerPanel.classList.remove("open");
      mockAiReply();
    };

    stickerGrid.appendChild(btn);
  });
}

function compressSticker(file, maxSize = 128) {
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
        resolve(canvas.toDataURL("image/jpeg", 0.8));
      };
      img.onerror = reject;
      img.src = e.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

stickerUpload?.addEventListener("change", async e => {
  const files = [...e.target.files];
  for (const file of files) {
    try {
      const dataUrl = await compressSticker(file);
      stickerLibrary.push({
        id: "img_" + Date.now() + Math.random().toString(36).slice(2, 6),
        type: "image",
        value: dataUrl
      });
    } catch {}
  }
  saveJSON(STICKER_KEY, stickerLibrary);
  renderStickerLibrary();
  e.target.value = "";
});

plusBtn?.addEventListener("click", () => {
  stickerPanel.classList.remove("open");
  plusPanel.classList.toggle("open");
  messageList.scrollTop = messageList.scrollHeight;
});

stickerBtn?.addEventListener("click", () => {
  plusPanel.classList.remove("open");
  stickerPanel.classList.toggle("open");
  messageList.scrollTop = messageList.scrollHeight;
});

chatInput?.addEventListener("input", () => {
  sendBtn.hidden = chatInput.value.trim() === "";
});

function mockAiReply() {
  const textReplies = [
    "收到，我在呢。",
    "嗯，然后呢？",
    "这个我记下来了。",
    "你今天话有点多，我喜欢。"
  ];

  const text = textReplies[Math.floor(Math.random() * textReplies.length)];
  addMessage("ai", "text", text);

  if (Math.random() < 0.6 && stickerLibrary.length) {
    const s = stickerLibrary[Math.floor(Math.random() * stickerLibrary.length)];
    setTimeout(() => {
      if (s.type === "emoji") {
        addMessage("ai", "emoji", s.value);
      } else {
        addMessage("ai", "sticker", s.id);
      }
    }, 300);
  }
}

chatForm.addEventListener("submit", e => {
  e.preventDefault();
  const text = chatInput.value.trim();
  if (!text) return;

  addMessage("me", "text", text);
  chatInput.value = "";
  sendBtn.hidden = true;
  plusPanel.classList.remove("open");
  stickerPanel.classList.remove("open");

  setTimeout(() => {
    mockAiReply();
  }, 400);
});

renderAllMessages();
renderStickerLibrary();