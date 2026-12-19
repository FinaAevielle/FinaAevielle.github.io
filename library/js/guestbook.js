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
    let currentNote = 0;
    $("guestNotes").innerHTML =
      '<div class="notes-carousel" aria-label="Approved guestbook notes">' +
        '<div class="notes-carousel-top">' +
          '<span class="notes-page" id="notesPage" aria-live="polite">1 / ' + data.length + '</span>' +
          '<div class="notes-controls">' +
            '<button type="button" class="notes-arrow" id="notesPrev" aria-label="Previous note" disabled>←</button>' +
            '<button type="button" class="notes-arrow" id="notesNext" aria-label="Next note"' + (data.length < 2 ? ' disabled' : '') + '>→</button>' +
          '</div>' +
        '</div>' +
        '<div class="notes-stage" id="notesStage" aria-live="polite">' +
          renderNote(data[0]) +
        '</div>' +
      '</div>';
    setupNotesCarousel(data);
  }

  function renderNote(note, animationClass = "") {
    return '<article class="note-card ' + animationClass + '"><p>' + escapeHTML(note.message) +
      '</p><footer><span>' + escapeHTML(note.display_name || "Anonymous") +
      '</span><time>' + escapeHTML(prettyDate(note.created_at)) + '</time></footer></article>';
  }

  function setupNotesCarousel(notes) {
    const stage = $("notesStage");
    const previous = $("notesPrev");
    const next = $("notesNext");
    const page = $("notesPage");
    if (!stage || !previous || !next || !page) return;

    let current = 0;
    let changing = false;

    const update = () => {
      page.textContent = (current + 1) + " / " + notes.length;
      previous.disabled = changing || current === 0;
      next.disabled = changing || current === notes.length - 1;
    };

    const changeNote = (direction) => {
      const target = current + direction;
      if (changing || target < 0 || target >= notes.length) return;
      changing = true;
      update();

      const outgoing = stage.querySelector(".note-card");
      const exitClass = direction > 0 ? "note-exit-left" : "note-exit-right";
      const enterClass = direction > 0 ? "note-enter-right" : "note-enter-left";
      outgoing.classList.add(exitClass);

      window.setTimeout(() => {
        current = target;
        stage.innerHTML = renderNote(notes[current], enterClass);
        const incoming = stage.querySelector(".note-card");
        incoming.addEventListener("animationend", () => incoming.classList.remove(enterClass), { once: true });
        window.setTimeout(() => {
          incoming.classList.remove(enterClass);
          changing = false;
          update();
        }, 520);
      }, 300);
    };

    previous.addEventListener("click", () => changeNote(-1));
    next.addEventListener("click", () => changeNote(1));
    stage.addEventListener("keydown", event => {
      if (event.key === "ArrowLeft") changeNote(-1);
      if (event.key === "ArrowRight") changeNote(1);
    });
    update();
  }

  // A database insert can succeed even when the browser never receives its response.
  // Bound the waiting state so visitors are never left on "Sending..." indefinitely.
  function withTimeout(request, milliseconds = 20000) {
    let timer;
    return Promise.race([
      Promise.resolve(request),
      new Promise((_, reject) => {
        timer = window.setTimeout(() => reject(new Error("REQUEST_TIMEOUT")), milliseconds);
      })
    ]).finally(() => window.clearTimeout(timer));
  }

  $("guestbookForm").addEventListener("submit", async event => {
    event.preventDefault();
    if (!client) return;
    const form = event.currentTarget;
    const button = form.querySelector("button");
    const message = $("guestMessage").value.trim();
    if (!message) return setStatus("guestStatus", "Please write a little note first.", true);

    button.disabled = true;
    setStatus("guestStatus", "Sending your note…");
    const displayName = $("guestName").value.trim() || "Anonymous";

    try {
      const { error } = await withTimeout(client.from("guestbook_notes").insert({
        display_name: displayName,
        message,
        status: "pending"
      }));
      if (error) throw error;

      form.reset();
      $("guestCount").textContent = "0 / 1000";
      setStatus("guestStatus", "Your note has arrived safely. It will appear after the librarian approves it. Thank you. ♡");
    } catch (error) {
      console.error("Guestbook submission failed:", error);
      if (error?.message === "REQUEST_TIMEOUT") {
        setStatus("guestStatus", "We couldn't confirm the response in time. Your note may already have arrived, so please wait before trying again. ♡", true);
      } else {
        setStatus("guestStatus", "Your note could not be confirmed. Please try again in a little while.", true);
      }
    } finally {
      button.disabled = false;
    }
  });

  $("feedbackForm").addEventListener("submit", async event => {
    event.preventDefault();
    if (!client) return;
    const form = event.currentTarget;
    const button = form.querySelector("button");
    const message = $("feedbackMessage").value.trim();
    if (!message) return setStatus("feedbackStatus", "Please write your letter first.", true);

    button.disabled = true;
    setStatus("feedbackStatus", "Sending your private letter…");

    try {
      const { error } = await withTimeout(client.from("private_feedback").insert({
        display_name: $("feedbackName").value.trim() || "Anonymous",
        category: $("feedbackType").value,
        story_title: $("feedbackStory").value || null,
        message
      }));
      if (error) throw error;

      form.reset();
      $("feedbackCount").textContent = "0 / 3000";
      setStatus("feedbackStatus", "Your letter has been delivered privately. Thank you for trusting me with it. ♡");
    } catch (error) {
      console.error("Private feedback submission failed:", error);
      if (error?.message === "REQUEST_TIMEOUT") {
        setStatus("feedbackStatus", "We couldn't confirm the response in time. Your letter may already have arrived, so please wait before trying again. ♡", true);
      } else {
        setStatus("feedbackStatus", "Your letter could not be confirmed. Please try again in a little while.", true);
      }
    } finally {
      button.disabled = false;
    }
  });

  loadStories();
  if (!client) showSetupNotice();
  else loadNotes().catch(() => {
    $("guestNotes").innerHTML = '<p class="quiet">The guestbook is resting for a moment. Please refresh later. ♡</p>';
  });
})();