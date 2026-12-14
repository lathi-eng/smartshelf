const SHARED_PW = "shelf123";
const OWNER_PW = "owner123";
const SESSIONS_KEY = "ss2_staff_sessions";
const ACTIVITIES_KEY = "ss2_staff_activities";

const CATS = {
  Food: { icon: "🍎", cond: "Cool and dry", rule: "Keep cool and dry, away from chemicals and strong odours." },
  Glassware: { icon: "🥂", cond: "Padded, shock-safe", rule: "Padded, low-vibration shelves to prevent breakage." },
  Chemicals: { icon: "🧪", cond: "Ventilated, hazard-rated", rule: "Ventilated, hazard-rated shelves, kept separate from other goods." },
  Electronics: { icon: "🔌", cond: "Dry, anti-static", rule: "Dry, anti-static storage away from moisture." },
  Packaging: { icon: "📦", cond: "Standard", rule: "Standard bulk shelving for light, bulky items." }
};

const ZONES = {
  A: { label: "Small & light", l: [5, 30], w: [5, 25], h: [3, 30], kg: [0.05, 5] },
  B: { label: "Medium", l: [15, 45], w: [10, 35], h: [5, 30], kg: [0.1, 10] },
  C: { label: "Large", l: [20, 70], w: [15, 50], h: [8, 45], kg: [1, 25] },
  D: { label: "Bulky & heavy", l: [30, 100], w: [25, 70], h: [15, 80], kg: [5, 60] }
};

const SEED = {
  Food: [["Packaged Snacks", 20, 15, 12, 2, "High", 10], ["Rice Bag 5 kg", 35, 25, 10, 5, "Medium", 4], ["Canned Beans Pack", 30, 20, 12, 4, "Medium", 8], ["Cooking Oil Carton", 30, 22, 25, 6, "Low", 6]],
  Glassware: [["Drinking Glass Set", 30, 22, 20, 3, "High", 4], ["Glass Jars Carton", 35, 25, 25, 6, "Medium", 1], ["Wine Glass Box", 32, 24, 28, 4, "Medium", 3], ["Glass Vases", 25, 25, 35, 5, "Low", 4]],
  Chemicals: [["Lab Cleaner 5L", 25, 20, 30, 5, "High", 4], ["Acid Reagent Bottles", 30, 20, 28, 4, "Medium", 2], ["Solvent Drum Small", 28, 28, 35, 8, "Low", 2], ["Spill Control Kit", 35, 25, 20, 3, "High", 3]],
  Electronics: [["Wireless Mouse", 12, 8, 5, 0.2, "High", 40], ["Keyboard Carton", 45, 15, 6, 3, "Medium", 10], ["Power Banks Box", 25, 18, 10, 2, "High", 20], ["Router Pack", 25, 20, 10, 1.5, "Low", 8]],
  Packaging: [["Cardboard Boxes Bundle", 40, 30, 10, 3, "High", 20], ["Bubble Wrap Rolls", 35, 30, 30, 1, "Medium", 1], ["Packing Tape Carton", 30, 22, 15, 4, "Low", 12], ["Stretch Film Rolls", 30, 30, 35, 6, "Medium", 4]]
};

const EXTRA_SAMPLE = {
  Food: [["Dry Pasta Cases", 25, 20, 15, 3.5, "High", 6], ["Bulk Flour Sacks", 55, 40, 25, 25, "Low", 3]],
  Glassware: [["Lab Beaker Crates", 28, 22, 18, 3.2, "High", 5], ["Tempered Bowl Sets", 42, 34, 28, 9, "Low", 2]],
  Chemicals: [["Buffer Solution Case", 24, 18, 20, 4.2, "High", 5], ["Industrial Degreaser", 50, 40, 40, 20, "Low", 2]],
  Electronics: [["USB-C Dock Cartons", 22, 16, 12, 1.8, "High", 12], ["27-inch Monitor Crates", 65, 45, 40, 18, "Medium", 2]],
  Packaging: [["Mailer Pouch Cases", 25, 20, 14, 2.5, "High", 10], ["Heavy Pallet Wrap", 50, 42, 35, 14, "Low", 3]]
};

const BASE = [
  ["A-01", "A", 50, 40, 35, "Easy access"],
  ["A-02", "A", 60, 45, 40, "Easy access"],
  ["B-01", "B", 45, 35, 30, "Standard"],
  ["B-02", "B", 40, 35, 30, "Standard"],
  ["C-01", "C", 70, 50, 45, "High level"],
  ["C-02", "C", 35, 30, 25, "High level"],
  ["D-01", "D", 100, 60, 70, "Standard"]
];

const PLACED = ["A-01", "B-02", "", "C-01"];
const PACK_TYPES = ["Carton", "Pallet", "Sack", "Drum", "Crate", "Box", "Bundle"];
const PACK_DEFAULT = { Food: "Carton", Glassware: "Carton", Chemicals: "Carton", Electronics: "Carton", Packaging: "Bundle" };
const CONDS = ["Cool and dry", "Padded, shock-safe", "Ventilated, hazard-rated", "Dry, anti-static", "Standard", "Special"];
const RACK_COLORS = ["#2563eb", "#0d9488", "#d97706", "#4f46e5", "#e11d48", "#334155"];

let cat = ls("ss_cat") || "";
let products = [];
let shelves = [];
let movements = [];
let curUser = "";
let curRole = sGet("ss_role") === "owner" ? "owner" : "staff";
let curSessionId = sGet("ss_session_id") || "";
let loginRoleSelection = "staff";
let selectedRackShelf = "";
let selectedOwnerSessionId = "";

let sessions = load(SESSIONS_KEY, null);
let activities = load(ACTIVITIES_KEY, null);

if (!sessions || !activities) {
  const now = Date.now();
  const s1Start = now - 5 * 3600 * 1000, s1End = now - 3.2 * 3600 * 1000;
  const s2Start = now - 2.5 * 3600 * 1000, s2End = now - 1.1 * 3600 * 1000;
  sessions = [
    { id: "sess-sample-2", staffName: "Rohan Patel", role: "staff", category: "Electronics", loginTime: new Date(s2Start).toLocaleString(), loginIso: s2Start, logoutTime: new Date(s2End).toLocaleString(), logoutIso: s2End, shiftSummary: "Checked Division A anti-static shelves, allocated incoming power banks, and logged dispatch of keyboards.", status: "Completed" },
    { id: "sess-sample-1", staffName: "Aarav Mehta", role: "staff", category: "Food", loginTime: new Date(s1Start).toLocaleString(), loginIso: s1Start, logoutTime: new Date(s1End).toLocaleString(), logoutIso: s1End, shiftSummary: "Stocked 10 cartons of Packaged Snacks on A-01 and verified cool and dry temperature conditions.", status: "Completed" }
  ];
  activities = [
    { id: "act-s-6", sessionId: "sess-sample-2", staffName: "Rohan Patel", role: "staff", category: "Electronics", timestamp: new Date(s2End).toLocaleString(), iso: s2End, actionType: "Logout", detail: "Shift note: Checked Division A anti-static shelves, allocated incoming power banks, and logged dispatch of keyboards." },
    { id: "act-s-5", sessionId: "sess-sample-2", staffName: "Rohan Patel", role: "staff", category: "Electronics", timestamp: new Date(s2Start + 42 * 60000).toLocaleString(), iso: s2Start + 42 * 60000, actionType: "Allocated", detail: "Allocated Power Banks Box (×20) to shelf A-02" },
    { id: "act-s-4", sessionId: "sess-sample-2", staffName: "Rohan Patel", role: "staff", category: "Electronics", timestamp: new Date(s2Start).toLocaleString(), iso: s2Start, actionType: "Login", detail: "Signed in as Warehouse Staff" },
    { id: "act-s-3", sessionId: "sess-sample-1", staffName: "Aarav Mehta", role: "staff", category: "Food", timestamp: new Date(s1End).toLocaleString(), iso: s1End, actionType: "Logout", detail: "Shift note: Stocked 10 cartons of Packaged Snacks on A-01 and verified cool and dry temperature conditions." },
    { id: "act-s-2", sessionId: "sess-sample-1", staffName: "Aarav Mehta", role: "staff", category: "Food", timestamp: new Date(s1Start + 35 * 60000).toLocaleString(), iso: s1Start + 35 * 60000, actionType: "Product Added", detail: "Added Dry Pasta Cases (6 × Cartons) to Food inventory" },
    { id: "act-s-1", sessionId: "sess-sample-1", staffName: "Aarav Mehta", role: "staff", category: "Food", timestamp: new Date(s1Start).toLocaleString(), iso: s1Start, actionType: "Login", detail: "Signed in as Warehouse Staff" }
  ];
  saveLogs();
}

function saveLogs() {
  lsSet(SESSIONS_KEY, JSON.stringify(sessions));
  lsSet(ACTIVITIES_KEY, JSON.stringify(activities));
}

function logActivity(actionType, detail) {
  const now = Date.now();
  activities.unshift({
    id: "act-" + now + "-" + Math.random().toString(36).slice(2, 7),
    sessionId: curSessionId,
    staffName: userName(),
    role: curRole,
    category: cat || "",
    timestamp: new Date(now).toLocaleString(),
    iso: now,
    actionType,
    detail
  });
  saveLogs();
  if (curRole === "owner") renderOwnerTracker();
}

