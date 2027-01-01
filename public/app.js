const messages = document.querySelector("#messages");
const prompt = document.querySelector("#prompt");
const composer = document.querySelector("#composer");
const tabs = [...document.querySelectorAll(".tab")];
const filePanel = document.querySelector("#filePanel");
const fileInput = document.querySelector("#fileInput");
const fileHelp = document.querySelector("#fileHelp");
const voiceToggle = document.querySelector("#voiceToggle");

let mode = "chat";
let lastAssistantText = "";

function addMessage(text, type = "assistant") {
  const article = document.createElement("article");
  article.className = `message ${type}`;
  article.textContent = text;
  messages.append(article);
  messages.scrollTop = messages.scrollHeight;
  if (type === "assistant") lastAssistantText = text;
  return article;
}

tabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    tabs.forEach((item) => item.classList.remove("active"));
    tab.classList.add("active");
    mode = tab.dataset.mode;
    const usesFile = mode === "image" || mode === "video";
    filePanel.classList.toggle("hidden", !usesFile);
    fileInput.accept = mode === "video" ? "video/*" : "image/*";
    fileHelp.textContent = usesFile ? `Choose a ${mode} to analyze.` : "";
    prompt.placeholder = mode === "search" ? "What should I search for?" : "Ask the AI...";
  });
});

async function readFileAsBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(",")[1]);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

composer.addEventListener("submit", async (event) => {
  event.preventDefault();
  const text = prompt.value.trim();
  if (!text && mode !== "image" && mode !== "video") return;
  if (text) addMessage(text, "user");
  prompt.value = "";

  try {
    let response;
    if (mode === "search") {
      response = await fetch("/api/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: text }),
      });
    } else if (mode === "image" || mode === "video") {
      if (!fileInput.files[0]) throw new Error(`Choose a ${mode} file first.`);
      const file = fileInput.files[0];
      const data = await readFileAsBase64(file);
      response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: mode, mimeType: file.type, data }),
      });
    } else {
      response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text }),
      });
    }

    const body = await response.json();
    if (!response.ok) throw new Error(body.error || "Request failed");

    if (mode === "search") {
      const article = addMessage("Search results", "assistant");
      body.items.forEach((item) => {
        const link = document.createElement("a");
        link.className = "search-result";
        link.href = item.link;
        link.target = "_blank";
        link.rel = "noreferrer";
        link.textContent = item.title;
        article.append(document.createElement("br"), link);
        article.append(document.createTextNode(item.snippet || ""));
      });
    } else {
      addMessage(body.text);
    }
  } catch (error) {
    addMessage(error.message, "error");
  }
});

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
if (window.AndroidSpeech) {
  window.onAndroidSpeechResult = (transcript) => {
    prompt.value = transcript;
  };
  voiceToggle.addEventListener("click", () => window.AndroidSpeech.start());
} else if (SpeechRecognition) {
  const recognition = new SpeechRecognition();
  recognition.continuous = false;
  recognition.interimResults = true;
  voiceToggle.addEventListener("click", () => recognition.start());
  recognition.addEventListener("start", () => voiceToggle.classList.add("listening"));
  recognition.addEventListener("end", () => voiceToggle.classList.remove("listening"));
  recognition.addEventListener("result", (event) => {
    prompt.value = [...event.results].map((result) => result[0].transcript).join("");
  });
} else {
  voiceToggle.disabled = true;
  voiceToggle.title = "Voice input is not supported by this browser";
}

document.querySelector("#speakButton").addEventListener("click", () => {
  if (!lastAssistantText) return;
  speechSynthesis.cancel();
  speechSynthesis.speak(new SpeechSynthesisUtterance(lastAssistantText));
});
