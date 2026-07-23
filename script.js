"use strict";

const STORAGE_KEYS = {
  accounts: "mah_accounts",
  session: "mah_session_active",
  devGames: "mah_dev_games",
  forum: "mah_forum_posts",
  notifications: "mah_notifications",
  approvals: "mah_approvals",
  versions: "mah_versions",
  settings: "mah_settings"
};

const DAY_MS = 86400000;
const WEEK_MS = DAY_MS * 7;

const JEUX_INTEGRES = [
  { id: "base-defense", titre: "Base Defense Strategy", badge: "TOWER DEFENSE", desc: "Defends ta base contre des vagues nerveuses.", logo: "ðŸ°", dateAjout: Date.now() - DAY_MS * 2, popularite: 38, modes: ["solo"] },
  { id: "tictactoe", titre: "Morpion Neon", badge: "REFLEXION", desc: "Un morpion avec IA et mode local.", logo: "âŒ", dateAjout: Date.now(), popularite: 25, modes: ["solo", "local"] },
  { id: "echecs", titre: "Echecs Express", badge: "STRATEGIE", desc: "Une version arcade des echecs.", logo: "â™Ÿï¸", dateAjout: Date.now(), popularite: 21, modes: ["solo", "local"] },
  { id: "dames", titre: "Jeu de Dames", badge: "CLASSIQUE", desc: "Capture et promotion en duel local.", logo: "â›€", dateAjout: Date.now() - DAY_MS * 10, popularite: 18, modes: ["solo", "local"] },
  { id: "billard", titre: "8-Ball Pool Mini", badge: "SPORT", desc: "Billard arcade precis et nerveux.", logo: "ðŸŽ±", dateAjout: Date.now(), popularite: 20, modes: ["solo", "local"] },
  { id: "puissance4", titre: "Puissance 4 Neon", badge: "REFLEXION", desc: "Aligne 4 jetons contre l IA.", logo: "ðŸŸ¡", dateAjout: Date.now(), popularite: 26, modes: ["solo", "local"] },
  { id: "pong", titre: "Pong Arcade 1972", badge: "RETRO", desc: "Le classique du duel arcade.", logo: "ðŸ“", dateAjout: Date.now() - DAY_MS * 20, popularite: 31, modes: ["solo", "local"] },
  { id: "snake", titre: "Cyber Snake", badge: "ARCADE", desc: "Snake avec combos et multiplicateurs.", logo: "ðŸ", dateAjout: Date.now(), popularite: 33, modes: ["solo"] },
  { id: "tetris", titre: "Tetris Blocks", badge: "PUZZLE", desc: "Lignes, combos et speed-up.", logo: "ðŸ§±", dateAjout: Date.now(), popularite: 35, modes: ["solo"] },
  { id: "brickbreaker", titre: "Casse-Briques", badge: "ARCADE", desc: "Multi-balles et combos.", logo: "ðŸ§¨", dateAjout: Date.now(), popularite: 27, modes: ["solo"] },
  { id: "memory", titre: "Memory Cards", badge: "MEMOIRE", desc: "Retrouve les paires le plus vite possible.", logo: "ðŸ§ ", dateAjout: Date.now(), popularite: 16, modes: ["solo", "local"] },
  { id: "flappy", titre: "Flappy Cyber", badge: "SKILL", desc: "Dur, injuste, donc parfait.", logo: "ðŸ¦", dateAjout: Date.now(), popularite: 29, modes: ["solo"] },
  { id: "dino", titre: "Dino Runner", badge: "ENDLESS", desc: "Cours et evite les obstacles.", logo: "ðŸ¦–", dateAjout: Date.now(), popularite: 30, modes: ["solo", "local"] },
  { id: "demineur", titre: "Demineur Neon", badge: "TACTIQUE", desc: "Trouve les cases sans exploser.", logo: "ðŸ’£", dateAjout: Date.now(), popularite: 19, modes: ["solo"] }
];

const ACHIEVEMENTS = [
  { id: "first_login", icon: "ðŸ”‘", title: "Premier Pas", desc: "Creer un compte." },
  { id: "first_game", icon: "ðŸ•¹ï¸", title: "Premier Lancement", desc: "Lancer un jeu." },
  { id: "veteran_10", icon: "âš”ï¸", title: "Habitue", desc: "Jouer 10 parties." },
  { id: "time_master", icon: "â³", title: "Time Grinder", desc: "Jouer 15 minutes." },
  { id: "dev_genius", icon: "ðŸ› ï¸", title: "Builder", desc: "Soumettre un jeu." },
  { id: "forum_voice", icon: "ðŸ’¬", title: "Voix du Hub", desc: "Publier sur le forum." },
  { id: "critic", icon: "ðŸ”¥", title: "Critique", desc: "Poster un avis." },
  { id: "winner_25", icon: "ðŸ‘‘", title: "GOAT", desc: "Gagner 25 parties." }
];