function formatDuration(startIso, endIso) {
  const end = endIso ?? Date.now();
  const diffSec = Math.max(0, Math.floor((end - startIso) / 1000));
  const hrs = Math.floor(diffSec / 3600), mins = Math.floor((diffSec % 3600) / 60), secs = diffSec % 60;
  if (hrs > 0) return hrs + "h " + mins + "m";
  if (mins > 0) return mins + "m " + secs + "s";
  return secs + "s";
}

function packLabel(p) {
  const n = Number(p.qty) || 1;
  const k = p.pack || "Pack";
  return n + " × " + k + (n > 1 ? (/(x|s|ch|sh)$/i.test(k) ? "es" : "s") : "");
}

function seedFor(c) {
  const cond = CATS[c].cond;
  const sh = BASE.map(r => ({
    id: r[0], zone: r[1], length: r[2], width: r[3], height: r[4], level: r[5],
    condition: r[0] === "B-01" ? "Standard" : cond
  }));
  const pr = SEED[c].map((r, i) => ({
    id: i + 1, name: r[0], category: c, condition: cond,
    length: r[1], width: r[2], height: r[3], weight: r[4],
    priority: r[5], qty: r[6], pack: PACK_DEFAULT[c], shelf: "", status: "Unallocated"
  }));
  pr.forEach((p, i) => {
    const s = sh.find(x => x.id === PLACED[i]);
    if (s && !why(p, s, pr)) {
      p.shelf = s.id;
      p.status = "Allocated";
    }
  });
  return { products: pr, shelves: sh };
}

function loadSampleData() {
  if (!cat) return;
  const cond = CATS[cat].cond;
  const base = seedFor(cat);
  const extraShelf = { id: "D-02", zone: "D", length: 100, width: 70, height: 75, level: "Easy access", condition: cond };
  shelves = [...base.shelves, extraShelf];
  products = [...base.products];

  EXTRA_SAMPLE[cat].forEach((r, idx) => {
    const p = {
      id: 100 + idx + 1, name: r[0], category: cat, condition: cond,
      length: r[1], width: r[2], height: r[3], weight: r[4],
      priority: r[5], qty: r[6], pack: idx === 1 ? "Crate" : PACK_DEFAULT[cat],
      shelf: "", status: "Unallocated"
    };
    const order = idx === 0 ? ["A-02", "B-02"] : ["D-01", "D-02"];
    for (const sid of order) {
      const target = shelves.find(x => x.id === sid);
      if (target && !why(p, target, products)) {
        p.shelf = target.id;
        p.status = "Allocated";
        break;
      }
    }
    products.push(p);
  });

  const now = new Date();
  movements = products.filter(p => p.shelf).map((p, idx) => ({
    date: new Date(now.getTime() - (idx + 1) * 18 * 60000).toLocaleString(),
    product: p.name + " (×" + (p.qty || 1) + ")",
    type: "Allocated",
    location: p.shelf,
    note: "Sample batch placed by " + userName()
  }));
  movements.unshift({
    date: now.toLocaleString(),
    product: cat + " Warehouse Dataset",
    type: "Sample Loaded",
    location: shelves.length + " shelves",
    note: "Sample inventory loaded by " + userName()
  });

  logActivity("Sample Loaded", "Loaded sample " + cat + " warehouse dataset (" + products.length + " products, " + shelves.length + " shelves)");
  save();
  renderAll();
  toast("Sample " + cat.toLowerCase() + " inventory and movements loaded", 3200);
}

function condOpts(sel) {
  return CONDS.map(v => `<option${v === sel ? " selected" : ""}>${esc(v)}</option>`).join("");
}

function ls(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
function load(k, d) { try { return JSON.parse(ls(k)) || d; } catch (e) { return d; } }
function loadCat(c) {
  const s = seedFor(c);
  products = load("ss2_" + c + "_products", s.products);
  shelves = load("ss2_" + c + "_shelves", s.shelves);
  movements = load("ss2_" + c + "_movements", []);
  selectedRackShelf = shelves[0]?.id || "";
}
function save() {
  if (!cat) return;
  lsSet("ss2_" + cat + "_products", JSON.stringify(products));
  lsSet("ss2_" + cat + "_shelves", JSON.stringify(shelves));
  lsSet("ss2_" + cat + "_movements", JSON.stringify(movements));
}
function sGet(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }
function sSet(k, v) { try { v === null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, v); } catch (e) {} }

function userName() { return curUser || sGet("ss_user") || "Team WAVE"; }
function initials(n) {
  const w = n.trim().split(/\s+/).filter(Boolean);
  return ((w[0]?.[0] || "") + (w.length > 1 ? w[w.length - 1][0] : "")).toUpperCase() || "TW";
}
function setUser() {
  const n = userName();
  document.getElementById("greet").textContent = "Good day, " + n;
  const a = document.getElementById("avatar");
  a.textContent = initials(n);
  a.title = n + " (" + (curRole === "owner" ? "Warehouse Owner" : "Staff") + ")";
  document.getElementById("sidebarRoleLabel").textContent = curRole === "owner" ? "OWNER PORTAL" : "TEAM WAVE · IDT LAB";
  document.getElementById("ownerNavBtn").style.display = curRole === "owner" ? "flex" : "none";
}

function setLoginRole(r) {
  loginRoleSelection = r;
  document.getElementById("tabStaff").classList.toggle("active", r === "staff");
  document.getElementById("tabOwner").classList.toggle("active", r === "owner");
  document.getElementById("loginRoleEyebrow").textContent = r === "owner" ? "WAREHOUSE OWNER PORTAL" : "WAREHOUSE STAFF ACCESS";
  document.getElementById("loginRoleDesc").textContent = r === "owner"
    ? "Sign in as the warehouse owner to track staff login times, logout notes, and live activity."
    : "Sign in with your name to manage shelves, inventory, and record your shift work.";
  document.getElementById("loginUserLabel").textContent = r === "owner" ? "OWNER NAME" : "STAFF MEMBER NAME";
  document.getElementById("loginPwLabel").textContent = r === "owner" ? "OWNER PASSWORD" : "STAFF PASSWORD";
  document.getElementById("lp").placeholder = r === "owner" ? "Enter owner password" : "Shared staff password (shelf123)";
  document.getElementById("loginSubmitBtn").textContent = r === "owner" ? "Sign in to Owner Tracker" : "Sign in to workspace";
  document.getElementById("loginHint").innerHTML = r === "owner"
    ? "Authorized warehouse owner credentials required."
    : 'Any staff name works · Shared password: <span class="mono">shelf123</span>';
  document.getElementById("loginErr").style.display = "none";
}

function openShowcaseLogin(role) {
  setLoginRole(role || "staff");
  showLogin();
}

function closeLoginModal() {
  document.getElementById("login").classList.remove("show");
}

function openShowcasePreview() {
  document.getElementById("appShell").style.display = "none";
  document.getElementById("showcaseHero").style.display = "block";
  window.scrollTo({ top: 0 });
  kvLayout();
}

function showLogin() {
  document.getElementById("picker").classList.remove("show");
  document.getElementById("login").classList.add("show");
}

function doLogin(e) {
  e.preventDefault();
  const f = new FormData(e.target);
  const u = String(f.get("u")).trim().replace(/\s+/g, " ");
  const p = String(f.get("p")).trim();
  const err = document.getElementById("loginErr");
  const expected = loginRoleSelection === "owner" ? OWNER_PW : SHARED_PW;
  if (u.length < 2) {
    err.textContent = "Please enter your name (at least 2 characters).";
    err.style.display = "block";
  } else if (p !== expected) {
    err.textContent = loginRoleSelection === "owner" ? "Incorrect owner password." : "Incorrect staff password.";
    err.style.display = "block";
  } else {
    const now = Date.now();
    curRole = loginRoleSelection;
    curUser = u;
    curSessionId = "sess-" + now + "-" + Math.random().toString(36).slice(2, 6);
    sSet("ss_auth", "1");
    sSet("ss_user", u);
    sSet("ss_role", curRole);
    sSet("ss_session_id", curSessionId);

    const activeCat = ls("ss_cat") || (curRole === "owner" ? "Food" : "");
    sessions.unshift({
      id: curSessionId, staffName: u, role: curRole, category: CATS[activeCat] ? activeCat : "",
      loginTime: new Date(now).toLocaleString(), loginIso: now,
      logoutTime: null, logoutIso: null, shiftSummary: "", status: "Active"
    });
    logActivity("Login", curRole === "owner" ? "Signed in as Warehouse Owner" : "Signed in as Warehouse Staff");
    saveLogs();

    err.style.display = "none";
    e.target.reset();
    document.getElementById("login").classList.remove("show");
    start();
  }
}

function handleLogoutClick() {
  if (curRole === "staff") {
    openLogoutModal();
  } else {
    completeLogout("Owner session closed.");
  }
}

function openLogoutModal() {
  const sess = sessions.find(s => s.id === curSessionId);
  const sessActs = activities.filter(a => a.sessionId === curSessionId && a.actionType !== "Login" && a.actionType !== "Logout");
  document.getElementById("logoutMeta").innerHTML = `<span>Staff: <b>${esc(userName())}</b></span><span class="mono">Logged in: ${esc(sess ? sess.loginTime : "Now")}</span>`;
  document.getElementById("logoutSessionActions").innerHTML = `<div style="font-size:11px;font-weight:600;margin-bottom:6px">Actions automatically tracked this shift (${sessActs.length})</div>` +
    (sessActs.length
      ? `<div class="session-actions-list">${sessActs.map(a => `<div class="session-act-item"><span>${esc(a.detail)}</span><span class="mono" style="color:var(--muted)">${esc(a.actionType)}</span></div>`).join("")}</div>`
      : `<div class="empty" style="padding:12px;border:1px dashed var(--line);border-radius:8px">No shelf or inventory edits recorded yet.</div>`);
  document.getElementById("shiftSummaryInput").value = "";
  document.getElementById("logoutErr").style.display = "none";
  document.getElementById("logoutModalBack").classList.add("show");
}

