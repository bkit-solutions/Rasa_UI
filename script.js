const chatBox = document.getElementById("chat-box");
const userInput = document.getElementById("userInput");
const sendBtn = document.getElementById("sendBtn");
const micBtn = document.getElementById("micBtn");

const recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
recognition.lang = 'en-US';

function addMessage(text, sender) {
  const msgDiv = document.createElement("div");
  msgDiv.className = sender === "user" ? "user-msg" : "bot-msg";
  msgDiv.textContent = text;
  chatBox.appendChild(msgDiv);
  chatBox.scrollTop = chatBox.scrollHeight;

  if (sender === "bot") speak(text);
}

function addImage(url) {
  const imgDiv = document.createElement("div");
  imgDiv.className = "bot-msg";
  const img = document.createElement("img");
  img.src = url;
  img.alt = "bot image";
  img.style.maxWidth = "100%";
  img.style.borderRadius = "10px";
  img.style.marginTop = "8px";
  img.style.boxShadow = "0 4px 12px rgba(0,0,0,0.1)";
  imgDiv.appendChild(img);
  chatBox.appendChild(imgDiv);
  chatBox.scrollTop = chatBox.scrollHeight;
}

function botTypingSimulation(callback) {
  const typingIndicator = document.createElement("div");
  typingIndicator.className = "bot-msg";
  typingIndicator.textContent = "Typing...";
  typingIndicator.style.opacity = "0.6";
  chatBox.appendChild(typingIndicator);
  chatBox.scrollTop = chatBox.scrollHeight;
  setTimeout(() => {
    chatBox.removeChild(typingIndicator);
    callback();
  }, 800 + Math.random() * 800);
}

function speak(text) {
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = 'en-US';
  window.speechSynthesis.speak(utter);
}

function sendMessage(msg) {
  if (!msg.trim()) return;
  addMessage(msg, "user");
  userInput.value = "";
  
  botTypingSimulation(() => {
    fetch("http://localhost:5005/webhooks/rest/webhook", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sender: "user", message: msg }),
    })
    .then(res => res.json())
    .then(data => {
      data.forEach(response => {
        if (response.text) addMessage(response.text, "bot");
        if (response.image) addImage(response.image);  // 👈 display image
      });
    })
    .catch(err => addMessage("😞 Oops! Try again.", "bot"));
  });
}

sendBtn.onclick = () => sendMessage(userInput.value);
userInput.addEventListener("keypress", e => {
  if (e.key === "Enter") sendMessage(userInput.value);
});

micBtn.onclick = () => recognition.start();
recognition.onresult = e => sendMessage(e.results[0][0].transcript);