let catalogueJeux = [];
let utilisateurConnecte = null;
let jeuActuelId = null;
let authMode = "login";
let difficultyActuelle = "normal";
let gameModeActuel = "solo";
let commentaireTriActuel = "pertinence";
let forumTriActuel = "pertinence";
let carouselIndex = 0;
let carouselBaseGames = [];
let carouselTimer = null;
let jeuActifCleanup = null;
let playTimeInterval = null;

function jsonGet(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key) || JSON.stringify(fallback)); }
  catch (error) { return fallback; }
}
function jsonSet(key, value) { localStorage.setItem(key, JSON.stringify(value)); }
function getAccounts() { return jsonGet(STORAGE_KEYS.accounts, {}); }
function setAccounts(value) { jsonSet(STORAGE_KEYS.accounts, value); }
function getDayStamp() { return new Date().toISOString().slice(0, 10); }
function escapeHtml(value) {
  const map = { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" };
  return String(value == null ? "" : value).replace(/[&<>"']/g, function(character) { return map[character]; });
}
function roleClass(role) { return String(role || "JOUEUR").toLowerCase(); }
function roleLabel(role) {
  if (role === "FONDATEUR") return "ðŸ‘‘ FONDATEUR";
  if (role === "DEVELOPPEUR") return "ðŸ› ï¸ DEV";
  if (role === "ADMIN") return "âš™ï¸ ADMIN";
  return "JOUEUR";
}
function toast(icon, title, description) {
  const node = document.createElement("div");
  node.className = "toast-notification";
  node.innerHTML = `<span class="toast-icon">${icon}</span><div class="toast-text"><span class="toast-title">${escapeHtml(title)}</span><span>${escapeHtml(description || "")}</span></div>`;
  document.body.appendChild(node);
  setTimeout(function() { node.remove(); }, 3500);
}
function saveSession(username) { jsonSet(STORAGE_KEYS.session, { username: username }); }
function clearSession() { localStorage.removeItem(STORAGE_KEYS.session); }
function getCurrentDifficultyFactor() { return { easy: 0.8, normal: 1, hard: 1.25 }[difficultyActuelle] || 1; }

function bootstrapData() {
  if (!localStorage.getItem(STORAGE_KEYS.settings)) jsonSet(STORAGE_KEYS.settings, { recommendedRotationDate: getDayStamp(), featuredCache: [] });
  if (!localStorage.getItem(STORAGE_KEYS.notifications)) jsonSet(STORAGE_KEYS.notifications, []);
  if (!localStorage.getItem(STORAGE_KEYS.approvals)) jsonSet(STORAGE_KEYS.approvals, []);
  if (!localStorage.getItem(STORAGE_KEYS.versions)) jsonSet(STORAGE_KEYS.versions, []);
}
function genererFaviconMTX() {
  const canvas = document.createElement("canvas");
  canvas.width = 64; canvas.height = 64;
  const context = canvas.getContext("2d");
  context.fillStyle = "#05070c"; context.fillRect(0, 0, 64, 64);
  context.fillStyle = "#00f2ff"; context.beginPath(); context.arc(32, 32, 28, 0, Math.PI * 2); context.fill();
  context.fillStyle = "#05070c"; context.font = "900 36px sans-serif"; context.textAlign = "center"; context.textBaseline = "middle"; context.fillText("M", 32, 34);
  const favicon = document.getElementById("dynamicFavicon");
  if (favicon) favicon.href = canvas.toDataURL("image/png");
}

function chargerCatalogueComplet() {
  catalogueJeux = JEUX_INTEGRES.slice();
  const customGames = jsonGet(STORAGE_KEYS.devGames, []);
  customGames.filter(function(game) { return game.status === "approved"; }).forEach(function(game) {
    game.dateAjout = game.dateAjout || Date.now();
    catalogueJeux.push(game);
  });
}
function genererRecommandesDuJour() {
  return catalogueJeux.slice().sort(function(a, b) { return (b.popularite || 0) - (a.popularite || 0); }).slice(0, 8);
}
function getRecommendedGames() {
  const settings = jsonGet(STORAGE_KEYS.settings, { featuredCache: [] });
  let games = (settings.featuredCache || []).map(function(id) { return catalogueJeux.find(function(game) { return game.id === id; }); }).filter(Boolean);
  if (!games.length) {
    games = genererRecommandesDuJour();
    settings.featuredCache = games.map(function(game) { return game.id; });
    settings.recommendedRotationDate = getDayStamp();
    jsonSet(STORAGE_KEYS.settings, settings);
  }
  return games;
}
function afficherCatalogue(list) {
  const games = list || catalogueJeux;
  const container = document.getElementById("gamesContainer");
  const count = document.getElementById("gamesCount");
  if (!container) return;
  if (count) count.textContent = games.length;
  container.innerHTML = games.map(function(game) {
    const isNew = Date.now() - (game.dateAjout || 0) <= WEEK_MS;
    return `<article class="game-card"><div class="game-thumb">${isNew ? "<span class=\"badge-new\">NOUVEAU</span>" : ""}<span class="badge">${escapeHtml(game.badge || "ARCADE")}</span><span>${escapeHtml(game.logo || "ðŸŽ®")}</span></div><div class="game-info"><h3>${escapeHtml(game.titre)}</h3><p>${escapeHtml(game.desc)}</p><div class="game-meta"><span>ðŸ”¥ ${game.popularite || 0}</span><span>${(game.modes || ["solo"]).includes("local") ? "ðŸ‘¥ 2 joueurs" : "ðŸ¤– solo"}</span></div><button class="btn-play-card" onclick="lancerJeuParId('${game.id}')">JOUER</button></div></article>`;
  }).join("");
}
function afficherNouveauxJeux() {
  const container = document.getElementById("newGamesContainer");
  if (!container) return;
  const games = catalogueJeux.filter(function(game) { return Date.now() - (game.dateAjout || 0) <= WEEK_MS; });
  container.innerHTML = games.length ? games.map(function(game) { return `<article class="game-card"><div class="game-thumb"><span class="badge-new">NOUVEAU</span><span class="badge">${escapeHtml(game.badge || "ARCADE")}</span><span>${escapeHtml(game.logo || "ðŸŽ®")}</span></div><div class="game-info"><h3>${escapeHtml(game.titre)}</h3><p>${escapeHtml(game.desc)}</p><button class="btn-play-card" onclick="lancerJeuParId('${game.id}')">JOUER</button></div></article>`; }).join("") : `<p style="color:var(--text-secondary)">Rien de neuf pour le moment.</p>`;
}
function filtrerJeux() {
  const query = document.getElementById("searchGameInput").value.toLowerCase().trim();
  const sort = document.getElementById("sortGames").value;
  const result = catalogueJeux.filter(function(game) { return game.titre.toLowerCase().includes(query) || (game.badge || "").toLowerCase().includes(query) || (game.desc || "").toLowerCase().includes(query); });
  if (sort === "popular") result.sort(function(a, b) { return (b.popularite || 0) - (a.popularite || 0); });
  if (sort === "alpha") result.sort(function(a, b) { return a.titre.localeCompare(b.titre, "fr"); });
  if (sort === "recent") result.sort(function(a, b) { return (b.dateAjout || 0) - (a.dateAjout || 0); });
  afficherCatalogue(result);
}

function initialiserCarousel() {
  const slider = document.getElementById("carouselSlider");
  if (!slider) return;
  carouselBaseGames = getRecommendedGames();
  if (!carouselBaseGames.length) { slider.innerHTML = "<p>Aucun jeu disponible.</p>"; return; }
  const allGames = carouselBaseGames.concat(carouselBaseGames, carouselBaseGames);
  slider.innerHTML = allGames.map(function(game) { return `<div class="carousel-card"><span class="badge">${escapeHtml(game.badge || "ARCADE")}</span><div style="font-size:2rem;margin:6px 0">${escapeHtml(game.logo || "ðŸŽ®")}</div><h3>${escapeHtml(game.titre)}</h3><p>${escapeHtml(game.desc)}</p><button class="btn-primary-sm" onclick="lancerJeuParId('${game.id}')">JOUER</button></div>`; }).join("");
  carouselIndex = carouselBaseGames.length;
  appliquerPositionCarousel(false);
  if (carouselTimer) clearInterval(carouselTimer);
  carouselTimer = setInterval(function() { slideCarousel(1); }, 5000);
}
function appliquerPositionCarousel(animated) {
  const slider = document.getElementById("carouselSlider");
  if (!slider) return;
  const step = window.innerWidth <= 600 ? 260 : 300;
  slider.style.transition = animated ? "transform .45s ease" : "none";
  slider.style.transform = `translateX(-${carouselIndex * step}px)`;
}
function slideCarousel(direction) {
  if (!carouselBaseGames.length) return;
  carouselIndex += direction;
  appliquerPositionCarousel(true);
  setTimeout(function() {
    if (carouselIndex >= carouselBaseGames.length * 2) { carouselIndex -= carouselBaseGames.length; appliquerPositionCarousel(false); }
    if (carouselIndex < carouselBaseGames.length) { carouselIndex += carouselBaseGames.length; appliquerPositionCarousel(false); }
  }, 470);
}

function binderNavigation() {
  document.querySelectorAll("#mainNav a").forEach(function(link) { link.addEventListener("click", function(event) { event.preventDefault(); naviguerSection(link.dataset.section); }); });
  window.addEventListener("scroll", mettreAJourNavActive);
}
function naviguerSection(id) {
  if (jeuActuelId) quitterJeu();
  const section = document.getElementById(id);
  if (section) section.scrollIntoView({ behavior: "smooth", block: "start" });
}
function mettreAJourNavActive() {}
function binderModals() { document.querySelectorAll(".modal-overlay").forEach(function(modal) { modal.addEventListener("click", function(event) { if (event.target === modal) modal.classList.add("hidden"); }); }); }

function verifierSession() {
  const session = jsonGet(STORAGE_KEYS.session, null);
  const accounts = getAccounts();
  if (session && accounts[session.username] && !accounts[session.username].banni) utilisateurConnecte = Object.assign({ username: session.username }, accounts[session.username]);
  mettreAJourInterfaceUser();
}
function sauvegarderCompteActuel() {
  if (!utilisateurConnecte) return;
  const accounts = getAccounts();
  const copy = Object.assign({}, utilisateurConnecte);
  delete copy.username;
  accounts[utilisateurConnecte.username] = copy;
  setAccounts(accounts);
}
function ouvrirModalAuth() { authMode = "login"; appliquerModeAuthUI(); document.getElementById("authModal").classList.remove("hidden"); }
function fermerModalAuth() { document.getElementById("authModal").classList.add("hidden"); document.getElementById("authForm").reset(); }
function basculerModeAuth() { authMode = authMode === "login" ? "register" : "login"; appliquerModeAuthUI(); }
function appliquerModeAuthUI() {
  const register = authMode === "register";
  document.getElementById("authTitle").textContent = register ? "CREER UN COMPTE" : "CONNEXION";
  document.getElementById("authSubtitle").textContent = register ? "Le premier compte devient fondateur." : "Accede au catalogue et aux scores.";
  document.getElementById("emailFormGroup").classList.toggle("hidden", !register);
  document.getElementById("btnAuthSubmit").textContent = register ? "S INSCRIRE" : "SE CONNECTER";
  document.getElementById("authSwitchText").textContent = register ? "Deja inscrit ?" : "Pas de compte ?";
  document.getElementById("btnSwitchAuth").textContent = register ? "Se connecter" : "S inscrire";
  document.getElementById("authError").classList.add("hidden");
}
function afficherErreurAuth(message) { const error = document.getElementById("authError"); error.textContent = message; error.classList.remove("hidden"); }
function gererSoumissionAuth(event) { event.preventDefault(); authMode === "register" ? inscription() : connexion(); }
function inscription() {
  const username = document.getElementById("authUsername").value.trim().toLowerCase();
  const password = document.getElementById("authPassword").value.trim();
  const email = document.getElementById("authEmail").value.trim();
  const accounts = getAccounts();
  if (!username || !password) return afficherErreurAuth("Pseudo et mot de passe requis.");
  if (accounts[username]) return afficherErreurAuth("Ce pseudo existe deja.");
  const first = Object.keys(accounts).length === 0;
  accounts[username] = { password: password, email: email, role: first ? "FONDATEUR" : "JOUEUR", banni: false, gamesPlayed: 0, wins: 0, playTimeSeconds: 0, succes: ["first_login"], createdAt: Date.now() };
  setAccounts(accounts); utilisateurConnecte = Object.assign({ username: username }, accounts[username]); saveSession(username); fermerModalAuth(); mettreAJourInterfaceUser();
  if (first) toast("ðŸ‘‘", "Fondateur cree", "Le hub est a toi.");
}
function connexion() {
  const username = document.getElementById("authUsername").value.trim().toLowerCase();
  const password = document.getElementById("authPassword").value.trim();
  const account = getAccounts()[username];
  if (!account) return afficherErreurAuth("Compte introuvable.");
  if (account.banni) return afficherErreurAuth("Compte banni.");
  if (account.password !== password) return afficherErreurAuth("Mot de passe incorrect.");
  utilisateurConnecte = Object.assign({ username: username }, account); saveSession(username); fermerModalAuth(); mettreAJourInterfaceUser();
}
function deconnexion() { sauvegarderCompteActuel(); utilisateurConnecte = null; clearSession(); quitterJeu(); mettreAJourInterfaceUser(); }
function mettreAJourInterfaceUser() {
  const connected = Boolean(utilisateurConnecte);
  document.getElementById("btnOpenAuth").classList.toggle("hidden", connected);
  document.getElementById("userProfile").classList.toggle("hidden", !connected);
  document.getElementById("btnLogoutHeader").classList.toggle("hidden", !connected);
  document.getElementById("notifBell").classList.toggle("hidden", !connected);
  document.getElementById("loggedOutMessage").classList.toggle("hidden", connected);
  document.getElementById("gamesContainer").classList.toggle("hidden", !connected);
  if (connected) {
    document.getElementById("userNameDisplay").textContent = utilisateurConnecte.username;
    const badge = document.getElementById("userBadgeRole"); badge.textContent = roleLabel(utilisateurConnecte.role); badge.className = `badge-role ${roleClass(utilisateurConnecte.role)}`;
  }
  document.getElementById("btnOpenAdmin").classList.toggle("hidden", !connected || !["ADMIN", "FONDATEUR"].includes(utilisateurConnecte.role));
  document.getElementById("btnOpenDevPanel").classList.toggle("hidden", !connected || !["DEVELOPPEUR", "FONDATEUR"].includes(utilisateurConnecte.role));
  document.getElementById("btnOpenFondateur").classList.toggle("hidden", !connected || utilisateurConnecte.role !== "FONDATEUR");
}

function debloquerSucces(id) { if (!utilisateurConnecte) return; utilisateurConnecte.succes = utilisateurConnecte.succes || []; if (!utilisateurConnecte.succes.includes(id)) { utilisateurConnecte.succes.push(id); sauvegarderCompteActuel(); } }
function ouvrirModalProfil() { if (!utilisateurConnecte) return; document.getElementById("profileUsername").textContent = utilisateurConnecte.username; document.getElementById("profileEmail").textContent = utilisateurConnecte.email || "Aucun email"; document.getElementById("statGamesPlayed").textContent = utilisateurConnecte.gamesPlayed || 0; document.getElementById("statPlayTime").textContent = Math.floor((utilisateurConnecte.playTimeSeconds || 0) / 60) + "m"; document.getElementById("statWins").textContent = utilisateurConnecte.wins || 0; document.getElementById("profileModal").classList.remove("hidden"); }
function fermerModalProfil() { document.getElementById("profileModal").classList.add("hidden"); }

function ajouterNotification(data) { const list = jsonGet(STORAGE_KEYS.notifications, []); list.unshift(Object.assign({ id: "n-" + Date.now(), to: "ALL", readBy: [] }, data)); jsonSet(STORAGE_KEYS.notifications, list); }
function ouvrirNotifications() { const list = jsonGet(STORAGE_KEYS.notifications, []).filter(function(item) { return item.to === "ALL" || (utilisateurConnecte && item.to === utilisateurConnecte.username); }); document.getElementById("notifList").innerHTML = list.length ? list.map(function(item) { return `<div class="notif-item"><div class="notif-title">${escapeHtml(item.title)}</div><div class="notif-desc">${escapeHtml(item.desc)}</div></div>`; }).join("") : "<p>Aucune notification.</p>"; document.getElementById("notifModal").classList.remove("hidden"); }
function fermerNotifications() { document.getElementById("notifModal").classList.add("hidden"); }
function mettreAJourCompteurNotifications() {}

function ouvrirPanelAdmin() { document.getElementById("adminModal").classList.remove("hidden"); rafraichirListesAdmin(); }
function fermerPanelAdmin() { document.getElementById("adminModal").classList.add("hidden"); }
function rafraichirListesAdmin() { const list = document.getElementById("usersAdminUl"); const accounts = getAccounts(); list.innerHTML = Object.keys(accounts).map(function(name) { return `<li><strong>${escapeHtml(name)}</strong><span class="badge-role ${roleClass(accounts[name].role)}">${roleLabel(accounts[name].role)}</span></li>`; }).join("") || "<li>Aucun compte.</li>"; }
function ouvrirPanelFondateur() { document.getElementById("fondateurModal").classList.remove("hidden"); rafraichirListeFondateur(); }
function fermerPanelFondateur() { document.getElementById("fondateurModal").classList.add("hidden"); }
function rafraichirListeFondateur() { const list = document.getElementById("fondateurUsersList"); const accounts = getAccounts(); list.innerHTML = Object.keys(accounts).map(function(name) { return `<li><strong>${escapeHtml(name)}</strong><span class="badge-role ${roleClass(accounts[name].role)}">${roleLabel(accounts[name].role)}</span></li>`; }).join("") || "<li>Aucun compte.</li>"; }
function switchFondateurTab(id) { document.querySelectorAll(".ftab-content").forEach(function(content) { content.classList.toggle("active", content.id === id); content.classList.toggle("hidden", content.id !== id); }); }
function ouvrirPanelDev() { document.getElementById("devModal").classList.remove("hidden"); }
function fermerPanelDev() { document.getElementById("devModal").classList.add("hidden"); }
function switchDevTab(id) { document.querySelectorAll(".dtab-content").forEach(function(content) { content.classList.toggle("active", content.id === id); content.classList.toggle("hidden", content.id !== id); }); }
function rafraichirApprovals() { const list = document.getElementById("approvalsList"); if (list) list.innerHTML = "<p>Aucune demande en attente.</p>"; }
function envoyerBroadcast() { const value = document.getElementById("broadcastMsg").value.trim(); if (!value) return; ajouterNotification({ title: "Message du fondateur", desc: value }); document.getElementById("broadcastMsg").value = ""; }
function resetAllScores() { if (!confirm("Reinitialiser tous les scores ?")) return; Object.keys(localStorage).filter(function(key) { return key.startsWith("mah_scores_"); }).forEach(function(key) { localStorage.removeItem(key); }); }
function resetAllAchievements() { if (!confirm("Reinitialiser tous les succes ?")) return; const accounts = getAccounts(); Object.keys(accounts).forEach(function(name) { accounts[name].succes = []; }); setAccounts(accounts); }
function resetAllAccounts() { if (!confirm("Supprimer tous les comptes sauf le fondateur ?")) return; const accounts = getAccounts(); const entry = Object.entries(accounts).find(function(pair) { return pair[1].role === "FONDATEUR"; }); if (entry) { const onlyFounder = {}; onlyFounder[entry[0]] = entry[1]; setAccounts(onlyFounder); } }
function setRoleFondateur() {}
function toggleBanUserDirect() {}
function approuverDemande() {}
function refuserDemande() {}
function demanderActionAdmin() {}
function soumettreJeuDev(event) { event.preventDefault(); toast("ðŸ“¤", "Jeu soumis", "Fonction disponible dans la prochaine version."); }
function renderDevGames() {}
function renderDevVersions() {}

function enregistrerScore(gameId, score) { if (!utilisateurConnecte) return; const key = "mah_scores_" + gameId; const scores = jsonGet(key, []); const old = scores.find(function(item) { return item.user === utilisateurConnecte.username; }); if (old) old.score = Math.max(old.score, score); else scores.push({ user: utilisateurConnecte.username, score: score }); scores.sort(function(a, b) { return b.score - a.score; }); jsonSet(key, scores); afficherLeaderboard(gameId); }
function incrementerVictoire(gameId) { if (!utilisateurConnecte) return; utilisateurConnecte.wins = (utilisateurConnecte.wins || 0) + 1; sauvegarderCompteActuel(); enregistrerScore(gameId, utilisateurConnecte.wins); }
function afficherLeaderboard(gameId) { const list = jsonGet("mah_scores_" + gameId, []); const node = document.getElementById("leaderboardList"); if (node) node.innerHTML = list.length ? list.slice(0, 5).map(function(item, index) { return `<li><span>${index + 1}. ${escapeHtml(item.user)}</span><strong>${item.score}</strong></li>`; }).join("") : "<li>Aucun score</li>"; }

function posterCommentaireJeu() { const input = document.getElementById("inputGameComment"); const text = input.value.trim(); if (!text || !utilisateurConnecte || !jeuActuelId) return; const key = "mah_comments_" + jeuActuelId; const comments = jsonGet(key, []); comments.unshift({ id: "c-" + Date.now(), user: utilisateurConnecte.username, msg: text, date: Date.now(), upvotes: [], downvotes: [] }); jsonSet(key, comments); input.value = ""; chargerCommentairesJeu(jeuActuelId); }
function trierCommentaires(mode) { commentaireTriActuel = mode; if (jeuActuelId) chargerCommentairesJeu(jeuActuelId); }
function voterCommentaire(gameId, commentId, type) { const comments = jsonGet("mah_comments_" + gameId, []); const comment = comments.find(function(item) { return item.id === commentId; }); if (!comment || !utilisateurConnecte) return; comment.upvotes = comment.upvotes || []; comment.downvotes = comment.downvotes || []; comment.upvotes = comment.upvotes.filter(function(name) { return name !== utilisateurConnecte.username; }); comment.downvotes = comment.downvotes.filter(function(name) { return name !== utilisateurConnecte.username; }); (type === "up" ? comment.upvotes : comment.downvotes).push(utilisateurConnecte.username); jsonSet("mah_comments_" + gameId, comments); chargerCommentairesJeu(gameId); }
function chargerCommentairesJeu(gameId) { const node = document.getElementById("gameCommentsList"); if (!node) return; const comments = jsonGet("mah_comments_" + gameId, []); node.innerHTML = comments.length ? comments.map(function(comment) { return `<div class="comment-item"><strong>${escapeHtml(comment.user)}</strong><p>${escapeHtml(comment.msg)}</p></div>`; }).join("") : "<p>Aucun avis pour le moment.</p>"; }
function publierMessageForum() { const input = document.getElementById("forumMessageInput"); const text = input.value.trim(); if (!text || !utilisateurConnecte) return; const posts = jsonGet(STORAGE_KEYS.forum, []); posts.unshift({ id: "f-" + Date.now(), user: utilisateurConnecte.username, cat: document.getElementById("forumCategorySelect").value, text: text, date: Date.now(), upvotes: [], downvotes: [] }); jsonSet(STORAGE_KEYS.forum, posts); input.value = ""; chargerForum(); }
function trierForum(mode) { forumTriActuel = mode; chargerForum(); }
function chargerForum() { const node = document.getElementById("forumPostsContainer"); if (!node) return; const posts = jsonGet(STORAGE_KEYS.forum, []); node.innerHTML = posts.length ? posts.map(function(post) { return `<div class="forum-post"><span class="post-cat ${post.cat}">${escapeHtml(post.cat)}</span><strong>${escapeHtml(post.user)}</strong><p>${escapeHtml(post.text)}</p></div>`; }).join("") : "<p>Aucun message pour le moment.</p>"; }
function voterForum() {}

const GAMES = {};

GAMES.tictactoe = function(zone, config) {
  const local = config.mode === "local";
  zone.innerHTML = `<h2 style="font-family:Orbitron;color:#00f2ff">MORPION NEON</h2><div id="tttBoard" class="mg-grid" style="grid-template-columns:repeat(3,86px)"></div><p id="tttStatus">${local ? "Tour de X" : "A toi de jouer"}</p><button class="mini-btn" id="tttReset">Recommencer</button>`;
  let board = Array(9).fill(null); let turn = "X"; let finished = false;
  const boardNode = document.getElementById("tttBoard"); const status = document.getElementById("tttStatus");
  function win() { const lines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]]; for (const line of lines) if (board[line[0]] && board[line[0]] === board[line[1]] && board[line[0]] === board[line[2]]) return board[line[0]]; return board.includes(null) ? null : "draw"; }
  function render() { boardNode.innerHTML = board.map(function(value, index) { return `<button class="mg-cell" data-index="${index}" style="width:86px;height:86px;font-size:2rem;background:#0a0f18;color:${value === "X" ? "#00f2ff" : "#ff3366"};border:1px solid #00f2ff">${value || ""}</button>`; }).join(""); boardNode.querySelectorAll("button").forEach(function(button) { button.addEventListener("click", play); }); }
  function finish(result) { finished = true; if (result === "X") { status.textContent = "Tu as gagne"; incrementerVictoire("tictactoe"); } else if (result === "O") status.textContent = "IA gagne"; else status.textContent = "Match nul"; }
  function ai() { if (finished) return; const empty = board.map(function(value, index) { return value ? null : index; }).filter(function(value) { return value !== null; }); if (!empty.length) return; board[empty[Math.floor(Math.random() * empty.length)]] = "O"; render(); const result = win(); if (result) finish(result); }
  function play(event) { if (finished) return; const index = Number(event.currentTarget.dataset.index); if (board[index]) return; board[index] = "X"; let result = win(); render(); if (result) return finish(result); if (local) { turn = turn === "X" ? "O" : "X"; status.textContent = `Tour de ${turn}`; return; } setTimeout(ai, 250); }
  document.getElementById("tttReset").addEventListener("click", function() { board = Array(9).fill(null); turn = "X"; finished = false; status.textContent = local ? "Tour de X" : "A toi de jouer"; render(); });
  render(); return function() {};
};

GAMES.snake = function(zone) {
  zone.innerHTML = `<canvas id="snakeCanvas" width="420" height="420" style="background:#05070c;border:2px solid #00ff87"></canvas><p>Fleches directionnelles</p><button class="mini-btn" id="snakeReset">Recommencer</button>`;
  const canvas = document.getElementById("snakeCanvas"); const context = canvas.getContext("2d"); let snake; let direction; let nextDirection; let food; let score; let timer; let active;
  function start() { snake = [{ x: 8, y: 8 }]; direction = { x: 1, y: 0 }; nextDirection = { x: 1, y: 0 }; food = { x: 12, y: 8 }; score = 0; active = true; clearInterval(timer); timer = setInterval(step, difficultyActuelle === "hard" ? 80 : 110); draw(); }
  function key(event) { const directions = { ArrowUp: { x: 0, y: -1 }, ArrowDown: { x: 0, y: 1 }, ArrowLeft: { x: -1, y: 0 }, ArrowRight: { x: 1, y: 0 } }; if (directions[event.key]) { event.preventDefault(); const next = directions[event.key]; if (!(next.x === -direction.x && next.y === -direction.y)) nextDirection = next; } }
  function step() { if (!active) return; direction = nextDirection; const head = { x: snake[0].x + direction.x, y: snake[0].y + direction.y }; if (head.x < 0 || head.x >= 21 || head.y < 0 || head.y >= 21 || snake.some(function(part) { return part.x === head.x && part.y === head.y; })) { active = false; clearInterval(timer); draw(); return; } snake.unshift(head); if (head.x === food.x && head.y === food.y) { score += 10; food = { x: Math.floor(Math.random() * 21), y: Math.floor(Math.random() * 21) }; } else snake.pop(); draw(); }
  function draw() { context.fillStyle = "#05070c"; context.fillRect(0, 0, 420, 420); context.fillStyle = "#ff3366"; context.fillRect(food.x * 20, food.y * 20, 18, 18); context.fillStyle = "#00ff87"; snake.forEach(function(part) { context.fillRect(part.x * 20, part.y * 20, 18, 18); }); context.fillStyle = "#fff"; context.font = "14px sans-serif"; context.fillText(`Score: ${score}`, 8, 16); if (!active) { context.font = "22px sans-serif"; context.fillText("GAME OVER", 150, 210); } }
  window.addEventListener("keydown", key); document.getElementById("snakeReset").addEventListener("click", start); start(); return function() { active = false; clearInterval(timer); window.removeEventListener("keydown", key); };
};

["echecs", "dames", "billard", "tetris", "brickbreaker", "memory", "flappy", "dino", "demineur", "base-defense", "pong"].forEach(function(id) {
  if (!GAMES[id]) GAMES[id] = function(zone) { zone.innerHTML = `<div style="padding:40px;text-align:center"><h2>${id.toUpperCase()}</h2><p>Jeu pret a etre ajoute.</p></div>`; return function() {}; };
});

function lancerJeuParId(id) {
  if (!utilisateurConnecte) { ouvrirModalAuth(); return; }
  nettoyerJeuActif(); jeuActuelId = id;
  const game = catalogueJeux.find(function(item) { return item.id === id; }); if (!game) return;
  document.getElementById("currentPlayingTitle").textContent = game.titre.toUpperCase();
  document.getElementById("currentGameDescription").textContent = game.desc;
  const modeSelect = document.getElementById("modeSelect"); modeSelect.innerHTML = (game.modes || ["solo"]).map(function(mode) { return `<option value="${mode}">${mode === "solo" ? "Solo vs IA" : "2 joueurs local"}</option>`; }).join("");
  gameModeActuel = (game.modes || ["solo"]).includes(gameModeActuel) ? gameModeActuel : game.modes[0]; modeSelect.value = gameModeActuel;
  document.getElementById("customGameWrapper").innerHTML = `<div id="gameZone" class="custom-game-container"></div>`;
  jeuActifCleanup = GAMES[id](document.getElementById("gameZone"), { mode: gameModeActuel, difficulty: difficultyActuelle });
  afficherLeaderboard(id); chargerCommentairesJeu(id);
  utilisateurConnecte.gamesPlayed = (utilisateurConnecte.gamesPlayed || 0) + 1; sauvegarderCompteActuel(); debloquerSucces("first_game");
  document.querySelectorAll("main > section:not(#arenaSection)").forEach(function(section) { section.classList.add("hidden"); });
  document.getElementById("arenaSection").classList.remove("hidden");
  playTimeInterval = setInterval(function() { utilisateurConnecte.playTimeSeconds = (utilisateurConnecte.playTimeSeconds || 0) + 1; if (utilisateurConnecte.playTimeSeconds % 15 === 0) sauvegarderCompteActuel(); }, 1000);
}
function nettoyerJeuActif() { if (jeuActifCleanup) { try { jeuActifCleanup(); } catch (error) {} jeuActifCleanup = null; } if (playTimeInterval) { clearInterval(playTimeInterval); playTimeInterval = null; } }
function quitterJeu() { nettoyerJeuActif(); jeuActuelId = null; document.getElementById("arenaSection").classList.add("hidden"); document.querySelectorAll("main > section").forEach(function(section) { section.classList.remove("hidden"); }); document.getElementById("customGameWrapper").innerHTML = ""; }
function changerDifficulte() { difficultyActuelle = document.getElementById("difficultySelect").value; if (jeuActuelId) lancerJeuParId(jeuActuelId); }
function changerMode() { gameModeActuel = document.getElementById("modeSelect").value; if (jeuActuelId) lancerJeuParId(jeuActuelId); }
function togglePleinEcran() { const container = document.getElementById("canvasContainer"); if (!document.fullscreenElement) container.requestFullscreen(); else document.exitFullscreen(); }

window.addEventListener("DOMContentLoaded", function() {
  bootstrapData();
  chargerCatalogueComplet();
  genererFaviconMTX();
  binderNavigation();
  binderModals();
  verifierSession();
  afficherCatalogue();
  afficherNouveauxJeux();
  initialiserCarousel();
  chargerForum();
});