function closeLogoutModal() {
  document.getElementById("logoutModalBack").classList.remove("show");
}

function submitStaffLogout(e) {
  e.preventDefault();
  const val = document.getElementById("shiftSummaryInput").value.trim();
  const err = document.getElementById("logoutErr");
  if (val.length < 3) {
    err.textContent = "Please describe what you did during this shift before logging out.";
    err.style.display = "block";
    return;
  }
  closeLogoutModal();
  completeLogout(val);
}

function completeLogout(shiftSummary) {
  const now = Date.now();
  const targetId = curSessionId || ("sess-" + now + "-logout");
  let sess = sessions.find(s => s.id === targetId);
  if (!sess) {
    sess = {
      id: targetId, staffName: userName(), role: curRole, category: cat || "",
      loginTime: new Date(now).toLocaleString(), loginIso: now,
      logoutTime: new Date(now).toLocaleString(), logoutIso: now,
      shiftSummary, status: "Completed"
    };
    sessions.unshift(sess);
  } else {
    sess.logoutTime = new Date(now).toLocaleString();
    sess.logoutIso = now;
    sess.shiftSummary = shiftSummary;
    sess.status = "Completed";
  }
  curSessionId = targetId;
  logActivity("Logout", shiftSummary ? "Shift note: " + shiftSummary : "Signed out");
  saveLogs();

  sSet("ss_auth", null);
  sSet("ss_user", null);
  sSet("ss_role", null);
  sSet("ss_session_id", null);
  curUser = "";
  curRole = "staff";
  curSessionId = "";
  document.getElementById("appShell").style.display = "none";
  document.getElementById("showcaseHero").style.display = "block";
  window.scrollTo({ top: 0 });
  kvLayout();
  go("dashboard");
  showLogin();
}

function start() {
  document.getElementById("showcaseHero").style.display = "none";
  document.getElementById("appShell").style.display = "flex";
  window.scrollTo({ top: 0 });
  if (!curSessionId || !sessions.some(s => s.id === curSessionId)) {
    const now = Date.now();
    curSessionId = "sess-" + now + "-" + Math.random().toString(36).slice(2, 6);
    sSet("ss_session_id", curSessionId);
    sessions.unshift({
      id: curSessionId, staffName: userName(), role: curRole, category: cat || "",
      loginTime: new Date(now).toLocaleString(), loginIso: now,
      logoutTime: null, logoutIso: null, shiftSummary: "", status: "Active"
    });
    saveLogs();
  }
  setUser();
  if (curRole === "owner" && (!cat || !CATS[cat])) {
    cat = "Food";
    lsSet("ss_cat", "Food");
  }
  if (cat && CATS[cat]) {
    document.body.dataset.cat = cat;
    loadCat(cat);
    applyCat();
    renderAll();
    go(curRole === "owner" ? "ownerTracker" : "dashboard");
  } else {
    cat = "";
    openPicker();
  }
}

function openPicker() {
  document.getElementById("catGrid").innerHTML = Object.keys(CATS).map(c =>
    `<button class="catcard" data-cat="${c}" onclick="chooseCat('${c}')"><span class="caticon">${CATS[c].icon}</span><b>${c}</b><small>${esc(CATS[c].rule)}</small><em>${esc(CATS[c].cond)}</em></button>`
  ).join("");
  document.getElementById("picker").classList.add("show");
}
function chooseCat(c) {
  cat = c;
  lsSet("ss_cat", c);
  document.body.dataset.cat = c;
  loadCat(c);
  document.getElementById("picker").classList.remove("show");
  applyCat();
  const sess = sessions.find(s => s.id === curSessionId);
  if (sess) { sess.category = c; saveLogs(); }
  logActivity("Category Switch", "Switched active warehouse to " + c);
  go(curRole === "owner" ? "ownerTracker" : "dashboard");
  renderAll();
  toast(c + " warehouse selected");
}
function applyCat() {
  const c = CATS[cat];
  document.getElementById("catIcon").textContent = c.icon;
  document.getElementById("catName").textContent = cat;
  document.getElementById("dashEyebrow").textContent = cat.toUpperCase() + " WAREHOUSE";
  document.getElementById("dashSub").textContent = "Overview of active storage capacity and inventory status in " + cat.toLowerCase() + " storage.";
  document.getElementById("catBanner").innerHTML = `<span><b>${c.icon} Storage rule (${cat}):</b> ${esc(c.rule)}</span><span class="mono"><b>Required condition:</b> ${esc(c.cond)}</span>`;
  document.getElementById("catPill").textContent = c.icon + " Category: " + cat;
}
function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

/* Volume math */
function pctOf(v, cap) {
  if (!cap || v <= 0) return 0;
  const r = Math.round((v / cap) * 100);
  return r < 1 ? 1 : Math.min(100, r);
}
function unitVol(p) { return p.length * p.width * p.height; }
function pVol(p) { return unitVol(p) * (Number(p.qty) || 1); }
function shelfCap(s) { return s.length * s.width * s.height; }
function shelfProducts(s, list = products) { return list.filter(p => p.shelf === s.id); }
function shelfUsed(s, list = products) { return shelfProducts(s, list).reduce((a, p) => a + pVol(p), 0); }
function shelfFree(s, list = products) { return Math.max(0, shelfCap(s) - shelfUsed(s, list)); }
function totalCapacity() { return shelves.reduce((a, s) => a + shelfCap(s), 0); }
function usedCapacity() { return shelves.reduce((a, s) => a + shelfUsed(s), 0); }
function pct() { return totalCapacity() ? Math.min(100, Math.round((usedCapacity() / totalCapacity()) * 100)) : 0; }

function toast(msg, ms) {
  const t = document.getElementById("toast");
  t.textContent = msg;
  t.style.display = "block";
  clearTimeout(toast.t);
  toast.t = setTimeout(() => t.style.display = "none", ms || 2600);
}

function zoneIssue(p, zid) {
  const z = ZONES[zid];
  if (!z) return "";
  const chk = [["Length", p.length, z.l, "cm"], ["Width", p.width, z.w, "cm"], ["Height", p.height, z.h, "cm"], ["Weight", p.weight, z.kg, "kg"]];
  for (const [n, v, r, u] of chk) {
    if (v < r[0] || v > r[1]) return n + " " + v + " " + u + " is outside Division " + zid + " limit (" + r[0] + "–" + r[1] + " " + u + ")";
  }
  return "";
}
function need(p) { return p.condition || CATS[cat].cond; }
function why(p, s, list = products) {
  if ((s.condition || "Standard") !== need(p)) return "Needs " + need(p) + " storage (shelf is " + (s.condition || "Standard") + ")";
  const z = zoneIssue(p, s.zone);
  if (z) return z;
  if (p.length > s.length || p.width > s.width || p.height > s.height) return "Too large for shelf dimensions (" + s.length + " × " + s.width + " × " + s.height + " cm)";
  const others = list.filter(x => x.id !== p.id);
  const free = Math.max(0, shelfCap(s) - shelfUsed(s, others));
  const req = pVol(p);
  if (req > free) {
    const rp = Math.max(1, Math.round((req / shelfCap(s)) * 100));
    const n = Number(p.qty) || 1;
    return rp > 100
      ? "Too big for this shelf: these " + n + " pack(s) need " + rp + "% of its space, more than the whole shelf"
      : "Not enough space: these " + n + " pack(s) need " + rp + "% of this shelf, but only " + pctOf(free, shelfCap(s)) + "% is free";
  }
  return "";
}

/* Owner Tracker Rendering */
function selectOwnerSession(sid) {
  selectedOwnerSessionId = selectedOwnerSessionId === sid ? "" : sid;
  renderOwnerTracker();
}
function clearSessionFilter() {
  selectedOwnerSessionId = "";
  renderOwnerTracker();
}
function clearOwnerHistory() {
  sessions = sessions.filter(s => s.id === curSessionId);
  activities = activities.filter(a => a.sessionId === curSessionId);
  selectedOwnerSessionId = "";
  saveLogs();
  renderOwnerTracker();
  toast("Previous shift history cleared");
}
function exportOwnerCsv() {
  const rows = [
    ["Staff Member", "Role", "Category", "Login Time", "Logout Time", "Duration", "Status", "Shift Summary"],
    ...sessions.map(s => [s.staffName, s.role, s.category || "—", s.loginTime, s.logoutTime || "Still active", formatDuration(s.loginIso, s.logoutIso), s.status, s.shiftSummary || "—"])
  ];
  const csv = rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "smartshelf-staff-log-" + new Date().toISOString().slice(0, 10) + ".csv";
  a.click();
  URL.revokeObjectURL(url);
}

