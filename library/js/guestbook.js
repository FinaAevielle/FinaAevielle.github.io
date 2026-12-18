(() => {
  const config = window.AEVIELLE_SUPABASE || {};
  const configured = config.url && config.anonKey &&
    !config.url.includes("YOUR_SUPABASE") && !config.anonKey.includes("YOUR_SUPABASE");
  const client = configured && window.supabase
    ? window.supabase.createClient(config.url, config.anonKey)
    : null;

  const $ = (id) => document.getElementById(id);
  $("year").textContent = new Date().getFullYear();

  function setStatus(id, message, isError = false) {
    const node = $(id);
    node.textContent = message;
    node.classList.toggle("error", isError);
  }
  function count(inputId, outputId, max) {
    const input = $(inputId), output = $(outputId);
    const update = () => output.textContent = input.value.length + " / " + max;
    input.addEventListener("input", update);
    update();
  }
  count("guestMessage", "guestCount", 1000);
  count("feedbackMessage", "feedbackCount", 3000);

  function escapeHTML(value = "") {
    return String(value).replace(/[&<>"']/g, c => ({
      "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
    }[c]));
  }
  function prettyDate(value) {
    return new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(new Date(value));
  }
  function showSetupNotice() {
    $("guestNotes").innerHTML = '<p class="quiet">The guestbook is being prepared. Its first notes will appear here soon. ♡</p>';
    setStatus("guestStatus", "The message box will open once the library database is connected.");
    setStatus("feedbackStatus", "Private letters will be available once the library database is connected.");
    document.querySelectorAll("form button").forEach(button => button.disabled = true);
  }
  async function loadStories() {
    try {
      const response = await fetch("data/books.json");
      if (!response.ok) return;
      const data = await response.json();
      (data.books || []).forEach(book => {
        const option = document.createElement("option");
        option.value = book.title;
        option.textContent = book.title;
        $("feedbackStory").append(option);
      });
    } catch (_) { /* The story selector remains optional. */ }
  }
  async function loadNotes() {
    const { data, error } = await client.from("guestbook_notes")
      .select("display_name,message,created_at")
      .eq("status", "approved")
      .order("created_at", { ascending: false })
      .limit(30);
    if (error) throw error;
    if (!data.length) {
      $("guestNotes").innerHTML = '<p class="quiet">No notes just yet. Yours could be the first little light. ♡</p>';
      return;
    }
    $("guestNotes").innerHTML = data.map(note =>
      '<article class="note-card"><p>' + escapeHTML(note.message) +
      '</p><footer><span>' + escapeHTML(note.display_name || "Anonymous") +
      '</span><time>' + escapeHTML(prettyDate(note.created_at)) + '</time></footer></article>'
    ).join("");
  }

  $("guestbookForm").addEventListener("submit", async event => {
    event.preventDefault();
    if (!client) return;
    const button = event.currentTarget.querySelector("button");
    const message = $("guestMessage").value.trim();
    if (!message) return setStatus("guestStatus", "Please write a little note first.", true);
    button.disabled = true;
    setStatus("guestStatus", "Sending your note…");
    const displayName = $("guestName").value.trim() || "Anonymous";
    const { error } = await client.from("guestbook_notes").insert({
      display_name: displayName,
      message,
      status: "pending"
    });
    button.disabled = false;
    if (error) {
      setStatus("guestStatus", "Your note could not be sent. Please try again in a little while.", true);
      return;
    }
    event.currentTarget.reset();
    $("guestCount").textContent = "0 / 1000";
    setStatus("guestStatus", "Your note has arrived safely. It will appear after the librarian approves it. Thank you. ♡");
  });

  $("feedbackForm").addEventListener("submit", async event => {
    event.preventDefault();
    if (!client) return;
    const button = event.currentTarget.querySelector("button");
    const message = $("feedbackMessage").value.trim();
    if (!message) return setStatus("feedbackStatus", "Please write your letter first.", true);
    button.disabled = true;
    setStatus("feedbackStatus", "Sending your private letter…");
    const { error } = await client.from("private_feedback").insert({
      display_name: $("feedbackName").value.trim() || "Anonymous",
      category: $("feedbackType").value,
      story_title: $("feedbackStory").value || null,
      message
    });
    button.disabled = false;
    if (error) {
      setStatus("feedbackStatus", "Your letter could not be sent. Please try again in a little while.", true);
      return;
    }
    event.currentTarget.reset();
    $("feedbackCount").textContent = "0 / 3000";
    setStatus("feedbackStatus", "Your letter has been delivered privately. Thank you for trusting me with it. ♡");
  });

  loadStories();
  if (!client) showSetupNotice();
  else loadNotes().catch(() => {
    $("guestNotes").innerHTML = '<p class="quiet">The guestbook is resting for a moment. Please refresh later. ♡</p>';
  });
})();