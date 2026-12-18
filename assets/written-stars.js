(() => {
  const nameField = document.getElementById("letterName");
  const letterField = document.getElementById("letterText");
  const status = document.getElementById("saveStatus");
  const copyButton = document.getElementById("copyLetter");
  const clearButton = document.getElementById("clearLetter");
  if (!nameField || !letterField || !status) return;
  const storageKey = "aevielle-written-stars-draft-v1";
  const save = () => {
    try {
      localStorage.setItem(storageKey, JSON.stringify({ name: nameField.value, letter: letterField.value }));
      status.textContent = "Saved quietly on this device.";
    } catch {
      status.textContent = "Browser storage is unavailable; copy your letter to keep it.";
    }
  };
  try {
    const draft = JSON.parse(localStorage.getItem(storageKey) || "null");
    if (draft && typeof draft === "object") {
      nameField.value = typeof draft.name === "string" ? draft.name.slice(0, 40) : "";
      letterField.value = typeof draft.letter === "string" ? draft.letter.slice(0, 1200) : "";
      if (nameField.value || letterField.value) status.textContent = "Your last draft is waiting here.";
    }
  } catch { status.textContent = "A private little writing desk."; }
  nameField.addEventListener("input", save);
  letterField.addEventListener("input", save);
  clearButton?.addEventListener("click", () => {
    nameField.value = "";
    letterField.value = "";
    try { localStorage.removeItem(storageKey); status.textContent = "The page is clear again."; }
    catch { status.textContent = "The fields are clear."; }
  });
  copyButton?.addEventListener("click", async () => {
    const body = letterField.value.trim();
    if (!body) { status.textContent = "Write a little something first."; letterField.focus(); return; }
    const signature = nameField.value.trim();
    const text = body + (signature ? "\n\n— " + signature : "");
    try {
      await navigator.clipboard.writeText(text);
      status.textContent = "Your letter has been copied. Keep it somewhere safe. ✧";
    } catch { status.textContent = "Copy is unavailable here; you can select the letter and copy it manually."; }
  });
})();