function renderOwnerTracker() {
  const activeCount = sessions.filter(s => s.status === "Active").length;
  const completed = sessions.filter(s => s.status === "Completed" && s.logoutIso);
  const avgText = completed.length
    ? formatDuration(0, Math.round(completed.reduce((sum, s) => sum + Math.max(0, s.logoutIso - s.loginIso), 0) / completed.length))
    : "—";

  document.getElementById("ownerActiveCount").textContent = activeCount;
  document.getElementById("ownerTotalShifts").textContent = sessions.length;
  document.getElementById("ownerTotalActions").textContent = activities.length;
  document.getElementById("ownerAvgDuration").textContent = avgText;
  document.getElementById("navActiveStaffBadge").textContent = activeCount ? String(activeCount) : "";

  const q = (document.getElementById("ownerSearch")?.value || "").trim().toLowerCase();
  const stFilter = document.getElementById("ownerStatusFilter")?.value || "";
  const actFilter = document.getElementById("ownerActionFilter")?.value || "";

  const types = Array.from(new Set(activities.map(a => a.actionType)));
  const actSel = document.getElementById("ownerActionFilter");
  if (actSel) {
    actSel.innerHTML = '<option value="">All action types</option>' + types.map(t => `<option${t === actFilter ? " selected" : ""}>${esc(t)}</option>`).join("");
  }

  document.getElementById("clearSessionFilterBtn").style.display = selectedOwnerSessionId ? "inline-block" : "none";

  const fs = sessions.filter(s =>
    (!stFilter || s.status === stFilter) &&
    (!q || s.staffName.toLowerCase().includes(q) || (s.shiftSummary || "").toLowerCase().includes(q) || (s.category || "").toLowerCase().includes(q))
  );
  document.getElementById("ownerSessionCount").textContent = fs.length + " session" + (fs.length === 1 ? "" : "s");
  document.getElementById("ownerSessionsTable").innerHTML = fs.length
    ? fs.map(s => `<tr class="clickable-row${selectedOwnerSessionId === s.id ? " selected-row" : ""}" onclick="selectOwnerSession('${esc(s.id)}')">
        <td><span class="productname">${esc(s.staffName)}</span><span class="sub" style="text-transform:capitalize">${esc(s.role)}</span></td>
        <td>${esc(s.category || "—")}</td>
        <td class="mono">${esc(s.loginTime)}</td>
        <td class="mono">${esc(s.logoutTime || "—")}</td>
        <td class="mono">${formatDuration(s.loginIso, s.logoutIso)}</td>
        <td><span class="status-txt ${s.status === "Active" ? "good" : ""}">${s.status === "Active" ? "Active now" : "Completed"}</span></td>
        <td style="min-width:240px">${s.shiftSummary ? esc(s.shiftSummary) : `<span style="color:var(--muted);font-style:italic">${s.status === "Active" ? "Shift in progress" : "No summary entered"}</span>`}</td>
      </tr>`).join("")
    : '<tr><td colspan="7" class="empty">No staff sessions match your filter.</td></tr>';

  const fa = activities.filter(a =>
    (!selectedOwnerSessionId || a.sessionId === selectedOwnerSessionId) &&
    (!actFilter || a.actionType === actFilter) &&
    (!q || a.staffName.toLowerCase().includes(q) || a.detail.toLowerCase().includes(q) || a.actionType.toLowerCase().includes(q))
  );
  document.getElementById("ownerActivityTable").innerHTML = fa.length
    ? fa.map(a => `<tr>
        <td class="mono" style="white-space:nowrap">${esc(a.timestamp)}</td>
        <td class="productname" style="white-space:nowrap">${esc(a.staffName)}</td>
        <td>${esc(a.category || "—")}</td>
        <td style="white-space:nowrap"><span class="status-txt ${a.actionType === "Allocated" || a.actionType === "Login" ? "good" : a.actionType === "Stock Removed" || a.actionType === "Logout" ? "warn" : "accent"}">${esc(a.actionType)}</span></td>
        <td>${esc(a.detail)}</td>
      </tr>`).join("")
    : '<tr><td colspan="5" class="empty">No activity events recorded for this filter.</td></tr>';
}

function renderDashboard() {
  const alloc = products.filter(p => p.shelf);
  const units = products.reduce((a, p) => a + (Number(p.qty) || 1), 0);
  const occ = pct();
  document.getElementById("statProducts").textContent = products.length;
  document.getElementById("statProductsSub").innerHTML = "<em>" + alloc.length + " allocated</em> · " + (products.length - alloc.length) + " unallocated · " + units + " packs";
  document.getElementById("statShelves").textContent = shelves.length;
  document.getElementById("statOccupied").textContent = occ + "%";
  document.getElementById("statAvailable").textContent = (100 - occ) + "%";
  document.getElementById("occupiedSub").textContent = alloc.reduce((a, p) => a + (Number(p.qty) || 1), 0) + " packs stored";
  document.getElementById("ringPct").textContent = occ + "%";
  document.getElementById("capacityRing").style.background = `conic-gradient(var(--accent) 0 ${occ}%, #242834 ${occ}% 100%)`;
  document.getElementById("usedUnits").textContent = occ + "% full";
  document.getElementById("freeUnits").textContent = (100 - occ) + "% free";
  document.getElementById("usedBar").style.width = occ + "%";
  document.getElementById("freeBar").style.width = (100 - occ) + "%";
  document.getElementById("volumeMeta").textContent = Math.round(usedCapacity() / 1000).toLocaleString() + " L used / " + Math.round(totalCapacity() / 1000).toLocaleString() + " L total";

  const recent = products.slice(-4).reverse();
  document.getElementById("recentProducts").innerHTML = recent.length
    ? recent.map(p => `<tr><td><span class="productname">${esc(p.name)}</span><span class="sub mono">#${p.id}</span></td><td class="mono">${packLabel(p)}</td><td class="mono">${p.shelf || "—"}</td><td class="num"><span class="status-txt ${p.shelf ? "good" : "warn"}">${p.shelf ? "Allocated" : "Unallocated"}</span></td></tr>`).join("")
    : `<tr><td colspan="4" class="empty">No products yet.</td></tr>`;

  const alerts = getAlerts();
  document.getElementById("dashboardAlerts").innerHTML = alerts.slice(0, 3).map(alertHTML).join("") || '<div class="empty">No alerts. Everything looks good.</div>';
  document.getElementById("navAlertBadge").textContent = alerts.length ? String(alerts.length) : "";
}

function renderProducts() {
  const q = (document.getElementById("productSearch")?.value || "").toLowerCase();
  const rows = products.filter(p => p.name.toLowerCase().includes(q));
  document.getElementById("productsTable").innerHTML = rows.length
    ? rows.map(p => `<tr><td><span class="productname">${esc(p.name)}</span><span class="sub mono">ID #${p.id}</span></td><td class="mono">${p.length} × ${p.width} × ${p.height} cm<span class="sub">Total ${Math.round(p.weight * (Number(p.qty) || 1) * 100) / 100} kg</span></td><td class="mono">${packLabel(p)}</td><td class="mono">${p.weight} kg</td><td>${esc(need(p))}</td><td>${esc(p.priority)}</td><td class="mono">${p.shelf || "—"}</td><td><span class="status-txt ${p.shelf ? "good" : "warn"}">${p.shelf ? "Allocated" : "Unallocated"}</span></td><td class="num"><button class="btn" onclick="editProduct(${p.id})">Edit</button></td></tr>`).join("")
    : '<tr><td colspan="9" class="empty">No matching products found.</td></tr>';
}

function shelfStatus(s) {
  const u = shelfUsed(s);
  return u >= shelfCap(s) ? "Full" : u === 0 ? "Available" : "Partial";
}

function renderZoneLimits() {
  document.getElementById("zoneLimits").innerHTML = Object.keys(ZONES).map(k => {
    const z = ZONES[k];
    return `<tr><td class="mono"><b>Division ${k}</b></td><td>${esc(z.label)}</td><td class="mono">${z.l[0]}–${z.l[1]} cm</td><td class="mono">${z.w[0]}–${z.w[1]} cm</td><td class="mono">${z.h[0]}–${z.h[1]} cm</td><td class="mono">${z.kg[0]}–${z.kg[1]} kg</td></tr>`;
  }).join("");
}

function selectRackShelf(sid) {
  selectedRackShelf = sid;
  renderRackGrid();
}

