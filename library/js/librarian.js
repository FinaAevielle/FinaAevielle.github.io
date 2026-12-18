(() => {
  const config = window.AEVIELLE_SUPABASE || {};
  const client = window.supabase && config.url && config.anonKey
    ? window.supabase.createClient(config.url, config.anonKey)
    : null;
  const $ = id => document.getElementById(id);
  const loginPanel = $("loginPanel"), deskPanel = $("deskPanel");
  let currentTab = "pending";
  let notesCache = [];
  let lettersCache = [];

  function status(id, message, error = false) {
    const el = $(id);
    el.textContent = message;
    el.classList.toggle("error", error);
  }
  function safe(value = "") {
    return String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  }
  function date(value) {
    return new Intl.DateTimeFormat(undefined, {dateStyle:"medium", timeStyle:"short"}).format(new Date(value));
  }
  function showLogin(message = "") {
    loginPanel.classList.remove("hidden");
    deskPanel.classList.add("hidden");
    status("loginStatus", message);
  }
  function showDesk(user) {
    loginPanel.classList.add("hidden");
    deskPanel.classList.remove("hidden");
    $("signedInAs").textContent = user.email || "Authorised librarian";
  }
  function empty(message) {
    $("deskContent").innerHTML = '<div class="empty-state">' + safe(message) + '</div>';
  }
  async function verifyLibrarian(user) {
    const {data, error} = await client.from("librarian_access").select("user_id").eq("user_id", user.id).maybeSingle();
    if (error) throw error;
    return Boolean(data);
  }
  async function loadDesk() {
    status("deskStatus", "Opening the drawers…");
    const [pending, approved, letters] = await Promise.all([
      client.from("guestbook_notes").select("id,display_name,message,status,created_at").eq("status","pending").order("created_at",{ascending:false}),
      client.from("guestbook_notes").select("id,display_name,message,status,created_at").eq("status","approved").order("created_at",{ascending:false}),
      client.from("private_feedback").select("id,display_name,category,story_title,message,created_at").order("created_at",{ascending:false})
    ]);
    for (const result of [pending, approved, letters]) if (result.error) throw result.error;
    notesCache = [...pending.data, ...approved.data];
    lettersCache = letters.data;
    $("pendingCount").textContent = pending.data.length;
    $("approvedCount").textContent = approved.data.length;
    $("letterCount").textContent = letters.data.length;
    status("deskStatus", "");
    renderTab();
  }
  function noteCard(note) {
    const label = note.status === "approved" ? "Published" : "Awaiting review";
    const actions = note.status === "pending"
      ? '<button class="action approve" data-action="approve" data-id="' + note.id + '">Approve</button><button class="action reject" data-action="reject" data-id="' + note.id + '">Reject</button>'
      : '<button class="action reject" data-action="reject" data-id="' + note.id + '">Unpublish</button>';
    return '<article class="entry"><div class="entry-head"><strong>' + safe(note.display_name || "Anonymous") + '</strong><time>' + safe(date(note.created_at)) + '</time></div><p>' + safe(note.message) + '</p><div class="entry-foot"><span class="entry-tag">' + label + '</span><div class="entry-actions">' + actions + '<button class="action delete" data-action="delete" data-id="' + note.id + '">Delete</button></div></div></article>';
  }
  function letterCard(letter) {
    return '<article class="entry"><div class="entry-head"><strong>' + safe(letter.display_name || "Anonymous") + '</strong><time>' + safe(date(letter.created_at)) + '</time></div><div class="entry-foot"><span class="entry-tag">' + safe(letter.category) + '</span><small>' + safe(letter.story_title || "No specific story") + '</small></div><p>' + safe(letter.message) + '</p></article>';
  }
  function renderTab() {
    document.querySelectorAll(".tab").forEach(button => button.classList.toggle("active", button.dataset.tab === currentTab));
    if (currentTab === "pending") {
      const rows = notesCache.filter(note => note.status === "pending");
      $("deskContent").innerHTML = rows.length ? rows.map(noteCard).join("") : "";
      if (!rows.length) empty("No notes are waiting for approval. The wall is peaceful. ♡");
    } else if (currentTab === "published") {
      const rows = notesCache.filter(note => note.status === "approved");
      $("deskContent").innerHTML = rows.length ? rows.map(noteCard).join("") : "";
      if (!rows.length) empty("No notes have been published yet.");
    } else {
      $("deskContent").innerHTML = lettersCache.length ? lettersCache.map(letterCard).join("") : "";
      if (!lettersCache.length) empty("No private letters have arrived yet. ♡");
    }
  }
  async function handleAction(button) {
    const id = button.dataset.id, action = button.dataset.action;
    button.disabled = true;
    status("deskStatus", "Saving your changes…");
    let result;
    if (action === "delete") {
      if (!window.confirm("Permanently delete this guestbook note?")) { button.disabled = false; status("deskStatus",""); return; }
      result = await client.from("guestbook_notes").delete().eq("id", id);
    } else {
      result = await client.from("guestbook_notes").update({status: action === "approve" ? "approved" : "rejected"}).eq("id", id);
    }
    if (result.error) {
      status("deskStatus", "That change could not be saved. Please try again.", true);
      button.disabled = false;
      return;
    }
    await loadDesk();
    status("deskStatus", "Your library has been updated. ♡");
  }

  if (!client) {
    showLogin("The library connection is not configured yet.");
    $("loginForm").addEventListener("submit", event => event.preventDefault());
    return;
  }
  $("loginForm").addEventListener("submit", async event => {
    event.preventDefault();
    const button = event.currentTarget.querySelector("button");
    button.disabled = true;
    status("loginStatus", "Checking your credentials…");
    const {data, error} = await client.auth.signInWithPassword({email:$("email").value.trim(), password:$("password").value});
    if (error) {
      status("loginStatus", "Sign-in failed. Check your email and password, then try again.", true);
      button.disabled = false;
      return;
    }
    try {
      if (!await verifyLibrarian(data.user)) {
        await client.auth.signOut();
        showLogin("This account is not authorised as the librarian.");
      } else {
        showDesk(data.user);
        await loadDesk();
      }
    } catch (err) {
      await client.auth.signOut();
      showLogin("We couldn't verify librarian access. Please check the database setup.");
    }
    button.disabled = false;
  });
  $("signOutButton").addEventListener("click", async () => {
    await client.auth.signOut();
    showLogin("You have safely signed out.");
  });
  document.querySelectorAll(".tab").forEach(button => button.addEventListener("click", () => {
    currentTab = button.dataset.tab;
    renderTab();
  }));
  $("deskContent").addEventListener("click", event => {
    const button = event.target.closest("button[data-action]");
    if (button) handleAction(button);
  });
  client.auth.getSession().then(async ({data}) => {
    const user = data.session && data.session.user;
    if (!user) return showLogin();
    try {
      if (!await verifyLibrarian(user)) { await client.auth.signOut(); return showLogin("This account is not authorised as the librarian."); }
      showDesk(user);
      await loadDesk();
    } catch (_) {
      await client.auth.signOut();
      showLogin("We couldn't verify librarian access. Please check the database setup.");
    }
  });
})();