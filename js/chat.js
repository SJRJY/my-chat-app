const chatForm = document.getElementById("chatForm");
const chatInput = document.getElementById("chatInput");
const messageList = document.getElementById("messageList");

function scrollToBottom() {
  messageList.scrollTop = messageList.scrollHeight;
}

function addMessage(text, role) {
  const bubble = document.createElement("div");
  bubble.className = "msg " + (role === "me" ? "me" : "ai");
  bubble.textContent = text;
  messageList.appendChild(bubble);
  scrollToBottom();
}

chatForm.addEventListener("submit", function (e) {
  e.preventDefault();

  const text = chatInput.value.trim();
  if (!text) return;

  addMessage(text, "me");
  chatInput.value = "";

  // 先用假回复，后面接 DeepSeek 后端
  setTimeout(function () {
    addMessage(+ text + "（这里以后接回复模型）", "ai");
  }, 600);
});