function renderRackGrid() {
  const gridEl = document.getElementById("rackGrid2D");
  const inspEl = document.getElementById("rackInspector");
  if (!gridEl || !inspEl) return;
  if (!shelves.some(s => s.id === selectedRackShelf)) selectedRackShelf = shelves[0]?.id || "";

  const tierOrder = { "High level": 0, Standard: 1, "Easy access": 2 };
  gridEl.innerHTML = Object.keys(ZONES).map(z => {
    const bays = shelves.filter(s => s.zone === z).sort((a, b) => (tierOrder[a.level] ?? 1) - (tierOrder[b.level] ?? 1) || a.id.localeCompare(b.id));
    return `<div class="rack-col">
      <div class="rack-col-head"><div><b>Division ${z}</b><small>${esc(ZONES[z].label)}</small></div><span class="mono" style="font-size:11px;color:var(--muted)">${bays.length} bay${bays.length === 1 ? "" : "s"}</span></div>
      <div class="rack-upright">
        ${bays.length ? bays.map(s => {
          const cap = shelfCap(s), used = shelfUsed(s), n = pctOf(used, cap), st = shelfStatus(s), ps = shelfProducts(s);
          const near = n >= 85 && st !== "Full";
          const cls = st === "Full" ? "bad" : near ? "warn" : st === "Available" ? "good" : "accent";
          const label = st === "Full" ? "Full" : near ? "Near Full" : st;
          return `<button type="button" class="rack-bay${s.id === selectedRackShelf ? " selected" : ""}" onclick="selectRackShelf('${esc(s.id)}')">
            <div class="rack-bay-top"><b class="mono">${esc(s.id)}</b><span class="status-txt ${cls}">${label}</span></div>
            <div class="rack-bay-sub">${esc(s.level)}</div>
            <div class="rack-chamber">${ps.length ? ps.map((p, idx) => { const seg = Math.max(4, Math.round((pVol(p) / cap) * 100)); return `<div class="rack-seg" style="width:${seg}%;background:${RACK_COLORS[idx % RACK_COLORS.length]}" title="${esc(p.name)}">${seg >= 18 ? seg + "%" : ""}</div>`; }).join("") : '<div class="rack-empty-slot">EMPTY BAY</div>'}</div>
            <div class="rack-bay-foot mono"><span>${n}% used</span><span>${ps.length} SKU${ps.length === 1 ? "" : "s"}</span></div>
          </button>`;
        }).join("") : `<div class="empty" style="padding:18px 6px">No bays</div>`}
      </div>
    </div>`;
  }).join("");

  const active = shelves.find(s => s.id === selectedRackShelf);
  if (!active) { inspEl.innerHTML = '<div class="empty">No shelves configured yet.</div>'; return; }
  const cap = shelfCap(active), used = shelfUsed(active), n = pctOf(used, cap), ps = shelfProducts(active);
  inspEl.innerHTML = `<div>
    <div style="display:flex;justify-content:space-between;align-items:flex-start;border-bottom:1px solid var(--line);padding-bottom:10px">
      <div><div style="font-size:11px;font-weight:600;color:var(--accent)">Bay Inspector · Division ${esc(active.zone)}</div><b class="mono" style="font-size:20px">${esc(active.id)}</b></div>
      <b class="mono" style="font-size:13px">${n}% full</b>
    </div>
    <div class="insp-grid">
      <div><small>Dimensions</small><span class="mono">${active.length} × ${active.width} × ${active.height} cm</span></div>
      <div><small>Access Tier</small><span>${esc(active.level)}</span></div>
      <div><small>Condition</small><span>${esc(active.condition || "Standard")}</span></div>
      <div><small>Free Space</small><span class="mono">${Math.max(0, 100 - n)}% free</span></div>
    </div>
    <div style="border-top:1px solid var(--line);padding-top:10px">
      <div style="display:flex;justify-content:space-between;font-size:12px;font-weight:600"><span>Stored Cargo (${ps.length})</span><span class="mono" style="font-weight:400;color:var(--muted)">${ps.reduce((a, p) => a + (Number(p.qty) || 1), 0)} packs</span></div>
      ${ps.length ? ps.map((p, idx) => `<div class="insp-item"><div><span style="display:inline-block;width:8px;height:8px;border-radius:2px;margin-right:6px;background:${RACK_COLORS[idx % RACK_COLORS.length]}"></span><b>${esc(p.name)}</b><div class="mono" style="font-size:11px;color:var(--muted)">${packLabel(p)} · ${pctOf(pVol(p), cap)}% of bay</div></div><button class="linkbtn" onclick="editProduct(${p.id})">Edit</button></div>`).join("") : `<div class="empty" style="padding:18px;border:1px dashed var(--line-strong);border-radius:8px;margin-top:8px">No cargo allocated to ${esc(active.id)}.</div>`}
    </div>
  </div><button class="btn" style="width:100%;margin-top:14px" onclick="go('allocation')">Open Smart Allocation →</button>`;
}

function renderShelves() {
  renderRackGrid();
  renderZoneLimits();
  const q = (document.getElementById("shelfSearch")?.value || "").toLowerCase();
  const st = document.getElementById("shelfStatus")?.value || "";
  const list = shelves.filter(s => s.id.toLowerCase().includes(q) && (!st || shelfStatus(s) === st));
  document.getElementById("shelfGrid").innerHTML = list.length
    ? list.map(s => {
        const cap = shelfCap(s), used = shelfUsed(s), n = pctOf(used, cap), status = shelfStatus(s), ps = shelfProducts(s);
        const units = ps.reduce((a, p) => a + (Number(p.qty) || 1), 0);
        return `<div class="shelf">
          <div class="shelfhead"><b class="mono">${esc(s.id)}</b><span class="status-txt ${status === "Full" ? "bad" : status === "Available" ? "good" : "accent"}">${status}</span></div>
          <p>Division ${esc(s.zone)} · ${esc(s.level)} · ${esc(s.condition || "Standard")}</p>
          <div class="bar"><i style="width:${n}%;background:${n >= 90 ? "var(--bad)" : "var(--accent)"}"></i></div>
          <div class="shelfmeta"><span>Space used</span><b class="mono">${n}% full</b></div>
          <div class="shelfmeta"><span>Space left</span><b class="mono">${Math.max(0, 100 - n)}% free</b></div>
          <div class="shelfmeta"><span>Products allocated</span><b class="mono">${ps.length} SKU${ps.length === 1 ? "" : "s"} · ${units} pack${units === 1 ? "" : "s"}</b></div>
          <div class="shelfmeta"><span>Dimensions</span><span class="mono">${s.length} × ${s.width} × ${s.height} cm</span></div>
          ${ps.length ? '<div class="shelfprods">' + ps.map(p => `<div class="shelfmeta"><span>${esc(p.name)} <button class="linkbtn" onclick="editProduct(${p.id})">Edit</button></span><span class="mono">${packLabel(p)} · ${pctOf(pVol(p), cap)}%</span></div>`).join("") + "</div>" : ""}
        </div>`;
      }).join("")
    : '<div class="empty">No shelves match your search.</div>';
}

function fillAllocation() {
  const sel = document.getElementById("allocateProduct");
  const old = sel.value;
  sel.innerHTML = '<option value="">Choose a product</option>' + products.map(p => `<option value="${p.id}">${esc(p.name)} (×${p.qty || 1})${p.shelf ? " (already on " + p.shelf + ")" : ""}</option>`).join("");
  if (products.some(p => String(p.id) === old)) sel.value = old;
}

function showRecommendations() {
  const id = Number(document.getElementById("allocateProduct").value);
  const p = products.find(x => x.id === id);
  const box = document.getElementById("recommendations");
  if (!p) { box.innerHTML = '<div class="empty">Choose a product to see matching shelf recommendations.</div>'; return; }
  const ok = [], no = [];
  shelves.forEach(s => {
    const r = why(p, s);
    if (r) { no.push({ s, r }); return; }
    const free = shelfFree(s);
    const score = 2 + (p.priority === "High" && s.level === "Easy access" ? 3 : 0) + (p.priority === "Low" && s.level === "High level" ? 1 : 0) + (free - pVol(p)) / shelfCap(s);
    ok.push({ ...s, free, score });
  });
  ok.sort((a, b) => b.score - a.score);
  const skipped = no.length ? '<details style="margin-top:14px"><summary class="linkbtn" style="cursor:pointer">Why other shelves were skipped (' + no.length + ')</summary>' + no.map(n => `<div class="alert"><div><b class="mono">${esc(n.s.id)}</b><small>${esc(n.r)}</small></div></div>`).join("") + '</details>' : "";
  const none = !shelves.some(s => (s.condition || "Standard") === need(p))
    ? 'No shelf provides "' + esc(need(p)) + '" storage. Add a suitable shelf in Shelf Management.'
    : 'No single shelf has enough free volume, or a matching division, for this product.';
  box.innerHTML = (ok.length
    ? '<div class="recommend"><b>Storage requirement: ' + esc(need(p)) + '</b><br>Recommendations validate storage condition, division limits, free space, and access priority.</div>' +
      ok.map((s, i) => `<div class="alert"><div style="flex:1"><b class="mono">${esc(s.id)} ${i === 0 ? '<span class="status-txt good">· Best match</span>' : ""}</b><small>Division ${esc(s.zone)} · ${s.length} × ${s.width} × ${s.height} cm · ${pctOf(s.free, shelfCap(s))}% free now, ${pctOf(s.free - pVol(p), shelfCap(s))}% left after allocating · room for ${Math.floor(s.free / unitVol(p))} pack${Math.floor(s.free / unitVol(p)) === 1 ? "" : "s"} · ${esc(s.level)} · ${esc(s.condition || "Standard")}</small></div><button class="btn primary" onclick="allocate(${p.id},'${s.id}')">Allocate</button></div>`).join("")
    : '<div class="empty">' + none + '<br><br><button class="btn primary" onclick="openModal(\'shelf\')">+ Add shelf</button></div>' + splitBox(p)) + skipped;
}

function allocate(pid, sid) {
  const p = products.find(x => x.id === pid), s = shelves.find(x => x.id === sid);
  if (!p || !s) return;
  if (p.shelf) { toast("This product is already allocated. Record a movement first."); return; }
  const r = why(p, s);
  if (r) { toast("Allocation check failed: " + r, 5000); return; }
  p.shelf = s.id; p.status = "Allocated";
  movements.unshift({ date: new Date().toLocaleString(), product: p.name + " (×" + (p.qty || 1) + ")", type: "Allocated", location: s.id, note: "Shelf allocation confirmed by " + userName() });
  logActivity("Allocated", "Allocated " + p.name + " (×" + (p.qty || 1) + ") to shelf " + s.id);
  save(); renderAll(); fillAllocation();
  document.getElementById("allocateProduct").value = String(pid);
  showRecommendations();
  toast("Product allocated to " + sid);
}

