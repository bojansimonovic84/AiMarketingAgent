const STORAGE_KEY = "aima_saved_content_v1";

const form = document.getElementById("app-form");
const appNameInput = document.getElementById("app-name");
const appLinkInput = document.getElementById("app-link");
const marketingIdeasEl = document.getElementById("marketing-ideas");
const tiktokEl = document.getElementById("tiktok-script");
const instagramEl = document.getElementById("instagram-post");
const seoEl = document.getElementById("seo-blog");
const saveButton = document.getElementById("save-content");
const saveStatus = document.getElementById("save-status");
const savedItemsEl = document.getElementById("saved-items");
const savedItemTemplate = document.getElementById("saved-item-template");

let currentContent = null;

function seededPick(seedText, options, offset = 0) {
  const seed = [...seedText].reduce((sum, char) => sum + char.charCodeAt(0), 0);
  return options[(seed + offset) % options.length];
}

function generateMarketingIdeas(appName, appLink) {
  const audiences = ["remote teams", "students", "small business owners", "creators"];
  const angles = ["time-saving", "growth-focused", "beginner-friendly", "automation-first"];
  const callsToAction = ["Try it free today", "See it in action", "Book a demo", "Get started now"];

  return Array.from({ length: 5 }, (_, index) => {
    const audience = seededPick(appName, audiences, index);
    const angle = seededPick(appLink, angles, index + 2);
    const cta = seededPick(appName + appLink, callsToAction, index + 4);
    return `Day ${index + 1}: Highlight how ${appName} helps ${audience} with a ${angle} workflow. CTA: ${cta} (${appLink})`;
  });
}

function generateTikTokScript(appName, appLink) {
  return [
    `🎬 Hook (0-3s): "If you use apps every day, stop scrolling!"`,
    `📱 Problem (3-7s): "Most people waste time switching between tools."`,
    `✨ Solution (7-15s): "${appName} keeps your workflow simple and focused in one place."`,
    `🛠 Demo (15-23s): "Show quick before/after: messy process vs ${appName}."`,
    `🚀 CTA (23-30s): "Tap the link in bio and try ${appName}: ${appLink}"`
  ].join("\n");
}

function generateInstagramPost(appName, appLink) {
  return [
    `Caption:`,
    `${appName} helps you spend less time juggling tasks and more time growing what matters.`,
    `If you've been looking for an easier way to stay consistent, this is your sign 👀`,
    `Try it here: ${appLink}`,
    ``,
    `Hashtags:`,
    `#productivity #marketing #saas #buildinpublic #${appName.toLowerCase().replace(/\s+/g, "")}`
  ].join("\n");
}

function generateSeoArticle(appName, appLink) {
  return [
    `Title: How ${appName} Helps Teams Move Faster Without Extra Complexity`,
    ``,
    `Introduction`,
    `${appName} is designed for people who want simple systems that still deliver real results. In a world of overloaded workflows, tools that reduce friction can create a competitive advantage.`,
    ``,
    `Why this matters`,
    `Most teams lose momentum because marketing and execution become fragmented. ${appName} addresses that by giving users a central place to launch and improve campaigns with confidence.`,
    ``,
    `Top benefits`,
    `1. Faster planning and execution`,
    `2. Better consistency across channels`,
    `3. Easier onboarding for new contributors`,
    ``,
    `Conclusion`,
    `If you want a practical system to improve day-to-day output, ${appName} is worth exploring. Visit ${appLink} to learn more and start building momentum.`
  ].join("\n");
}

function renderMarketingIdeas(ideas) {
  marketingIdeasEl.innerHTML = "";
  ideas.forEach((idea) => {
    const li = document.createElement("li");
    li.textContent = idea;
    marketingIdeasEl.appendChild(li);
  });
}

function gatherFullText(content) {
  return [
    `App: ${content.appName}`,
    `Link: ${content.appLink}`,
    ``,
    `Daily Marketing Ideas`,
    ...content.marketingIdeas.map((idea) => `- ${idea}`),
    ``,
    `TikTok Script`,
    content.tiktokScript,
    ``,
    `Instagram Post`,
    content.instagramPost,
    ``,
    `SEO Blog Article`,
    content.seoBlog
  ].join("\n");
}

function copyText(text) {
  return navigator.clipboard.writeText(text);
}

function getSavedItems() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function saveItems(items) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

function renderSavedItems() {
  const items = getSavedItems();
  savedItemsEl.innerHTML = "";

  if (!items.length) {
    savedItemsEl.innerHTML = "<p>No saved content yet.</p>";
    return;
  }

  items.forEach((item) => {
    const fragment = savedItemTemplate.content.cloneNode(true);
    fragment.querySelector(".saved-title").textContent = item.appName;
    fragment.querySelector(".saved-date").textContent = new Date(item.savedAt).toLocaleString();
    fragment.querySelector(".saved-body").textContent = item.fullText;

    fragment.querySelector('[data-role="copy-saved"]').addEventListener("click", async () => {
      await copyText(item.fullText);
      saveStatus.textContent = `Copied saved content for ${item.appName}.`;
    });

    savedItemsEl.appendChild(fragment);
  });
}

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const appName = appNameInput.value.trim();
  const appLink = appLinkInput.value.trim();

  if (!appName || !appLink) {
    saveStatus.textContent = "Please provide both app name and app link.";
    return;
  }

  currentContent = {
    appName,
    appLink,
    marketingIdeas: generateMarketingIdeas(appName, appLink),
    tiktokScript: generateTikTokScript(appName, appLink),
    instagramPost: generateInstagramPost(appName, appLink),
    seoBlog: generateSeoArticle(appName, appLink)
  };

  renderMarketingIdeas(currentContent.marketingIdeas);
  tiktokEl.textContent = currentContent.tiktokScript;
  instagramEl.textContent = currentContent.instagramPost;
  seoEl.textContent = currentContent.seoBlog;
  saveStatus.textContent = "Content generated successfully.";
});

saveButton.addEventListener("click", () => {
  if (!currentContent) {
    saveStatus.textContent = "Generate content before saving.";
    return;
  }

  const fullText = gatherFullText(currentContent);
  const item = {
    ...currentContent,
    fullText,
    savedAt: new Date().toISOString()
  };

  const items = getSavedItems();
  items.unshift(item);
  saveItems(items.slice(0, 20));
  renderSavedItems();
  saveStatus.textContent = `Saved content for ${currentContent.appName}.`;
});

document.querySelectorAll(".copy-btn[data-copy-target]").forEach((button) => {
  button.addEventListener("click", async () => {
    if (!currentContent) {
      saveStatus.textContent = "Generate content before copying.";
      return;
    }

    const targetId = button.getAttribute("data-copy-target");
    const target = document.getElementById(targetId);
    const text = targetId === "marketing-ideas"
      ? currentContent.marketingIdeas.map((idea) => `- ${idea}`).join("\n")
      : target.textContent;

    await copyText(text);
    saveStatus.textContent = `Copied ${button.parentElement.querySelector("h3").textContent}.`;
  });
});

renderSavedItems();