function splitPlan(p) {
  const q = Number(p.qty) || 1;
  if (q < 2) return null;
  const one = { ...p, qty: 1 }, c = [];
  shelves.forEach(s => {
    if (why(one, s)) return;
    const n = Math.min(q, Math.floor(shelfFree(s) / unitVol(p)));
    if (n > 0) c.push({ s, n, score: (p.priority === "High" && s.level === "Easy access" ? 1000 : 0) + n });
  });
  c.sort((a, b) => b.score - a.score);
  let left = q; const plan = [];
  for (const x of c) { if (left <= 0) break; const n = Math.min(left, x.n); plan.push({ sid: x.s.id, n }); left -= n; }
  return { plan, left };
}

function splitBox(p) {
  const r = splitPlan(p);
  if (!r || !r.plan.length) return "";
  const q = Number(p.qty) || 1, txt = r.plan.map(x => x.n + " on " + x.sid).join(", ");
  return '<div class="recommend"><b>Split across shelves</b><br>' + (r.left > 0 ? 'Only ' + (q - r.left) + ' of ' + q + ' packs fit right now (' + txt + '). The other ' + r.left + ' will stay unallocated.' : 'No single shelf can hold all ' + q + ' packs, but together they fit: ' + txt + '.') + '<br><br><button class="btn primary" onclick="applySplit(' + p.id + ')">' + (r.left > 0 ? 'Allocate what fits' : 'Split and allocate') + '</button></div>';
}

function applySplit(pid) {
  const p = products.find(x => x.id === pid);
  if (!p || p.shelf) return;
  const r = splitPlan(p);
  if (!r || !r.plan.length) { toast("No shelf can take even one pack.", 4000); return; }
  const base = p.name, tpl = { ...p }, parts = r.plan.length + (r.left > 0 ? 1 : 0);
  let k = 0;
  r.plan.forEach(x => {
    let t;
    if (k === 0) t = p;
    else { t = { ...tpl, id: Date.now() + k }; products.push(t); }
    k++;
    t.name = base + " – part " + k + " of " + parts;
    t.qty = x.n; t.shelf = x.sid; t.status = "Allocated";
    movements.unshift({ date: new Date().toLocaleString(), product: t.name + " (×" + x.n + ")", type: "Allocated", location: x.sid, note: "Split allocation confirmed by " + userName() });
  });
  if (r.left > 0) products.push({ ...tpl, id: Date.now() + k + 1, name: base + " – part " + parts + " of " + parts, qty: r.left, shelf: "", status: "Unallocated" });
  logActivity("Split Allocated", "Split " + base + " across " + r.plan.map(x => x.n + " on " + x.sid).join(", "));
  save(); renderAll(); fillAllocation();
  document.getElementById("allocateProduct").value = "";
  showRecommendations();
  toast(r.left > 0 ? "Placed " + (Number(tpl.qty) - r.left) + " packs. " + r.left + " waiting for space." : "Product split across " + r.plan.length + " shelves", 4500);
}

function getAlerts() {
  const a = [];
  shelves.forEach(s => {
    const cap = shelfCap(s), u = shelfUsed(s);
    if (u >= cap) a.push({ title: "Shelf " + s.id + " is full", desc: "This shelf has no space left.", kind: "bad" });
    else if (u / cap >= 0.85) a.push({ title: "Shelf " + s.id + " is nearly full", desc: "Only " + pctOf(cap - u, cap) + "% of the space is left.", kind: "warn" });
  });
  products.filter(p => !p.shelf).forEach(p => a.push({ title: p.name + " is not allocated", desc: "Choose a suitable shelf to complete product placement.", kind: "warn" }));
  const wait = products.filter(p => !p.shelf), wv = wait.reduce((x, p) => x + pVol(p), 0), tc = totalCapacity();
  if (tc && (pct() >= 90 || (wait.length && wv > Math.max(0, tc - usedCapacity())))) {
    a.unshift({ title: pct() >= 100 ? "Warehouse is full" : "Warehouse is " + pct() + "% full", desc: (wait.length ? wait.length + " product(s) waiting for space. " : "") + "Add a new shelf or dispatch stock.", kind: "bad", action: true });
  }
  return a;
}

function alertHTML(a) {
  return `<div class="alert"><div class="alerticon" style="${a.kind === "bad" ? "background:var(--bad-bg);color:var(--bad)" : ""}">${a.kind === "bad" ? "!" : "⚠"}</div><div style="flex:1"><b>${esc(a.title)}</b><small>${esc(a.desc)}</small></div>${a.action ? '<button class="btn primary" onclick="openModal(\'shelf\')">+ Add shelf</button>' : ""}</div>`;
}

function renderAlerts() {
  document.getElementById("allAlerts").innerHTML = getAlerts().map(alertHTML).join("") || '<div class="empty">No alerts at the moment. All tracked shelves are within configured limits.</div>';
}

function renderMovements() {
  document.getElementById("movementTable").innerHTML = movements.length
    ? movements.map(m => `<tr><td class="mono">${esc(m.date)}</td><td class="productname">${esc(m.product)}</td><td><span class="status-txt ${m.type === "Allocated" ? "good" : m.type === "Removed" ? "warn" : "accent"}">${esc(m.type)}</span></td><td class="mono">${esc(m.location || "—")}</td><td>${esc(m.note || "—")}</td></tr>`).join("")
    : '<tr><td colspan="5" class="empty">No movements recorded yet.</td></tr>';
}

function go(id) {
  document.querySelectorAll(".view").forEach(v => v.classList.remove("active"));
  const target = document.getElementById(id);
  if (target) target.classList.add("active");
  document.querySelectorAll(".nav button").forEach(b => b.classList.toggle("active", b.dataset.view === id));
  document.getElementById("crumb").textContent = ({ ownerTracker: "Staff Activity Tracker", dashboard: "Dashboard", products: "Products", shelves: "Shelf Management", allocation: "Smart Allocation", movements: "Stock Movements", alerts: "Alerts" })[id] || "Dashboard";
  if (id === "ownerTracker") renderOwnerTracker();
  if (id === "allocation") fillAllocation();
  if (id === "products") renderProducts();
  if (id === "shelves") renderShelves();
  if (id === "movements") renderMovements();
  if (id === "alerts") renderAlerts();
}
document.querySelectorAll(".nav button").forEach(b => b.addEventListener("click", () => go(b.dataset.view)));

function renderAll() {
  save();
  if (curRole === "owner") renderOwnerTracker();
  renderDashboard();
  renderProducts();
  renderShelves();
  renderMovements();
  renderAlerts();
}

function openModal(type) {
  const body = document.getElementById("modalBody");
  document.getElementById("modalTitle").textContent = type === "product" ? "Add a product" : "Configure a shelf";
  if (type === "product") {
    body.innerHTML = `<form onsubmit="addProduct(event)"><div class="formgrid">
      <div class="formgroup full"><label>PRODUCT NAME</label><input name="name" required placeholder="e.g. ${SEED[cat][0][0]}"></div>
      <div class="formgroup"><label>LENGTH (CM)</label><input name="length" type="number" min="1" step="any" required></div>
      <div class="formgroup"><label>WIDTH (CM)</label><input name="width" type="number" min="1" step="any" required></div>
      <div class="formgroup"><label>HEIGHT (CM)</label><input name="height" type="number" min="1" step="any" required></div>
      <div class="formgroup"><label>WEIGHT OF 1 PACK (KG)</label><input name="weight" type="number" min=".01" step="any" required></div>
      <div class="formgroup"><label>BULK PACKING TYPE</label><select name="pack">${PACK_TYPES.map(k => `<option${k === PACK_DEFAULT[cat] ? " selected" : ""}>${k}</option>`).join("")}</select></div>
      <div class="formgroup"><label>NUMBER OF PACKS</label><input name="qty" type="number" min="1" step="1" value="1" required></div>
      <div class="formgroup"><label>ACCESS PRIORITY</label><select name="priority"><option>Medium</option><option>High</option><option>Low</option></select></div>
      <div class="formgroup"><label>CATEGORY (LOCKED)</label><input name="category" value="${cat}" readonly class="ro"></div>
      <div class="formgroup full"><label>STORAGE REQUIREMENT</label><select name="condition">${condOpts(CATS[cat].cond)}</select></div></div>
      <div class="recommend"><b>Bulk storage:</b> enter the dimensions and weight of <b>one bulk pack</b>. Space used = L × W × H × number of packs.</div>
      <div id="formErr"></div>
      <div class="modalactions"><button type="button" class="btn" onclick="closeModal()">Cancel</button><button class="btn primary">Save product</button></div></form>`;
  } else {
    body.innerHTML = `<form onsubmit="addShelf(event)"><div class="formgrid">
      <div class="formgroup"><label>SHELF ID</label><input name="id" required placeholder="e.g. D-02"></div>
      <div class="formgroup"><label>DIVISION</label><select name="zone">${Object.keys(ZONES).map(k => `<option value="${k}">${k} – ${esc(ZONES[k].label)}</option>`).join("")}</select></div>
      <div class="formgroup"><label>LENGTH (CM)</label><input name="length" type="number" min="1" step="any" required></div>
      <div class="formgroup"><label>WIDTH (CM)</label><input name="width" type="number" min="1" step="any" required></div>
      <div class="formgroup"><label>HEIGHT (CM)</label><input name="height" type="number" min="1" step="any" required></div>
      <div class="formgroup"><label>ACCESS LEVEL</label><select name="level"><option>Standard</option><option>Easy access</option><option>High level</option></select></div>
      <div class="formgroup full"><label>STORAGE CONDITION</label><select name="condition">${condOpts(CATS[cat].cond)}</select></div></div>
      <div class="recommend">Capacity is calculated automatically from length × width × height.</div>
      <div class="modalactions"><button type="button" class="btn" onclick="closeModal()">Cancel</button><button class="btn primary">Save shelf</button></div></form>`;
  }
  document.getElementById("modalback").classList.add("show");
}

function closeModal() { document.getElementById("modalback").classList.remove("show"); }

function addProduct(e) {
  e.preventDefault();
  const f = new FormData(e.target);
  const p = {
    id: Date.now(), name: f.get("name").trim(), length: +f.get("length"), width: +f.get("width"),
    height: +f.get("height"), weight: +f.get("weight"), qty: Math.floor(+f.get("qty")),
    pack: f.get("pack") || "Carton", category: cat, condition: f.get("condition") || CATS[cat].cond,
    priority: f.get("priority"), shelf: "", status: "Unallocated"
  };
  const err = document.getElementById("formErr");
  if (!p.name || !(p.qty >= 1) || !(p.length > 0) || !(p.width > 0) || !(p.height > 0) || !(p.weight > 0)) {
    err.className = "formerr";
    err.textContent = "Please enter a name, positive dimensions and weight, and a quantity of at least 1.";
    return;
  }
  if (!Object.keys(ZONES).some(z => !zoneIssue(p, z))) {
    err.className = "formerr";
    err.innerHTML = "<b>Not added.</b> Outside limits of every shelf division:<br>" + Object.keys(ZONES).map(z => "• " + esc(zoneIssue(p, z))).join("<br>");
    return;
  }
  products.push(p);
  logActivity("Product Added", "Added " + p.name + " (" + packLabel(p) + ", " + p.length + "×" + p.width + "×" + p.height + " cm, " + p.weight + " kg)");
  save(); closeModal(); renderAll();
  toast("Product added successfully");
}

function addShelf(e) {
  e.preventDefault();
  const f = new FormData(e.target), id = f.get("id").trim().toUpperCase();
  if (shelves.some(s => s.id.toUpperCase() === id)) { toast("That shelf ID already exists."); return; }
  const s = { id, zone: f.get("zone"), length: +f.get("length"), width: +f.get("width"), height: +f.get("height"), level: f.get("level"), condition: f.get("condition") };
  shelves.push(s);
  logActivity("Shelf Added", "Configured shelf " + s.id + " (Division " + s.zone + ", " + s.length + "×" + s.width + "×" + s.height + " cm, " + s.condition + ")");
  save(); closeModal(); renderAll();
  toast("Shelf configured successfully");
}

function openMovement() {
  const allocated = products.filter(p => p.shelf);
  if (!allocated.length) { toast("No allocated products available to move."); return; }
  document.getElementById("modalTitle").textContent = "Record stock removal";
  document.getElementById("modalBody").innerHTML = `<form onsubmit="removeProduct(event)">
    <div class="formgroup"><label>SELECT PRODUCT TO REMOVE</label><select class="field" style="width:100%" name="pid">${allocated.map(p => `<option value="${p.id}">${esc(p.name)} (×${p.qty || 1}) — ${esc(p.shelf)}</option>`).join("")}</select></div>
    <div class="formgroup" style="margin-top:12px"><label>NOTE</label><input name="note" placeholder="e.g. Moved for dispatch"></div>
    <div class="modalactions"><button type="button" class="btn" onclick="closeModal()">Cancel</button><button class="btn primary">Record removal</button></div></form>`;
  document.getElementById("modalback").classList.add("show");
}

function removeProduct(e) {
  e.preventDefault();
  const f = new FormData(e.target), p = products.find(x => x.id === +f.get("pid"));
  if (!p || !p.shelf) return;
  const old = p.shelf, note = String(f.get("note") || "").trim();
  p.shelf = ""; p.status = "Unallocated";
  movements.unshift({ date: new Date().toLocaleString(), product: p.name + " (×" + (p.qty || 1) + ")", type: "Removed", location: old, note: (note || "Stock removed") + " — by " + userName() });
  logActivity("Stock Removed", "Removed " + p.name + " (×" + (p.qty || 1) + ") from shelf " + old + (note ? " — " + note : ""));
  save(); closeModal(); renderAll();
  toast("Stock movement recorded");
}

function editProduct(id) {
  const p = products.find(x => x.id === id);
  if (!p) return;
  document.getElementById("modalTitle").textContent = "Edit product";
  document.getElementById("modalBody").innerHTML = `<form onsubmit="saveProduct(event)"><input type="hidden" name="id" value="${p.id}"><div class="formgrid">
    <div class="formgroup full"><label>PRODUCT NAME</label><input name="name" required value="${esc(p.name)}"></div>
    <div class="formgroup"><label>BULK PACKING TYPE</label><select name="pack">${PACK_TYPES.map(k => `<option${k === (p.pack || "Carton") ? " selected" : ""}>${k}</option>`).join("")}</select></div>
    <div class="formgroup"><label>NUMBER OF PACKS</label><input name="qty" type="number" min="1" step="1" value="${Number(p.qty) || 1}" required></div>
    <div class="formgroup"><label>LENGTH OF 1 PACK (CM)</label><input name="length" type="number" min="1" step="any" value="${p.length}" required></div>
    <div class="formgroup"><label>WIDTH OF 1 PACK (CM)</label><input name="width" type="number" min="1" step="any" value="${p.width}" required></div>
    <div class="formgroup"><label>HEIGHT OF 1 PACK (CM)</label><input name="height" type="number" min="1" step="any" value="${p.height}" required></div>
    <div class="formgroup"><label>WEIGHT OF 1 PACK (KG)</label><input name="weight" type="number" min=".01" step="any" value="${p.weight}" required></div>
    <div class="formgroup"><label>ACCESS PRIORITY</label><select name="priority">${["Medium", "High", "Low"].map(v => `<option${v === p.priority ? " selected" : ""}>${v}</option>`).join("")}</select></div>
    <div class="formgroup"><label>STORAGE REQUIREMENT</label><select name="condition">${condOpts(need(p))}</select></div></div>
    <div class="recommend">${p.shelf ? "Currently stored on shelf <b>" + esc(p.shelf) + "</b>. " : "Not allocated yet. "}Lower the <b>number of packs</b> when stock is dispatched.</div>
    <div id="formErr"></div>
    <div class="modalactions"><button type="button" class="btn" onclick="closeModal()">Cancel</button><button class="btn primary">Save changes</button></div></form>`;
  document.getElementById("modalback").classList.add("show");
}

function saveProduct(e) {
  e.preventDefault();
  const f = new FormData(e.target), p = products.find(x => x.id === +f.get("id")), err = document.getElementById("formErr");
  if (!p) return;
  const u = { ...p, name: String(f.get("name")).trim(), pack: f.get("pack") || "Carton", qty: Math.floor(+f.get("qty")), length: +f.get("length"), width: +f.get("width"), height: +f.get("height"), weight: +f.get("weight"), priority: f.get("priority"), condition: f.get("condition") };
  if (!u.name || !(u.qty >= 1) || !(u.length > 0) || !(u.width > 0) || !(u.height > 0) || !(u.weight > 0)) {
    err.className = "formerr"; err.textContent = "Please enter a name, positive sizes and weight, and at least 1 pack."; return;
  }
  let r = "";
  if (p.shelf) { const sh = shelves.find(x => x.id === p.shelf); const w = sh ? why(u, sh) : ""; if (w) r = "Not saved: " + w + " (shelf " + sh.id + ")."; }
  else if (!Object.keys(ZONES).some(z => !zoneIssue(u, z))) r = "Not saved: outside limits of every shelf division.";
  if (r) { err.className = "formerr"; err.textContent = r; return; }
  const oldQ = Number(p.qty) || 1;
  Object.assign(p, u);
  const qtyChanged = oldQ !== u.qty;
  movements.unshift({ date: new Date().toLocaleString(), product: p.name, type: qtyChanged ? "Quantity updated" : "Edited", location: p.shelf || "—", note: (qtyChanged ? "Packs changed from " + oldQ + " to " + u.qty : "Product details updated") + " by " + userName() });
  logActivity("Product Edited", qtyChanged ? "Updated " + p.name + " pack count from " + oldQ + " to " + u.qty : "Edited details for " + p.name);
  save(); closeModal(); renderAll();
  toast(qtyChanged ? "Updated: " + p.name + " now " + packLabel(p) : "Product updated");
}

/* KV Freight Scroll Hero Controller */
const KV_CLIP_1080 = "https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/409763c0-95f4-49d3-a601-dc564d55072b.mp4";
const KV_CLIP_720 = "https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/b3718419-7a0a-478d-bfb0-0ff8bef7f3f7.mp4";
const KV_VIEWPORTS = 1.15;
let kvState = {
  vw: 1440, vh: 960, clipTop: 0, clipH: 960,
  aPx: 1100, bPx: 960, stripTravel: 0, giantTravel: 1200,
  manualOffset: 0, targetTime: 0, currentTime: 0,
  lastScrollY: 0, lastTimeMs: performance.now(), smoothedSpeed: 0
};

function kvEnsureVideoSrc() {
  const v = document.getElementById("kvVideo");
  if (!v) return;
  const want = window.innerWidth <= 900 ? KV_CLIP_720 : KV_CLIP_1080;
  if (v.getAttribute("src") !== want) {
    v.setAttribute("src", want);
    v.load();
  }
}

function kvApplyTransforms() {
  const track = document.getElementById("showcaseHero");
  if (!track || track.style.display === "none") return;
  const sy = window.scrollY;

  const pA = Math.min(1, Math.max(0, sy / Math.max(1, kvState.aPx)));
  kvState.targetTime = pA * 4.04;

  const introOpen = pA < 0.14;
  const started = pA > 0.04;
  const settled = pA >= 0.88;

  const heroIntro = document.getElementById("kvHeroIntro");
  const giantWrap = document.getElementById("kvGiantWrap");
  const band = document.getElementById("kvBand");
  const speed = document.getElementById("kvSpeed");
  const cue = document.getElementById("kvScrollCue");
  const bottomBar = document.getElementById("kvBottomBar");
  const bgBand = document.getElementById("kvBgBand");
  const strip = document.getElementById("kvStrip");
  const giant = document.getElementById("kvGiant");

  if (heroIntro) {
    heroIntro.style.opacity = introOpen ? "1" : "0";
    heroIntro.style.transform = introOpen ? "translateY(0)" : "translateY(-14px)";
    heroIntro.style.pointerEvents = introOpen ? "auto" : "none";
  }
  if (giantWrap) giantWrap.style.opacity = introOpen ? "0" : "1";
  if (band) { band.style.opacity = settled ? "1" : "0"; band.style.pointerEvents = settled ? "auto" : "none"; }
  if (speed) speed.style.opacity = started ? "1" : "0";
  if (cue) cue.style.opacity = settled ? "0" : "1";
  if (bottomBar) bottomBar.classList.toggle("visible", settled);

  if (bgBand) {
    const ratio = kvState.targetTime < 3.1 ? 0.829 : kvState.targetTime >= 3.75 ? 0.448 : 0.829 - ((kvState.targetTime - 3.1) / 0.65) * (0.829 - 0.448);
    bgBand.style.top = (kvState.clipTop + ratio * kvState.clipH) + "px";
  }

  const pB = Math.min(1, Math.max(0, (sy - kvState.aPx) / Math.max(1, kvState.bPx)));
  if (pA < 0.82) kvState.manualOffset = 0;

  const rawX = pB * kvState.stripTravel + kvState.manualOffset;
  const clampedX = Math.min(kvState.stripTravel, Math.max(0, rawX));
  kvState.manualOffset = clampedX - pB * kvState.stripTravel;

  if (strip) strip.style.transform = `translate3d(${-clampedX}px, 0, 0)`;
  if (giant) {
    const hProgress = kvState.stripTravel > 0 ? clampedX / kvState.stripTravel : pB;
    giant.style.transform = `translate3d(${kvState.vw * 0.14 - hProgress * kvState.giantTravel}px, 0, 0)`;
  }
}

function kvLayout() {
  const track = document.getElementById("showcaseHero");
  const scene = track?.querySelector(".kv-scene");
  const video = document.getElementById("kvVideo");
  const strip = document.getElementById("kvStrip");
  const giant = document.getElementById("kvGiant");
  if (!track || !video || !strip || track.style.display === "none") return;

  kvEnsureVideoSrc();
  const vw = window.innerWidth;
  const vh = (scene && scene.clientHeight) || window.innerHeight;
  const u = Math.min(vw / 1440, vh / 960);
  track.style.setProperty("--u", u + "px");

  let clipW, clipH, clipLeft, clipTop;
  if (vw <= 768 || vw <= vh) {
    clipW = 1.55 * vw;
    clipH = clipW * (1080 / 1920);
    clipLeft = 0.5 * vw - 0.4 * clipW;
    clipTop = 0.44 * vh - 0.448 * clipH;
  } else {
    const scale = Math.max(vw / 1920, vh / 1080);
    clipW = 1920 * scale;
    clipH = 1080 * scale;
    clipLeft = (vw - clipW) / 2;
    clipTop = (vh - clipH) / 2;
  }

  video.style.width = clipW + "px";
  video.style.height = clipH + "px";
  video.style.left = clipLeft + "px";
  video.style.top = clipTop + "px";

  track.style.setProperty("--edge-px", (clipTop + 0.448 * clipH) + "px");
  const aPx = KV_VIEWPORTS * vh;
  const stripWidth = strip.scrollWidth;
  const padLeft = parseFloat(getComputedStyle(strip).paddingLeft) || 24;
  const stripTravel = Math.max(0, stripWidth - vw + padLeft);
  const bPx = Math.max(vh * 0.85, (stripTravel / Math.max(vw, 320)) * vh * 0.9);
  const giantTravel = giant ? Math.max(vw * 0.85, giant.scrollWidth * 0.52) : vw;

  track.style.height = (vh + aPx + bPx) + "px";

  kvState.vw = vw;
  kvState.vh = vh;
  kvState.clipTop = clipTop;
  kvState.clipH = clipH;
  kvState.aPx = aPx;
  kvState.bPx = bPx;
  kvState.stripTravel = stripTravel;
  kvState.giantTravel = giantTravel;
  kvApplyTransforms();
}

function kvOnScroll() {
  const track = document.getElementById("showcaseHero");
  if (!track || track.style.display === "none") return;
  const sy = window.scrollY;
  const now = performance.now();
  const dt = Math.max(16, now - kvState.lastTimeMs);
  const dy = Math.abs(sy - kvState.lastScrollY);
  const instant = Math.min(99, dy / dt / 0.032);
  kvState.smoothedSpeed = kvState.smoothedSpeed * 0.8 + instant * 0.2;
  kvState.lastScrollY = sy;
  kvState.lastTimeMs = now;
  kvApplyTransforms();
}

function nudgeKvStrip(deltaPx) {
  if (window.scrollY < kvState.aPx * 0.9) {
    window.scrollTo({ top: kvState.aPx + 24, behavior: "smooth" });
  }
  kvState.manualOffset += deltaPx;
  kvApplyTransforms();
}

function kvTick() {
  const track = document.getElementById("showcaseHero");
  const video = document.getElementById("kvVideo");
  const speed = document.getElementById("kvSpeed");
  if (track && track.style.display !== "none" && video) {
    const diff = kvState.targetTime - kvState.currentTime;
    if (Math.abs(diff) > 0.004) {
      kvState.currentTime += diff * 0.32;
      const dur = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 4.04;
      const clamped = Math.min(dur, Math.max(0, kvState.currentTime));
      if (video.readyState >= 1 && !video.seeking && Math.abs(video.currentTime - clamped) > 0.012) {
        video.currentTime = clamped;
      }
    }
    if (kvState.smoothedSpeed > 0.15) {
      kvState.smoothedSpeed *= 0.92;
      if (speed) speed.textContent = String(Math.min(99, Math.round(kvState.smoothedSpeed))).padStart(2, "0") + " KM/H";
    } else if (kvState.smoothedSpeed > 0) {
      kvState.smoothedSpeed = 0;
      if (speed) speed.textContent = "00 KM/H";
    }
  }
  requestAnimationFrame(kvTick);
}

function scrollToKvServices() {
  kvState.manualOffset = 0;
  const vh = kvState.vh || window.innerHeight;
  window.scrollTo({ top: KV_VIEWPORTS * vh + Math.min(180, vh * 0.18), behavior: "smooth" });
}

(function bindKvHorizontalControls() {
  const band = document.getElementById("kvBand");
  if (!band) return;
  let dragging = false, startX = 0, startY = 0, startManual = 0, horizontalLocked = null;

  band.addEventListener("touchstart", function (e) {
    if (e.touches.length !== 1) return;
    startX = e.touches[0].clientX;
    startY = e.touches[0].clientY;
    startManual = kvState.manualOffset;
    horizontalLocked = null;
  }, { passive: true });

  band.addEventListener("touchmove", function (e) {
    if (e.touches.length !== 1) return;
    const dx = startX - e.touches[0].clientX;
    const dy = startY - e.touches[0].clientY;
    if (horizontalLocked === null && (Math.abs(dx) > 6 || Math.abs(dy) > 6)) {
      horizontalLocked = Math.abs(dx) > Math.abs(dy);
    }
    if (horizontalLocked) {
      e.preventDefault();
      kvState.manualOffset = startManual + dx * 1.15;
      kvApplyTransforms();
    }
  }, { passive: false });

  band.addEventListener("mousedown", function (e) {
    if (e.target.closest("button, a")) return;
    dragging = true;
    startX = e.clientX;
    startManual = kvState.manualOffset;
    band.classList.add("is-grabbing");
  });

  window.addEventListener("mousemove", function (e) {
    if (!dragging) return;
    kvState.manualOffset = startManual + (startX - e.clientX) * 1.1;
    kvApplyTransforms();
  });

  window.addEventListener("mouseup", function () {
    if (!dragging) return;
    dragging = false;
    band.classList.remove("is-grabbing");
  });

  band.addEventListener("wheel", function (e) {
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 2) {
      e.preventDefault();
      kvState.manualOffset += e.deltaX;
      kvApplyTransforms();
    }
  }, { passive: false });
})();

window.addEventListener("resize", kvLayout);
window.addEventListener("scroll", kvOnScroll, { passive: true });
if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(kvLayout);
}
if (typeof ResizeObserver !== "undefined" && document.getElementById("kvStrip")) {
  new ResizeObserver(kvLayout).observe(document.getElementById("kvStrip"));
}
document.getElementById("kvVideo")?.addEventListener("loadedmetadata", function () {
  this.pause();
  kvApplyTransforms();
});
requestAnimationFrame(kvTick);

if (sGet("ss_auth") === "1") start();
else {
  document.getElementById("appShell").style.display = "none";
  document.getElementById("showcaseHero").style.display = "block";
  kvLayout();
}
