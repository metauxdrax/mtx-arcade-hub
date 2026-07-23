// ============================================================
// MTX ARCADE HUB - SCRIPT PRINCIPAL (version nettoyée & dynamique)
// ============================================================

const LISTE_ACHIEVEMENTS = [
    { id: "first_login",  icone: "🔑", titre: "Premier Pas",         desc: "Créer un compte et se connecter." },
    { id: "first_game",   icone: "🕹️", titre: "Joueur Passionné",    desc: "Lancer n'importe quel jeu." },
    { id: "veteran_10",   icone: "⚔️", titre: "Habitué des Salles",  desc: "Jouer à 10 parties." },
    { id: "time_master",  icone: "⏳", titre: "Chrono Master",       desc: "Accumuler 15 minutes de jeu." },
    { id: "dev_genius",   icone: "🛠️", titre: "Développeur",         desc: "Injecter un jeu sur le Hub." }
];

const JEUX_INTEGRES = [
    { id: "base-defense", titre: "Base Defense Strategy", badge: "TOWER DEFENSE", desc: "Défends ta base contre des vagues d'ennemis avec des tourelles automatiques.", dateAjout: Date.now() - 1000 * 60 * 60 * 24 * 2 },
    { id: "tictactoe",    titre: "Morpion Néon",          badge: "RÉFLEXION",     desc: "Aligne 3 symboles avant l'IA.",                          dateAjout: Date.now() },
    { id: "echecs",       titre: "Échecs Express",        badge: "STRATÉGIE",     desc: "Plateau tactique simplifié contre l'IA.",                dateAjout: Date.now() },
    { id: "dames",        titre: "Jeu de Dames",          badge: "CLASSIQUE",     desc: "Mange tous les pions adverses !",                        dateAjout: Date.now() - 1000 * 60 * 60 * 24 * 10 },
    { id: "billard",      titre: "8-Ball Pool Mini",      badge: "SPORT",         desc: "Vise et poche les billes dans les trous.",               dateAjout: Date.now() },
    { id: "puissance4",   titre: "Puissance 4 Néon",      badge: "RÉFLEXION",     desc: "Aligne 4 jetons néon avant ton adversaire.",             dateAjout: Date.now() },
    { id: "pong",         titre: "Pong Arcade 1972",      badge: "RETRO",         desc: "Le tout premier jeu vidéo arcade, réinventé.",           dateAjout: Date.now() - 1000 * 60 * 60 * 24 * 20 },
    { id: "snake",        titre: "Cyber Snake",           badge: "ARCADE",        desc: "Mange les puces néon et grandis sans te mordre.",        dateAjout: Date.now() },
    { id: "tetris",       titre: "Tetris Blocks",         badge: "PUZZLE",        desc: "Empile les formes et complète les lignes.",              dateAjout: Date.now() },
    { id: "brickbreaker", titre: "Casse-Briques",         badge: "ARCADE",        desc: "Détruis tous les blocs néon avec ta balle.",             dateAjout: Date.now() },
    { id: "memory",       titre: "Memory Cards",          badge: "MÉMOIRE",       desc: "Retrouve les paires de cartes néon.",                    dateAjout: Date.now() },
    { id: "flappy",       titre: "Flappy Cyber",          badge: "SKILL",         desc: "Esquive les obstacles électriques !",                    dateAjout: Date.now() },
    { id: "dino",         titre: "Dino Runner",           badge: "ENDLESS",       desc: "Saute par-dessus les cactus du désert.",                 dateAjout: Date.now() },
    { id: "demineur",     titre: "Démineur Néon",         badge: "TACTIQUE",      desc: "Évite toutes les mines piégées !",                       dateAjout: Date.now() }
];

let catalogueJeux = [];
let utilisateurConnecte = null;
let jeuActuelId = null;
let authMode = "login";

let carouselIndex = 0;
const cardWidth = 325;

let jeuActifCleanup = null;
let playTimeInterval = null;

window.addEventListener("DOMContentLoaded", () => {
    genererFaviconMTX();
    chargerCatalogueComplet();
    verifierSession();
    afficherCatalogue();
    initialiserCarousel();
    afficherNouveauxJeux();
    chargerForum();
});

// ============================================================
// UTILITAIRES
// ============================================================
function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
}
function getComptes() { return JSON.parse(localStorage.getItem("mtx_accounts") || "{}"); }
function setComptes(c) { localStorage.setItem("mtx_accounts", JSON.stringify(c)); }
function roleClass(role) { return (role || "joueur").toLowerCase(); }
function roleLabel(role) { return role === "FONDATEUR" ? "👑 FONDATEUR" : role; }

function afficherToast(icone, titre) {
    let toast = document.createElement("div");
    toast.style.cssText = "position:fixed;bottom:24px;right:24px;background:#0a0f18;border:1px solid var(--accent-gold);box-shadow:0 0 20px rgba(255,190,11,0.4);padding:14px 20px;border-radius:10px;z-index:500;display:flex;gap:12px;align-items:center;font-family:'Inter',sans-serif;color:#fff;animation:modalFadeIn 0.25s ease-out;";
    toast.innerHTML = `<span style="font-size:1.6rem;">${icone}</span><div><strong style="font-family:'Orbitron';font-size:0.8rem;color:var(--accent-gold);">SUCCÈS DÉBLOQUÉ</strong><br><span style="font-size:0.85rem;">${escapeHtml(titre)}</span></div>`;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3500);
}

function genererFaviconMTX() {
    const favCanvas = document.createElement("canvas");
    favCanvas.width = 64; favCanvas.height = 64;
    const fctx = favCanvas.getContext("2d");
    fctx.fillStyle = "#05070c"; fctx.fillRect(0, 0, 64, 64);
    fctx.fillStyle = "#00f2ff"; fctx.beginPath(); fctx.arc(32, 32, 28, 0, Math.PI * 2); fctx.fill();
    fctx.fillStyle = "#05070c"; fctx.font = "900 36px sans-serif"; fctx.textAlign = "center"; fctx.textBaseline = "middle";
    fctx.fillText("M", 32, 34);
    const link = document.getElementById("dynamicFavicon");
    if (link) link.href = favCanvas.toDataURL("image/png");
}

// ============================================================
// CATALOGUE
// ============================================================
function chargerCatalogueComplet() {
    catalogueJeux = [...JEUX_INTEGRES];
    let savedCustom = JSON.parse(localStorage.getItem("mtx_dev_games") || "[]");
    savedCustom.forEach(cg => {
        if (!cg.dateAjout) cg.dateAjout = Date.now();
        catalogueJeux.push(cg);
    });
}

function afficherCatalogue(liste = catalogueJeux) {
    const container = document.getElementById("gamesContainer");
    const countSpan = document.getElementById("gamesCount");
    if (!container) return;
    container.innerHTML = "";
    if (countSpan) countSpan.innerText = liste.length;
    liste.forEach(jeu => {
        container.innerHTML += `
            <div class="game-card">
                <div class="game-thumb"><span class="badge">${escapeHtml(jeu.badge || 'ARCADE')}</span>🎮</div>
                <div class="game-info">
                    <h3>${escapeHtml(jeu.titre)}</h3>
                    <p>${escapeHtml(jeu.desc)}</p>
                    <button class="btn-play-card" onclick="lancerJeuParId('${jeu.id}')">JOUER</button>
                </div>
            </div>`;
    });
}

function filtrerJeux() {
    const query = document.getElementById("searchGameInput").value.toLowerCase();
    const filtres = catalogueJeux.filter(j => j.titre.toLowerCase().includes(query) || (j.badge && j.badge.toLowerCase().includes(query)));
    afficherCatalogue(filtres);
}

function afficherNouveauxJeux() {
    const container = document.getElementById("newGamesContainer");
    if (!container) return;
    container.innerHTML = "";
    const septJours = 7 * 24 * 60 * 60 * 1000;
    const maintenant = Date.now();
    let nouveaux = catalogueJeux.filter(j => (maintenant - (j.dateAjout || 0)) <= septJours);
    if (nouveaux.length === 0) {
        container.innerHTML = `<p style="color:var(--text-secondary);">Aucun nouveau jeu ajouté ces 7 derniers jours.</p>`;
        return;
    }
    nouveaux.forEach(jeu => {
        container.innerHTML += `
            <div class="game-card">
                <div class="game-thumb"><span class="badge" style="background:#ff3366;">🔥 NOUVEAU</span>🎮</div>
                <div class="game-info">
                    <h3>${escapeHtml(jeu.titre)}</h3>
                    <p>${escapeHtml(jeu.desc)}</p>
                    <button class="btn-play-card" onclick="lancerJeuParId('${jeu.id}')">JOUER</button>
                </div>
            </div>`;
    });
}

// ============================================================
// CAROUSEL INFINI FLUIDE
// ============================================================
function initialiserCarousel() {
    const wrapper = document.getElementById("carouselWrapper");
    if (!wrapper) return;
    let elements = catalogueJeux.slice(0, 8);
    let triple = [...elements, ...elements, ...elements];
    wrapper.innerHTML = triple.map(jeu => `
        <div class="carousel-card">
            <span class="badge">${escapeHtml(jeu.badge || 'ARCADE')}</span>
            <h3 style="margin: 10px 0; font-family:'Orbitron'; font-size:1.1rem;">${escapeHtml(jeu.titre)}</h3>
            <p style="color:var(--text-secondary); font-size:0.8rem; margin-bottom:15px; height:40px; overflow:hidden;">${escapeHtml(jeu.desc)}</p>
            <button class="btn-primary-sm" onclick="lancerJeuParId('${jeu.id}')">JOUER</button>
        </div>`).join("");
    carouselIndex = elements.length;
    appliquerPosition(wrapper, false);
}

function slideCarousel(direction) {
    const wrapper = document.getElementById("carouselWrapper");
    if (!wrapper) return;
    let taille = catalogueJeux.slice(0, 8).length;
    if (taille === 0) return;
    carouselIndex += direction;
    appliquerPosition(wrapper, true);
    setTimeout(() => {
        if (carouselIndex >= taille * 2) { wrapper.style.transition = "none"; carouselIndex -= taille; appliquerPosition(wrapper, false); }
        else if (carouselIndex < taille) { wrapper.style.transition = "none"; carouselIndex += taille; appliquerPosition(wrapper, false); }
    }, 400);
}

function appliquerPosition(wrapper, avecTransition) {
    wrapper.style.transition = avecTransition ? "transform 0.4s ease-in-out" : "none";
    wrapper.style.transform = `translateX(-${carouselIndex * cardWidth}px)`;
}

// ============================================================
// SESSION & INTERFACE UTILISATEUR
// ============================================================
function verifierSession() {
    const sessionData = localStorage.getItem("mtx_session_active");
    if (sessionData) {
        let userLocal = JSON.parse(sessionData);
        let comptes = getComptes();
        if (comptes[userLocal.username] && !comptes[userLocal.username].banni) {
            utilisateurConnecte = { username: userLocal.username, ...comptes[userLocal.username] };
        } else {
            localStorage.removeItem("mtx_session_active");
        }
    }
    mettreAJourInterfaceUser();
}

function sauvegarderCompteActuel() {
    if (!utilisateurConnecte) return;
    let comptes = getComptes();
    const { username, ...data } = utilisateurConnecte;
    comptes[username] = data;
    setComptes(comptes);
}

function mettreAJourInterfaceUser() {
    const btnAuth = document.getElementById("btnOpenAuth");
    const userProfile = document.getElementById("userProfile");
    const userNameDisplay = document.getElementById("userNameDisplay");
    const roleBadge = document.getElementById("userBadgeRole");
    const btnAdmin = document.getElementById("btnOpenAdmin");
    const btnDev = document.getElementById("btnOpenDevPanel");
    const btnLogoutHeader = document.getElementById("btnLogoutHeader");
    const loggedOutNotice = document.getElementById("loggedOutMessage");
    const gamesGrid = document.getElementById("gamesContainer");

    if (gamesGrid) gamesGrid.classList.remove("hidden");

    if (utilisateurConnecte) {
        if (btnAuth) btnAuth.classList.add("hidden");
        if (userProfile) userProfile.classList.remove("hidden");
        if (btnLogoutHeader) btnLogoutHeader.classList.remove("hidden");
        if (loggedOutNotice) loggedOutNotice.classList.add("hidden");

        if (userNameDisplay) userNameDisplay.innerText = utilisateurConnecte.username;
        if (roleBadge) {
            roleBadge.innerText = roleLabel(utilisateurConnecte.role);
            roleBadge.className = `badge-role ${roleClass(utilisateurConnecte.role)}`;
        }
        const peutAdmin = utilisateurConnecte.role === "FONDATEUR" || utilisateurConnecte.role === "ADMIN";
        const peutDev = utilisateurConnecte.role === "FONDATEUR" || utilisateurConnecte.role === "DEVELOPPEUR";
        if (btnAdmin) btnAdmin.classList.toggle("hidden", !peutAdmin);
        if (btnDev) btnDev.classList.toggle("hidden", !peutDev);
    } else {
        if (btnAuth) btnAuth.classList.remove("hidden");
        if (userProfile) userProfile.classList.add("hidden");
        if (btnLogoutHeader) btnLogoutHeader.classList.add("hidden");
        if (btnAdmin) btnAdmin.classList.add("hidden");
        if (btnDev) btnDev.classList.add("hidden");
        if (loggedOutNotice) loggedOutNotice.classList.remove("hidden");
    }
}

function deconnexion() {
    if (utilisateurConnecte) sauvegarderCompteActuel();
    utilisateurConnecte = null;
    localStorage.removeItem("mtx_session_active");
    mettreAJourInterfaceUser();
    quitterJeu();
}

// ============================================================
// AUTHENTIFICATION (connexion / inscription)
// ============================================================
function ouvrirModalAuth() {
    authMode = "login";
    appliquerModeAuthUI();
    const modal = document.getElementById("authModal");
    if (modal) modal.classList.remove("hidden");
}
function fermerModalAuth() {
    const modal = document.getElementById("authModal");
    if (modal) modal.classList.add("hidden");
    const err = document.getElementById("authError");
    if (err) err.classList.add("hidden");
    document.getElementById("authForm").reset();
}

function basculerModeAuth() {
    authMode = authMode === "login" ? "register" : "login";
    appliquerModeAuthUI();
}

function appliquerModeAuthUI() {
    const title = document.getElementById("authTitle");
    const subtitle = document.getElementById("authSubtitle");
    const emailGroup = document.getElementById("emailFormGroup");
    const submitBtn = document.getElementById("btnAuthSubmit");
    const switchText = document.getElementById("authSwitchText");
    const switchBtn = document.getElementById("btnSwitchAuth");
    const err = document.getElementById("authError");
    if (err) err.classList.add("hidden");

    if (authMode === "register") {
        title.innerText = "CRÉER UN COMPTE";
        subtitle.innerText = "Le tout premier compte créé sur le Hub devient Fondateur !";
        emailGroup.classList.remove("hidden");
        submitBtn.innerText = "S'INSCRIRE";
        switchText.innerText = "Déjà un compte ?";
        switchBtn.innerText = "Se connecter";
    } else {
        title.innerText = "CONNEXION JOUEUR";
        subtitle.innerText = "Accède au catalogue et à tes succès.";
        emailGroup.classList.add("hidden");
        submitBtn.innerText = "SE CONNECTER";
        switchText.innerText = "Pas encore de compte ?";
        switchBtn.innerText = "S'inscrire";
    }
}

function afficherErreurAuth(msg) {
    const err = document.getElementById("authError");
    if (err) { err.innerText = msg; err.classList.remove("hidden"); }
}

function gererSoumissionAuth(e) {
    e.preventDefault();
    if (authMode === "register") inscription(); else connexion();
}

function inscription() {
    const u = document.getElementById("authUsername").value.trim().toLowerCase();
    const email = document.getElementById("authEmail").value.trim();
    const p = document.getElementById("authPassword").value.trim();
    if (!u || !p) { afficherErreurAuth("Veuillez remplir le pseudo et le mot de passe."); return; }
    let comptes = getComptes();
    if (comptes[u]) { afficherErreurAuth("Ce pseudo existe déjà. Connecte-toi plutôt !"); return; }

    const estPremierCompte = Object.keys(comptes).length === 0;
    const role = estPremierCompte ? "FONDATEUR" : "JOUEUR";
    comptes[u] = { password: p, email, role, banni: false, gamesPlayed: 0, playTimeSeconds: 0, succes: ["first_login"] };
    setComptes(comptes);
    utilisateurConnecte = { username: u, ...comptes[u] };
    localStorage.setItem("mtx_session_active", JSON.stringify({ username: u }));
    mettreAJourInterfaceUser();
    fermerModalAuth();
    if (estPremierCompte) {
        setTimeout(() => alert("🎉 Bienvenue ! Tu es le tout premier compte créé sur MTX Arcade Hub : tu deviens FONDATEUR, avec tous les droits (Admin + Développeur)."), 200);
    }
}

function connexion() {
    const u = document.getElementById("authUsername").value.trim().toLowerCase();
    const p = document.getElementById("authPassword").value.trim();
    if (!u || !p) { afficherErreurAuth("Veuillez remplir tous les champs."); return; }
    let comptes = getComptes();
    if (!comptes[u]) { afficherErreurAuth("Aucun compte avec ce pseudo. Inscris-toi !"); return; }
    if (comptes[u].banni) { afficherErreurAuth("Ce compte a été banni par l'administration."); return; }
    if (comptes[u].password !== p) { afficherErreurAuth("Mot de passe incorrect."); return; }
    utilisateurConnecte = { username: u, ...comptes[u] };
    localStorage.setItem("mtx_session_active", JSON.stringify({ username: u }));
    mettreAJourInterfaceUser();
    fermerModalAuth();
}

// ============================================================
// SUCCÈS / PROFIL
// ============================================================
function debloquerSucces(id) {
    if (!utilisateurConnecte) return;
    if (!utilisateurConnecte.succes) utilisateurConnecte.succes = [];
    if (!utilisateurConnecte.succes.includes(id)) {
        utilisateurConnecte.succes.push(id);
        sauvegarderCompteActuel();
        const ach = LISTE_ACHIEVEMENTS.find(a => a.id === id);
        if (ach) afficherToast(ach.icone, ach.titre);
        if (document.getElementById("profileModal") && !document.getElementById("profileModal").classList.contains("hidden")) renderAchievements();
    }
}

function renderAchievements() {
    const container = document.getElementById("achievementsContainer");
    if (!container || !utilisateurConnecte) return;
    const succes = utilisateurConnecte.succes || [];
    container.innerHTML = LISTE_ACHIEVEMENTS.map(a => `
        <div class="ach-item ${succes.includes(a.id) ? 'unlocked' : ''}">
            <span class="ach-icon">${a.icone}</span>
            <div class="ach-details"><h5>${escapeHtml(a.titre)}</h5><p>${escapeHtml(a.desc)}</p></div>
        </div>`).join("");
    const statAch = document.getElementById("statAchCount");
    if (statAch) statAch.innerText = `${succes.length}/${LISTE_ACHIEVEMENTS.length}`;
}

function ouvrirModalProfil() {
    if (!utilisateurConnecte) return;
    document.getElementById("profileUsername").innerText = utilisateurConnecte.username;
    document.getElementById("profileEmail").innerText = utilisateurConnecte.email || "Aucun email renseigné";
    const badge = document.getElementById("profileBadgeRole");
    badge.innerText = roleLabel(utilisateurConnecte.role);
    badge.className = `badge-role ${roleClass(utilisateurConnecte.role)}`;
    document.getElementById("statGamesPlayed").innerText = utilisateurConnecte.gamesPlayed || 0;
    const mins = Math.floor((utilisateurConnecte.playTimeSeconds || 0) / 60);
    document.getElementById("statPlayTime").innerText = `${mins}m`;
    renderAchievements();
    document.getElementById("profileModal").classList.remove("hidden");
}
function fermerModalProfil() { document.getElementById("profileModal").classList.add("hidden"); }

// ============================================================
// PANEL ADMIN (recherche + gestion des rôles)
// ============================================================
function ouvrirPanelAdmin() {
    const search = document.getElementById("adminSearchInput");
    if (search) search.value = "";
    rafraichirListesAdmin();
    document.getElementById("adminModal").classList.remove("hidden");
}
function fermerPanelAdmin() { document.getElementById("adminModal").classList.add("hidden"); }

function rafraichirListesAdmin() {
    const search = document.getElementById("adminSearchInput");
    const query = search ? search.value.trim().toLowerCase() : "";
    const comptes = getComptes();
    const ul = document.getElementById("usersAdminUl");
    if (ul) {
        const noms = Object.keys(comptes).filter(u => u.includes(query)).sort();
        if (noms.length === 0) {
            ul.innerHTML = `<li>Aucun joueur trouvé.</li>`;
        } else {
            ul.innerHTML = noms.map(u => {
                const acc = comptes[u];
                const estFondateur = acc.role === "FONDATEUR";
                return `
                    <li>
                        <span><strong>${escapeHtml(u)}</strong> <span class="badge-role ${roleClass(acc.role)}" style="margin-left:6px;">${roleLabel(acc.role)}</span> ${acc.banni ? "🚫" : ""}</span>
                        <div class="user-row-actions">
                        ${estFondateur ? `<em style="color:var(--accent-gold); font-size:0.75rem;">Intouchable</em>` : `
                            <select onchange="changerRoleUser('${u}', this.value)">
                                <option value="JOUEUR" ${acc.role === 'JOUEUR' ? 'selected' : ''}>JOUEUR</option>
                                <option value="DEVELOPPEUR" ${acc.role === 'DEVELOPPEUR' ? 'selected' : ''}>DÉVELOPPEUR</option>
                                <option value="ADMIN" ${acc.role === 'ADMIN' ? 'selected' : ''}>ADMIN</option>
                            </select>
                            <button class="btn-danger-xs" onclick="toggleBanUser('${u}')">${acc.banni ? "Débannir" : "Bannir"}</button>
                        `}
                        </div>
                    </li>`;
            }).join("");
        }
    }
    const totalUsers = document.getElementById("statTotalUsers");
    const totalGames = document.getElementById("statTotalGames");
    const totalForum = document.getElementById("statTotalForum");
    const totalBans = document.getElementById("statTotalBans");
    if (totalUsers) totalUsers.innerText = Object.keys(comptes).length;
    if (totalGames) totalGames.innerText = catalogueJeux.length;
    if (totalForum) totalForum.innerText = JSON.parse(localStorage.getItem("mtx_forum_posts") || "[]").length;
    if (totalBans) totalBans.innerText = Object.values(comptes).filter(a => a.banni).length;
}

function changerRoleUser(username, nouveauRole) {
    let comptes = getComptes();
    if (comptes[username] && comptes[username].role !== "FONDATEUR") {
        comptes[username].role = nouveauRole;
        setComptes(comptes);
        if (utilisateurConnecte && utilisateurConnecte.username === username) {
            utilisateurConnecte.role = nouveauRole;
            mettreAJourInterfaceUser();
        }
        rafraichirListesAdmin();
    }
}

function toggleBanUser(username) {
    let comptes = getComptes();
    if (comptes[username] && comptes[username].role !== "FONDATEUR") {
        comptes[username].banni = !comptes[username].banni;
        setComptes(comptes);
        if (comptes[username].banni && utilisateurConnecte && utilisateurConnecte.username === username) {
            deconnexion();
        }
        rafraichirListesAdmin();
    }
}

// ============================================================
// PANEL DÉVELOPPEUR
// ============================================================
function ouvrirPanelDev() { document.getElementById("devModal").classList.remove("hidden"); }
function fermerPanelDev() { document.getElementById("devModal").classList.add("hidden"); }

function sauvegarderJeuDev(e) {
    e.preventDefault();
    const titre = document.getElementById("devGameTitle").value.trim();
    const badge = document.getElementById("devGameBadge").value.trim();
    const desc = document.getElementById("devGameDesc").value.trim();
    const html = document.getElementById("devGameHtml").value;
    const css = document.getElementById("devGameCss").value;
    const js = document.getElementById("devGameJs").value;
    if (!titre || !html || !js) return;

    const newGame = {
        id: "dev-" + Date.now(),
        titre, badge, desc,
        codeHtml: html, codeCss: css, codeJs: js,
        dateAjout: Date.now(),
        auteur: utilisateurConnecte ? utilisateurConnecte.username : "inconnu"
    };
    let saved = JSON.parse(localStorage.getItem("mtx_dev_games") || "[]");
    saved.push(newGame);
    localStorage.setItem("mtx_dev_games", JSON.stringify(saved));
    catalogueJeux.push(newGame);

    afficherCatalogue();
    afficherNouveauxJeux();
    initialiserCarousel();
    debloquerSucces("dev_genius");
    e.target.reset();
    fermerPanelDev();
}

// ============================================================
// SCORES / CLASSEMENTS
// ============================================================
function enregistrerScore(jeuId, score) {
    if (!utilisateurConnecte) return;
    const key = `mtx_scores_${jeuId}`;
    let list = JSON.parse(localStorage.getItem(key) || "[]");
    let existing = list.find(s => s.user === utilisateurConnecte.username);
    if (existing) { if (score > existing.score) existing.score = score; }
    else list.push({ user: utilisateurConnecte.username, score });
    list.sort((a, b) => b.score - a.score);
    localStorage.setItem(key, JSON.stringify(list));
    if (jeuActuelId === jeuId) afficherLeaderboard(jeuId);
}

function incrementerVictoire(jeuId) {
    if (!utilisateurConnecte) return 0;
    const key = `mtx_victoires_${jeuId}_${utilisateurConnecte.username}`;
    let v = parseInt(localStorage.getItem(key) || "0", 10) + 1;
    localStorage.setItem(key, v);
    enregistrerScore(jeuId, v);
    return v;
}

function afficherLeaderboard(jeuId) {
    const key = `mtx_scores_${jeuId}`;
    let list = JSON.parse(localStorage.getItem(key) || "[]");
    const ol = document.getElementById("leaderboardList");
    if (!ol) return;
    if (list.length === 0) {
        ol.innerHTML = `<li><span>Aucun score enregistré</span><strong>—</strong></li>`;
        return;
    }
    ol.innerHTML = list.slice(0, 5).map((s, i) => `<li><span>${i + 1}. ${escapeHtml(s.user)}</span><strong>${s.score} pts</strong></li>`).join("");
}

// ============================================================
// COMMENTAIRES PAR JEU
// ============================================================
function posterCommentaireJeu() {
    const input = document.getElementById("inputGameComment");
    const text = input.value.trim();
    if (!text || !utilisateurConnecte || !jeuActuelId) return;
    let key = `mtx_comments_${jeuActuelId}`;
    let list = JSON.parse(localStorage.getItem(key) || "[]");
    list.unshift({ user: utilisateurConnecte.username, msg: text, date: new Date().toLocaleTimeString() });
    localStorage.setItem(key, JSON.stringify(list));
    input.value = "";
    chargerCommentairesJeu(jeuActuelId);
}

function chargerCommentairesJeu(id) {
    const listEl = document.getElementById("gameCommentsList");
    if (!listEl) return;
    let key = `mtx_comments_${id}`;
    let list = JSON.parse(localStorage.getItem(key) || "[]");
    if (list.length === 0) { listEl.innerHTML = `<li style="color:#aaa;">Aucun commentaire. Sois le premier !</li>`; return; }
    listEl.innerHTML = list.map(c => `<li><strong>${escapeHtml(c.user)}</strong> (${c.date}) : ${escapeHtml(c.msg)}</li>`).join("");
}

// ============================================================
// FORUM
// ============================================================
function publierMessageForum() {
    const input = document.getElementById("forumMessageInput");
    const cat = document.getElementById("forumCategorySelect").value;
    const msg = input.value.trim();
    if (!msg || !utilisateurConnecte) { alert("Connecte-toi et saisis un message."); return; }
    let forum = JSON.parse(localStorage.getItem("mtx_forum_posts") || "[]");
    forum.unshift({ user: utilisateurConnecte.username, cat, text: msg, date: new Date().toLocaleDateString() + " " + new Date().toLocaleTimeString() });
    localStorage.setItem("mtx_forum_posts", JSON.stringify(forum));
    input.value = "";
    chargerForum();
}

function chargerForum() {
    const container = document.getElementById("forumPostsContainer");
    if (!container) return;
    let forum = JSON.parse(localStorage.getItem("mtx_forum_posts") || "[]");
    if (forum.length === 0) { container.innerHTML = `<p style="color:#aaa;">Aucun message sur le forum pour l'instant.</p>`; return; }
    container.innerHTML = forum.map(p => `
        <div class="forum-post ${p.cat}">
            <div style="display:flex; justify-content:space-between; margin-bottom:5px;">
                <strong>[${p.cat}] par ${escapeHtml(p.user)}</strong>
                <small style="color:#aaa;">${p.date}</small>
            </div>
            <p>${escapeHtml(p.text)}</p>
        </div>`).join("");
}

// ============================================================
// LANCEMENT / SORTIE DE JEU
// ============================================================
function nettoyerJeuActif() {
    if (jeuActifCleanup) { try { jeuActifCleanup(); } catch (e) { console.error(e); } jeuActifCleanup = null; }
    if (playTimeInterval) { clearInterval(playTimeInterval); playTimeInterval = null; }
}

function lancerJeuParId(id) {
    if (!utilisateurConnecte) { ouvrirModalAuth(); return; }
    nettoyerJeuActif();
    jeuActuelId = id;
    const jeu = catalogueJeux.find(j => j.id === id);

    document.getElementById("currentPlayingTitle").innerText = jeu ? jeu.titre.toUpperCase() : id.toUpperCase();
    document.getElementById("currentGameDescription").innerText = jeu ? jeu.desc : "Aucune description.";

    const wrapper = document.getElementById("customGameWrapper");
    wrapper.innerHTML = `<div id="gameZone" class="custom-game-container"></div>`;
    const zone = document.getElementById("gameZone");

    if (GAMES[id]) {
        try { jeuActifCleanup = GAMES[id](zone) || null; }
        catch (err) { console.error(err); zone.innerHTML = `<p>Erreur au chargement du jeu.</p>`; }
    } else if (jeu && jeu.codeHtml) {
        zone.innerHTML = `<style>${jeu.codeCss || ''}</style>${jeu.codeHtml}`;
        try { const fn = new Function(jeu.codeJs); fn(); } catch (err) { console.error("Erreur JS injecté :", err); }
    } else {
        zone.innerHTML = `<div style="text-align:center; padding:40px;"><h2>${escapeHtml(id)}</h2><p>Jeu introuvable.</p></div>`;
    }

    chargerCommentairesJeu(id);
    afficherLeaderboard(id);

    utilisateurConnecte.gamesPlayed = (utilisateurConnecte.gamesPlayed || 0) + 1;
    sauvegarderCompteActuel();
    debloquerSucces("first_game");
    if (utilisateurConnecte.gamesPlayed >= 10) debloquerSucces("veteran_10");

    playTimeInterval = setInterval(() => {
        utilisateurConnecte.playTimeSeconds = (utilisateurConnecte.playTimeSeconds || 0) + 1;
        if (utilisateurConnecte.playTimeSeconds >= 900) debloquerSucces("time_master");
        if (utilisateurConnecte.playTimeSeconds % 15 === 0) sauvegarderCompteActuel();
    }, 1000);

    ["accueil", "recommandes", "nouveaux", "jeux", "forum", "propos"].forEach(secId => {
        const el = document.getElementById(secId);
        if (el) el.classList.add("hidden");
    });
    document.getElementById("arenaSection").classList.remove("hidden");
}

function quitterJeu() {
    nettoyerJeuActif();
    if (utilisateurConnecte) sauvegarderCompteActuel();
    document.getElementById("arenaSection").classList.add("hidden");
    ["accueil", "recommandes", "nouveaux", "jeux", "forum", "propos"].forEach(secId => {
        const el = document.getElementById(secId);
        if (el) el.classList.remove("hidden");
    });
    const wrapper = document.getElementById("customGameWrapper");
    if (wrapper) wrapper.innerHTML = "";
    jeuActuelId = null;
}

function togglePleinEcran() {
    const c = document.getElementById("canvasContainer");
    if (!c) return;
    if (!document.fullscreenElement) c.requestFullscreen(); else document.exitFullscreen();
}

// ============================================================
// BIBLIOTHÈQUE DE JEUX JOUABLES
// Chaque fonction reçoit la zone DOM et retourne une fonction "cleanup"
// ============================================================
const GAMES = {};

// ---------- MORPION ----------
GAMES.tictactoe = (zone) => {
    zone.innerHTML = `
        <h2 style="font-family:'Orbitron'; color:#00f2ff; margin-bottom:10px;">MORPION NÉON</h2>
        <div id="tttBoard" class="mg-grid" style="grid-template-columns:repeat(3,80px);"></div>
        <p id="tttStatus" style="color:#ffbe0b; margin-top:14px;">À toi de jouer (X)</p>
        <button class="mini-btn" id="tttReset">Recommencer</button>`;
    let board = Array(9).fill(null);
    let fini = false;
    const boardEl = document.getElementById("tttBoard");
    const statusEl = document.getElementById("tttStatus");

    function render() {
        boardEl.innerHTML = board.map((v, i) => `<button class="mg-cell" data-i="${i}" style="width:80px;height:80px;font-size:2rem;background:#0a0f18;color:${v === 'X' ? '#00f2ff' : '#ff3366'};border:1px solid #00f2ff;">${v || ''}</button>`).join("");
        boardEl.querySelectorAll(".mg-cell").forEach(btn => btn.addEventListener("click", onCellClick));
    }
    function checkWin(b) {
        const lignes = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
        for (const [a,c,d] of lignes) if (b[a] && b[a]===b[c] && b[a]===b[d]) return b[a];
        return b.includes(null) ? null : "DRAW";
    }
    function onCellClick(e) {
        if (fini) return;
        const i = +e.target.dataset.i;
        if (board[i]) return;
        board[i] = "X";
        let res = checkWin(board);
        if (res) return finDePartie(res);
        render();
        setTimeout(iaJoue, 350);
    }
    function iaJoue() {
        if (fini) return;
        const vides = board.map((v,i)=>v?null:i).filter(v=>v!==null);
        if (vides.length===0) return;
        const i = vides[Math.floor(Math.random()*vides.length)];
        board[i] = "O";
        let res = checkWin(board);
        render();
        if (res) finDePartie(res);
    }
    function finDePartie(res) {
        fini = true; render();
        if (res === "X") { statusEl.innerText = "🎉 Tu as gagné !"; statusEl.style.color = "#00ff87"; incrementerVictoire("tictactoe"); }
        else if (res === "O") { statusEl.innerText = "💀 L'IA a gagné..."; statusEl.style.color = "#ff3366"; }
        else { statusEl.innerText = "🤝 Match nul."; statusEl.style.color = "#ffbe0b"; }
    }
    document.getElementById("tttReset").addEventListener("click", () => { board = Array(9).fill(null); fini = false; statusEl.innerText = "À toi de jouer (X)"; statusEl.style.color = "#ffbe0b"; render(); });
    render();
    return () => {};
};

// ---------- PUISSANCE 4 ----------
GAMES.puissance4 = (zone) => {
    const COLS = 7, ROWS = 6;
    zone.innerHTML = `
        <h2 style="font-family:'Orbitron'; color:#00f2ff;">PUISSANCE 4 NÉON</h2>
        <div id="p4Board" style="display:grid; grid-template-columns:repeat(${COLS},48px); grid-template-rows:repeat(${ROWS},48px); gap:5px; background:#0a0f18; padding:10px; border-radius:10px; margin-top:10px;"></div>
        <p id="p4Status" style="color:#ffbe0b; margin-top:12px;">Ton tour (Rouge)</p>
        <button class="mini-btn" id="p4Reset">Recommencer</button>`;
    let grille = Array.from({length: ROWS}, () => Array(COLS).fill(null));
    let fini = false;
    const boardEl = document.getElementById("p4Board");
    const statusEl = document.getElementById("p4Status");

    function render() {
        boardEl.innerHTML = "";
        for (let r=0;r<ROWS;r++) for (let c=0;c<COLS;c++) {
            const v = grille[r][c];
            const div = document.createElement("div");
            div.style.cssText = `width:48px;height:48px;border-radius:50%;cursor:pointer;background:${v==='R'?'#ff3366':v==='J'?'#ffbe0b':'#1a2332'};box-shadow: inset 0 0 6px rgba(0,0,0,0.6);`;
            div.dataset.col = c;
            div.addEventListener("click", () => jouerColonne(c));
            boardEl.appendChild(div);
        }
    }
    function colonneLibre(c) { for (let r=ROWS-1;r>=0;r--) if (!grille[r][c]) return r; return -1; }
    function checkWin(joueur) {
        for (let r=0;r<ROWS;r++) for (let c=0;c<COLS;c++) {
            if (grille[r][c]!==joueur) continue;
            const dirs = [[0,1],[1,0],[1,1],[1,-1]];
            for (const [dr,dc] of dirs) {
                let count=1;
                for (let k=1;k<4;k++) { let nr=r+dr*k, nc=c+dc*k; if (nr>=0&&nr<ROWS&&nc>=0&&nc<COLS&&grille[nr][nc]===joueur) count++; else break; }
                if (count>=4) return true;
            }
        }
        return false;
    }
    function jouerColonne(c) {
        if (fini) return;
        const r = colonneLibre(c);
        if (r===-1) return;
        grille[r][c] = "R";
        render();
        if (checkWin("R")) return finDePartie("Tu as gagné ! 🎉", "#00ff87", true);
        if (grille.flat().every(v=>v)) return finDePartie("Match nul.", "#ffbe0b", false);
        setTimeout(iaJoue, 400);
    }
    function iaJoue() {
        if (fini) return;
        const colsLibres = [...Array(COLS).keys()].filter(c => colonneLibre(c)!==-1);
        if (colsLibres.length===0) return;
        const c = colsLibres[Math.floor(Math.random()*colsLibres.length)];
        const r = colonneLibre(c);
        grille[r][c] = "J";
        render();
        if (checkWin("J")) finDePartie("L'IA a gagné...", "#ff3366", false);
        else if (grille.flat().every(v=>v)) finDePartie("Match nul.", "#ffbe0b", false);
    }
    function finDePartie(msg, color, victoire) {
        fini = true;
        statusEl.innerText = msg; statusEl.style.color = color;
        if (victoire) incrementerVictoire("puissance4");
    }
    document.getElementById("p4Reset").addEventListener("click", () => { grille = Array.from({length: ROWS}, () => Array(COLS).fill(null)); fini=false; statusEl.innerText="Ton tour (Rouge)"; statusEl.style.color="#ffbe0b"; render(); });
    render();
    return () => {};
};

// ---------- PONG ----------
GAMES.pong = (zone) => {
    zone.innerHTML = `<canvas id="pongCv" width="600" height="360" style="background:#05070c;border:2px solid #00f2ff;"></canvas><p style="color:var(--text-secondary);margin-top:8px;">Souris ou flèches ↑/↓ • Premier à 5 points</p>`;
    const cv = document.getElementById("pongCv"), ctx = cv.getContext("2d");
    let playerY = 150, aiY = 150, ballX = 300, ballY = 180, vx = 4, vy = 3, scoreP = 0, scoreA = 0, actif = true;
    const keys = {};
    function onMove(e) { const rect = cv.getBoundingClientRect(); playerY = e.clientY - rect.top - 40; }
    function onKey(e) { keys[e.key] = e.type === "keydown"; }
    cv.addEventListener("mousemove", onMove);
    window.addEventListener("keydown", onKey);
    window.addEventListener("keyup", onKey);

    function reset() { ballX=300; ballY=180; vx = (Math.random()>0.5?4:-4); vy = (Math.random()*4-2); }
    let raf;
    function step() {
        if (!actif) return;
        if (keys["ArrowUp"]) playerY -= 6;
        if (keys["ArrowDown"]) playerY += 6;
        playerY = Math.max(0, Math.min(280, playerY));
        ballX += vx; ballY += vy;
        if (ballY<=0 || ballY>=360) vy*=-1;
        if (ballX<=25 && ballY>playerY && ballY<playerY+80) vx*=-1.05;
        if (ballX>=575 && ballY>aiY && ballY<aiY+80) vx*=-1.05;
        aiY += (ballY-40-aiY)*0.06;
        aiY = Math.max(0, Math.min(280, aiY));
        if (ballX<0) { scoreA++; reset(); }
        if (ballX>600) { scoreP++; reset(); }
        if (scoreP>=5 || scoreA>=5) {
            actif=false;
            ctx.fillStyle="#fff"; ctx.font="24px Orbitron"; ctx.textAlign="center";
            ctx.fillText(scoreP>=5?"VICTOIRE !":"DÉFAITE", 300, 180);
            if (scoreP>=5) incrementerVictoire("pong");
            return;
        }
        ctx.clearRect(0,0,600,360);
        ctx.fillStyle="#00f2ff"; ctx.fillRect(10, playerY, 12, 80);
        ctx.fillStyle="#ff3366"; ctx.fillRect(578, aiY, 12, 80);
        ctx.fillStyle="#fff"; ctx.beginPath(); ctx.arc(ballX, ballY, 7, 0, 7); ctx.fill();
        ctx.font="20px Orbitron"; ctx.fillText(`${scoreP} : ${scoreA}`, 300, 30);
        raf = requestAnimationFrame(step);
    }
    reset(); raf = requestAnimationFrame(step);
    return () => { actif=false; cancelAnimationFrame(raf); cv.removeEventListener("mousemove", onMove); window.removeEventListener("keydown", onKey); window.removeEventListener("keyup", onKey); };
};

// ---------- SNAKE ----------
GAMES.snake = (zone) => {
    zone.innerHTML = `<canvas id="snakeCv" width="400" height="400" style="background:#05070c;border:2px solid #00ff87;"></canvas><p style="color:var(--text-secondary);margin-top:8px;">Flèches directionnelles</p>`;
    const cv = document.getElementById("snakeCv"), ctx = cv.getContext("2d");
    const taille = 20;
    let snake = [{x:8,y:8}], dir = {x:1,y:0}, nextDir = {x:1,y:0}, food = {x:12,y:8}, score = 0, actif = true;
    function placerFood() { food = { x: Math.floor(Math.random()*20), y: Math.floor(Math.random()*20) }; }
    function onKey(e) {
        const map = { ArrowUp:{x:0,y:-1}, ArrowDown:{x:0,y:1}, ArrowLeft:{x:-1,y:0}, ArrowRight:{x:1,y:0} };
        const nd = map[e.key];
        if (nd && !(nd.x===-dir.x && nd.y===-dir.y)) nextDir = nd;
    }
    window.addEventListener("keydown", onKey);
    let interval = setInterval(() => {
        if (!actif) return;
        dir = nextDir;
        const head = { x: snake[0].x+dir.x, y: snake[0].y+dir.y };
        if (head.x<0||head.x>=20||head.y<0||head.y>=20 || snake.some(s=>s.x===head.x&&s.y===head.y)) {
            actif=false; enregistrerScore("snake", score);
            ctx.fillStyle="#fff"; ctx.font="22px Orbitron"; ctx.textAlign="center"; ctx.fillText("GAME OVER", 200, 200);
            return;
        }
        snake.unshift(head);
        if (head.x===food.x && head.y===food.y) { score+=10; placerFood(); } else snake.pop();
        ctx.fillStyle="#05070c"; ctx.fillRect(0,0,400,400);
        ctx.fillStyle="#ff3366"; ctx.fillRect(food.x*taille, food.y*taille, taille-2, taille-2);
        ctx.fillStyle="#00ff87"; snake.forEach(s=>ctx.fillRect(s.x*taille, s.y*taille, taille-2, taille-2));
        ctx.fillStyle="#fff"; ctx.font="14px Orbitron"; ctx.textAlign="left"; ctx.fillText(`Score: ${score}`, 8, 16);
    }, 110);
    return () => { actif=false; clearInterval(interval); window.removeEventListener("keydown", onKey); };
};

// ---------- TETRIS (simplifié) ----------
GAMES.tetris = (zone) => {
    zone.innerHTML = `<canvas id="tetCv" width="240" height="400" style="background:#05070c;border:2px solid #9d4edd;"></canvas><p style="color:var(--text-secondary);margin-top:8px;">← → bas • ↑ rotation</p>`;
    const cv = document.getElementById("tetCv"), ctx = cv.getContext("2d");
    const COLS=8, ROWS=16, taille=30;
    const shapes = [
        [[1,1,1,1]], [[1,1],[1,1]], [[0,1,0],[1,1,1]], [[1,0],[1,0],[1,1]], [[0,1],[0,1],[1,1]]
    ];
    const colors = ["#00f2ff","#ffbe0b","#9d4edd","#00ff87","#ff3366"];
    let grille = Array.from({length:ROWS}, () => Array(COLS).fill(0));
    let score = 0, actif = true;
    let piece, px, py, colorIdx;
    function nouvellePiece() {
        colorIdx = Math.floor(Math.random()*shapes.length);
        piece = shapes[colorIdx].map(r=>[...r]);
        px = Math.floor(COLS/2) - Math.ceil(piece[0].length/2); py = 0;
        if (collision(piece, px, py)) { actif=false; enregistrerScore("tetris", score); }
    }
    function collision(p, x, y) {
        for (let r=0;r<p.length;r++) for (let c=0;c<p[r].length;c++) {
            if (!p[r][c]) continue;
            const nx=x+c, ny=y+r;
            if (nx<0||nx>=COLS||ny>=ROWS||(ny>=0&&grille[ny][nx])) return true;
        }
        return false;
    }
    function fusionner() {
        piece.forEach((row,r)=>row.forEach((v,c)=>{ if(v && py+r>=0) grille[py+r][px+c]=colorIdx+1; }));
        let lignesEffacees=0;
        grille = grille.filter(row=>{ if(row.every(v=>v)){lignesEffacees++;return false;} return true; });
        while (grille.length<ROWS) grille.unshift(Array(COLS).fill(0));
        score += lignesEffacees*100;
    }
    function rotate(p) { return p[0].map((_,i)=>p.map(row=>row[i]).reverse()); }
    function draw() {
        ctx.fillStyle="#05070c"; ctx.fillRect(0,0,240,400);
        for (let r=0;r<ROWS;r++) for (let c=0;c<COLS;c++) if (grille[r][c]) { ctx.fillStyle=colors[grille[r][c]-1]; ctx.fillRect(c*taille,r*taille,taille-1,taille-1); }
        ctx.fillStyle=colors[colorIdx];
        piece.forEach((row,r)=>row.forEach((v,c)=>{ if(v) ctx.fillRect((px+c)*taille,(py+r)*taille,taille-1,taille-1); }));
        ctx.fillStyle="#fff"; ctx.font="14px Orbitron"; ctx.fillText(`Score: ${score}`, 6, 16);
        if (!actif) { ctx.fillStyle="rgba(0,0,0,0.6)"; ctx.fillRect(0,150,240,60); ctx.fillStyle="#fff"; ctx.font="20px Orbitron"; ctx.textAlign="center"; ctx.fillText("GAME OVER",120,185); }
    }
    function onKey(e) {
        if (!actif) return;
        if (e.key==="ArrowLeft" && !collision(piece,px-1,py)) px--;
        else if (e.key==="ArrowRight" && !collision(piece,px+1,py)) px++;
        else if (e.key==="ArrowDown") { if (!collision(piece,px,py+1)) py++; }
        else if (e.key==="ArrowUp") { const r=rotate(piece); if (!collision(r,px,py)) piece=r; }
        draw();
    }
    window.addEventListener("keydown", onKey);
    nouvellePiece();
    let interval = setInterval(() => {
        if (!actif) return;
        if (!collision(piece,px,py+1)) py++;
        else { fusionner(); nouvellePiece(); }
        draw();
    }, 550);
    draw();
    return () => { clearInterval(interval); window.removeEventListener("keydown", onKey); };
};

// ---------- CASSE-BRIQUES ----------
GAMES.brickbreaker = (zone) => {
    zone.innerHTML = `<canvas id="brkCv" width="480" height="360" style="background:#05070c;border:2px solid #ff3366;"></canvas><p style="color:var(--text-secondary);margin-top:8px;">Bouge la souris pour diriger la raquette</p>`;
    const cv = document.getElementById("brkCv"), ctx = cv.getContext("2d");
    let paddleX = 200, ballX=240, ballY=300, vx=3, vy=-3, score=0, actif=true;
    const rows=5, cols=8, bw=54, bh=20, gap=4;
    let briques = [];
    for (let r=0;r<rows;r++) for (let c=0;c<cols;c++) briques.push({x:c*(bw+gap)+10, y:r*(bh+gap)+30, vivante:true});
    function onMove(e) { const rect=cv.getBoundingClientRect(); paddleX = Math.max(0, Math.min(400, e.clientX-rect.left-40)); }
    cv.addEventListener("mousemove", onMove);
    let raf;
    function step() {
        if (!actif) return;
        ballX+=vx; ballY+=vy;
        if (ballX<=6||ballX>=474) vx*=-1;
        if (ballY<=6) vy*=-1;
        if (ballY>=340 && ballX>paddleX && ballX<paddleX+80) { vy=-Math.abs(vy); vx += (ballX-(paddleX+40))*0.03; }
        if (ballY>360) { actif=false; enregistrerScore("brickbreaker", score); }
        briques.forEach(b=>{
            if (!b.vivante) return;
            if (ballX>b.x && ballX<b.x+bw && ballY>b.y && ballY<b.y+bh) { b.vivante=false; vy*=-1; score+=10; }
        });
        ctx.fillStyle="#05070c"; ctx.fillRect(0,0,480,360);
        ctx.fillStyle="#ffbe0b"; briques.forEach(b=>{ if(b.vivante) ctx.fillRect(b.x,b.y,bw,bh); });
        ctx.fillStyle="#00f2ff"; ctx.fillRect(paddleX,350,80,8);
        ctx.fillStyle="#fff"; ctx.beginPath(); ctx.arc(ballX,ballY,6,0,7); ctx.fill();
        ctx.font="14px Orbitron"; ctx.fillText(`Score: ${score}`, 8, 16);
        if (briques.every(b=>!b.vivante)) { actif=false; enregistrerScore("brickbreaker", score); ctx.font="20px Orbitron"; ctx.textAlign="center"; ctx.fillText("BRAVO, NIVEAU TERMINÉ !",240,180); }
        if (actif) raf = requestAnimationFrame(step);
        else { ctx.font="20px Orbitron"; ctx.textAlign="center"; ctx.fillText("GAME OVER",240,180); }
    }
    raf = requestAnimationFrame(step);
    return () => { actif=false; cancelAnimationFrame(raf); cv.removeEventListener("mousemove", onMove); };
};

// ---------- MEMORY ----------
GAMES.memory = (zone) => {
    const emojis = ["👾","🚀","🎮","🛸","💎","🔥","⚡","🌙"];
    let cartes = [...emojis, ...emojis].sort(() => Math.random()-0.5);
    zone.innerHTML = `<h2 style="font-family:'Orbitron'; color:#00f2ff;">MEMORY CARDS</h2>
        <div id="memGrid" class="mg-grid" style="grid-template-columns:repeat(4,70px);margin-top:10px;"></div>
        <p id="memStatus" style="color:#ffbe0b;margin-top:10px;">Coups : 0</p>`;
    const grid = document.getElementById("memGrid"), statusEl = document.getElementById("memStatus");
    let retournees = [], trouvees = [], coups = 0, verrou = false;
    function render() {
        grid.innerHTML = cartes.map((e,i) => `<div class="mg-cell" data-i="${i}" style="width:70px;height:70px;background:${trouvees.includes(i)?'#0a2b1f':retournees.includes(i)?'#152238':'#0a0f18'};border:1px solid #00f2ff;font-size:1.8rem;border-radius:8px;">${trouvees.includes(i)||retournees.includes(i)?e:''}</div>`).join("");
        grid.querySelectorAll(".mg-cell").forEach(c => c.addEventListener("click", () => clic(+c.dataset.i)));
    }
    function clic(i) {
        if (verrou || retournees.includes(i) || trouvees.includes(i)) return;
        retournees.push(i); render();
        if (retournees.length===2) {
            coups++; statusEl.innerText = `Coups : ${coups}`;
            verrou = true;
            const [a,b] = retournees;
            if (cartes[a]===cartes[b]) { trouvees.push(a,b); retournees=[]; verrou=false; render(); if (trouvees.length===cartes.length) fin(); }
            else setTimeout(() => { retournees=[]; verrou=false; render(); }, 700);
        }
    }
    function fin() {
        const score = Math.max(1000 - coups*20, 50);
        statusEl.innerText = `🎉 Terminé en ${coups} coups !`;
        enregistrerScore("memory", score);
    }
    render();
    return () => {};
};

// ---------- FLAPPY ----------
GAMES.flappy = (zone) => {
    zone.innerHTML = `<canvas id="flpCv" width="400" height="400" style="background:#05070c;border:2px solid #00f2ff;"></canvas><p style="color:var(--text-secondary);margin-top:8px;">Clique ou Espace pour voler</p>`;
    const cv = document.getElementById("flpCv"), ctx = cv.getContext("2d");
    let birdY=200, vy=0, tuyaux=[{x:400,gap:150}], score=0, actif=true, frame=0;
    function saut() { if (actif) vy = -6.5; }
    function onKey(e) { if (e.code==="Space") saut(); }
    cv.addEventListener("click", saut);
    window.addEventListener("keydown", onKey);
    let raf;
    function step() {
        if (!actif) return;
        frame++;
        vy += 0.35; birdY += vy;
        if (frame%90===0) tuyaux.push({x:400, gap: 80+Math.random()*180});
        tuyaux.forEach(t=>t.x-=2.5);
        tuyaux = tuyaux.filter(t=>t.x>-40);
        tuyaux.forEach(t=>{
            if (t.x>90 && t.x<110 && !t.compte) { t.compte=true; score++; }
            if (t.x<70 && t.x>30 && (birdY<t.gap-70 || birdY>t.gap+70)) actif=false;
        });
        if (birdY>390||birdY<0) actif=false;
        ctx.fillStyle="#05070c"; ctx.fillRect(0,0,400,400);
        ctx.fillStyle="#00ff87";
        tuyaux.forEach(t=>{ ctx.fillRect(t.x,0,30,t.gap-70); ctx.fillRect(t.x,t.gap+70,30,400-(t.gap+70)); });
        ctx.fillStyle="#00f2ff"; ctx.beginPath(); ctx.arc(70,birdY,12,0,7); ctx.fill();
        ctx.fillStyle="#fff"; ctx.font="16px Orbitron"; ctx.fillText(`Score: ${score}`, 8, 20);
        if (!actif) { enregistrerScore("flappy", score); ctx.font="20px Orbitron"; ctx.textAlign="center"; ctx.fillText("GAME OVER",200,200); return; }
        raf = requestAnimationFrame(step);
    }
    raf = requestAnimationFrame(step);
    return () => { actif=false; cancelAnimationFrame(raf); cv.removeEventListener("click", saut); window.removeEventListener("keydown", onKey); };
};

// ---------- DINO RUNNER ----------
GAMES.dino = (zone) => {
    zone.innerHTML = `<canvas id="dinoCv" width="500" height="200" style="background:#05070c;border:2px solid #ffbe0b;"></canvas><p style="color:var(--text-secondary);margin-top:8px;">Espace ou ↑ pour sauter</p>`;
    const cv = document.getElementById("dinoCv"), ctx = cv.getContext("2d");
    let dinoY=150, vy=0, obstacles=[{x:500}], score=0, actif=true, frame=0, vitesse=5;
    function saut() { if (dinoY>=150 && actif) vy=-10; }
    function onKey(e) { if (e.code==="Space"||e.key==="ArrowUp") saut(); }
    window.addEventListener("keydown", onKey);
    cv.addEventListener("click", saut);
    let raf;
    function step() {
        if (!actif) return;
        frame++;
        vy += 0.6; dinoY += vy; if (dinoY>150) { dinoY=150; vy=0; }
        if (frame%Math.max(40,90-Math.floor(vitesse*3))===0) obstacles.push({x:500});
        obstacles.forEach(o=>o.x-=vitesse);
        obstacles = obstacles.filter(o=>o.x>-20);
        obstacles.forEach(o=>{ if (o.x<60 && o.x>20 && dinoY>130) actif=false; if (o.x>29 && o.x<31 && !o.compte) { o.compte=true; score++; } });
        vitesse = 5+score*0.08;
        ctx.fillStyle="#05070c"; ctx.fillRect(0,0,500,200);
        ctx.fillStyle="#555"; ctx.fillRect(0,180,500,2);
        ctx.fillStyle="#ff3366"; obstacles.forEach(o=>ctx.fillRect(o.x,150,18,30));
        ctx.fillStyle="#00f2ff"; ctx.fillRect(40,dinoY,26,30);
        ctx.fillStyle="#fff"; ctx.font="14px Orbitron"; ctx.fillText(`Score: ${score}`,8,16);
        if (!actif) { enregistrerScore("dino", score); ctx.font="20px Orbitron"; ctx.textAlign="center"; ctx.fillText("GAME OVER",250,100); return; }
        raf = requestAnimationFrame(step);
    }
    raf = requestAnimationFrame(step);
    return () => { actif=false; cancelAnimationFrame(raf); window.removeEventListener("keydown", onKey); cv.removeEventListener("click", saut); };
};

// ---------- DÉMINEUR ----------
GAMES.demineur = (zone) => {
    const SIZE=8, MINES=10;
    zone.innerHTML = `<h2 style="font-family:'Orbitron'; color:#ffbe0b;">DÉMINEUR NÉON</h2>
        <p style="color:var(--text-secondary);">Clic gauche: révéler • Clic droit: drapeau</p>
        <div id="mineGrid" class="mg-grid" style="grid-template-columns:repeat(${SIZE},36px); margin-top:10px;"></div>
        <p id="mineStatus" style="color:#ffbe0b;margin-top:10px;"></p>`;
    let grille = Array.from({length:SIZE}, () => Array(SIZE).fill(0));
    let mines = new Set();
    while (mines.size<MINES) mines.add(Math.floor(Math.random()*SIZE*SIZE));
    mines.forEach(idx => grille[Math.floor(idx/SIZE)][idx%SIZE] = -1);
    for (let r=0;r<SIZE;r++) for (let c=0;c<SIZE;c++) {
        if (grille[r][c]===-1) continue;
        let count=0;
        for (let dr=-1;dr<=1;dr++) for (let dc=-1;dc<=1;dc++) { const nr=r+dr,nc=c+dc; if (nr>=0&&nr<SIZE&&nc>=0&&nc<SIZE&&grille[nr][nc]===-1) count++; }
        grille[r][c] = count;
    }
    let reveled = Array.from({length:SIZE}, () => Array(SIZE).fill(false));
    let flags = Array.from({length:SIZE}, () => Array(SIZE).fill(false));
    let fini = false, debut = Date.now();
    const grid = document.getElementById("mineGrid"), statusEl = document.getElementById("mineStatus");

    function reveal(r,c) {
        if (r<0||r>=SIZE||c<0||c>=SIZE||reveled[r][c]||flags[r][c]) return;
        reveled[r][c]=true;
        if (grille[r][c]===-1) { fini=true; statusEl.innerText="💥 Boom ! Tu as touché une mine."; return; }
        if (grille[r][c]===0) for (let dr=-1;dr<=1;dr++) for (let dc=-1;dc<=1;dc++) reveal(r+dr,c+dc);
    }
    function checkWin() {
        let ok = true;
        for (let r=0;r<SIZE;r++) for (let c=0;c<SIZE;c++) if (grille[r][c]!==-1 && !reveled[r][c]) ok=false;
        if (ok) { fini=true; const sec = Math.floor((Date.now()-debut)/1000); const score = Math.max(1000-sec*5,50); statusEl.innerText=`🎉 Terminé en ${sec}s !`; enregistrerScore("demineur", score); }
        return ok;
    }
    function render() {
        grid.innerHTML = "";
        for (let r=0;r<SIZE;r++) for (let c=0;c<SIZE;c++) {
            const div = document.createElement("div");
            const isRev = reveled[r][c];
            div.style.cssText = `width:36px;height:36px;display:flex;align-items:center;justify-content:center;font-size:0.85rem;font-weight:800;cursor:pointer;background:${isRev?'#0a0f18':'#1a2332'};border:1px solid #05070c;color:${grille[r][c]>0?'#00f2ff':'#fff'};`;
            if (isRev) div.innerText = grille[r][c]===-1 ? "💣" : (grille[r][c]||"");
            else if (flags[r][c]) div.innerText = "🚩";
            div.addEventListener("click", () => { if (fini) return; reveal(r,c); render(); if (!fini) checkWin() && render(); if (fini && grille[r][c]===-1) render(); });
            div.addEventListener("contextmenu", (e) => { e.preventDefault(); if (fini||reveled[r][c]) return; flags[r][c]=!flags[r][c]; render(); });
            grid.appendChild(div);
        }
    }
    render();
    return () => {};
};

// ---------- DAMES (simplifié) ----------
GAMES.dames = (zone) => {
    zone.innerHTML = `<h2 style="font-family:'Orbitron'; color:#00f2ff;">JEU DE DAMES</h2>
        <div id="damesBoard" style="display:grid; grid-template-columns:repeat(8,44px); grid-template-rows:repeat(8,44px); margin-top:10px;"></div>
        <p id="damesStatus" style="color:#ffbe0b;margin-top:10px;">Tes pions : clairs — Tour du joueur</p>`;
    let board = Array.from({length:8}, () => Array(8).fill(null));
    for (let r=0;r<3;r++) for (let c=0;c<8;c++) if ((r+c)%2===1) board[r][c]="IA";
    for (let r=5;r<8;r++) for (let c=0;c<8;c++) if ((r+c)%2===1) board[r][c]="JOUEUR";
    let selection = null, fini=false;
    const boardEl = document.getElementById("damesBoard"), statusEl = document.getElementById("damesStatus");

    function render() {
        boardEl.innerHTML = "";
        for (let r=0;r<8;r++) for (let c=0;c<8;c++) {
            const div = document.createElement("div");
            const dark = (r+c)%2===1;
            div.style.cssText = `width:44px;height:44px;background:${dark?'#152238':'#0a0f18'};display:flex;align-items:center;justify-content:center;cursor:${dark?'pointer':'default'};`;
            if (board[r][c]) {
                const pion = document.createElement("div");
                const isJoueur = board[r][c].startsWith("JOUEUR");
                pion.style.cssText = `width:32px;height:32px;border-radius:50%;background:${isJoueur?'#00f2ff':'#ff3366'};box-shadow:0 0 8px ${isJoueur?'#00f2ff':'#ff3366'};${selection && selection.r===r && selection.c===c ? 'outline:2px solid #ffbe0b;':''}`;
                if (board[r][c].endsWith("_ROI")) pion.innerText = "♛", pion.style.cssText += "display:flex;align-items:center;justify-content:center;color:#000;font-size:0.9rem;";
                div.appendChild(pion);
            }
            if (dark) div.addEventListener("click", () => onCellClick(r,c));
            boardEl.appendChild(div);
        }
    }
    function onCellClick(r,c) {
        if (fini) return;
        if (selection) {
            if (tryMove(selection.r, selection.c, r, c, "JOUEUR")) { selection=null; render(); checkFin(); if (!fini) setTimeout(iaJoue, 400); }
            else if (board[r][c] && board[r][c].startsWith("JOUEUR")) selection = {r,c};
            else selection=null;
        } else if (board[r][c] && board[r][c].startsWith("JOUEUR")) selection = {r,c};
        render();
    }
    function tryMove(r1,c1,r2,c2,camp) {
        if (board[r2][c2]) return false;
        const p = board[r1][c1]; if (!p || !p.startsWith(camp)) return false;
        const isRoi = p.endsWith("_ROI");
        const dr = r2-r1, dc = c2-c1;
        const dirOk = isRoi ? true : (camp==="JOUEUR" ? dr<0 : dr>0);
        if (Math.abs(dr)===1 && Math.abs(dc)===1 && dirOk) { board[r2][c2]=p; board[r1][c1]=null; promouvoir(r2,c2); return true; }
        if (Math.abs(dr)===2 && Math.abs(dc)===2 && dirOk) {
            const mr=r1+dr/2, mc=c1+dc/2;
            const cible = board[mr][mc];
            if (cible && !cible.startsWith(camp)) { board[r2][c2]=p; board[r1][c1]=null; board[mr][mc]=null; promouvoir(r2,c2); return true; }
        }
        return false;
    }
    function promouvoir(r,c) {
        const p = board[r][c]; if (!p || p.endsWith("_ROI")) return;
        if ((p==="JOUEUR" && r===0) || (p==="IA" && r===7)) board[r][c] = p+"_ROI";
    }
    function coupsPossibles(camp) {
        let coups=[];
        for (let r=0;r<8;r++) for (let c=0;c<8;c++) if (board[r][c] && board[r][c].startsWith(camp)) {
            for (let dr=-2;dr<=2;dr++) for (let dc=-2;dc<=2;dc++) {
                if (Math.abs(dr)!==Math.abs(dc) || dr===0) continue;
                const nr=r+dr, nc=c+dc;
                if (nr>=0&&nr<8&&nc>=0&&nc<8) coups.push({r1:r,c1:c,r2:nr,c2:nc});
            }
        }
        return coups;
    }
    function iaJoue() {
        if (fini) return;
        const coups = coupsPossibles("IA").filter(m => { const save=JSON.stringify(board); const ok=tryMove(m.r1,m.c1,m.r2,m.c2,"IA"); board=JSON.parse(save); return ok; });
        if (coups.length===0) { fini=true; statusEl.innerText="🎉 Tu as gagné, l'IA ne peut plus bouger !"; incrementerVictoire("dames"); render(); return; }
        const m = coups[Math.floor(Math.random()*coups.length)];
        tryMove(m.r1,m.c1,m.r2,m.c2,"IA");
        render();
        checkFin();
    }
    function checkFin() {
        const joueurPions = board.flat().filter(v=>v && v.startsWith("JOUEUR")).length;
        const iaPions = board.flat().filter(v=>v && v.startsWith("IA")).length;
        if (iaPions===0) { fini=true; statusEl.innerText="🎉 Victoire ! Tous les pions adverses sont pris."; incrementerVictoire("dames"); }
        else if (joueurPions===0) { fini=true; statusEl.innerText="💀 Défaite, tu n'as plus de pions."; }
    }
    render();
    return () => {};
};

// ---------- ÉCHECS (simplifié, sans échec/mat) ----------
GAMES.echecs = (zone) => {
    zone.innerHTML = `<h2 style="font-family:'Orbitron'; color:#00f2ff;">ÉCHECS EXPRESS</h2>
        <p style="color:var(--text-secondary);font-size:0.8rem;">Version simplifiée : déplacements classiques, victoire en capturant le roi adverse.</p>
        <div id="chessBoard" style="display:grid; grid-template-columns:repeat(8,44px); grid-template-rows:repeat(8,44px); margin-top:10px;"></div>
        <p id="chessStatus" style="color:#ffbe0b;margin-top:10px;">Tour du joueur (blancs)</p>`;
    const initiale = [
        ["nR","nC","nF","nD","nK","nF","nC","nR"],
        ["nP","nP","nP","nP","nP","nP","nP","nP"],
        ["","","","","","","",""],["","","","","","","",""],
        ["","","","","","","",""],["","","","","","","",""],
        ["bP","bP","bP","bP","bP","bP","bP","bP"],
        ["bR","bC","bF","bD","bK","bF","bC","bR"]
    ];
    const icones = { P:"♙",R:"♖",C:"♘",F:"♗",D:"♕",K:"♔" };
    let board = initiale.map(r=>[...r]);
    let selection=null, fini=false, tour="b";
    const boardEl = document.getElementById("chessBoard"), statusEl = document.getElementById("chessStatus");

    function pieceLegale(r1,c1,r2,c2) {
        const p = board[r1][c1]; if (!p) return false;
        const camp=p[0], type=p[1];
        const cible = board[r2][c2];
        if (cible && cible[0]===camp) return false;
        const dr=r2-r1, dc=c2-c1, adr=Math.abs(dr), adc=Math.abs(dc);
        function libre(rA,cA,rB,cB) {
            const sr=Math.sign(rB-rA), sc=Math.sign(cB-cA); let r=rA+sr,c=cA+sc;
            while (r!==rB||c!==cB) { if (board[r][c]) return false; r+=sr; c+=sc; }
            return true;
        }
        if (type==="P") {
            const dir = camp==="b" ? -1 : 1; const depart = camp==="b" ? 6 : 1;
            if (dc===0 && !cible) { if (dr===dir) return true; if (dr===2*dir && r1===depart && !board[r1+dir][c1]) return true; }
            if (adc===1 && dr===dir && cible) return true;
            return false;
        }
        if (type==="R") return (dr===0||dc===0) && libre(r1,c1,r2,c2);
        if (type==="F") return adr===adc && libre(r1,c1,r2,c2);
        if (type==="D") return (dr===0||dc===0||adr===adc) && libre(r1,c1,r2,c2);
        if (type==="C") return (adr===2&&adc===1)||(adr===1&&adc===2);
        if (type==="K") return adr<=1 && adc<=1;
        return false;
    }
    function render() {
        boardEl.innerHTML = "";
        for (let r=0;r<8;r++) for (let c=0;c<8;c++) {
            const div = document.createElement("div");
            const dark = (r+c)%2===1;
            div.style.cssText = `width:44px;height:44px;background:${dark?'#152238':'#1e2a40'};display:flex;align-items:center;justify-content:center;font-size:1.6rem;cursor:pointer;${selection && selection.r===r && selection.c===c?'outline:2px solid #ffbe0b;':''}`;
            const p = board[r][c];
            if (p) { div.innerText = icones[p[1]]; div.style.color = p[0]==="b" ? "#00f2ff" : "#ff3366"; }
            div.addEventListener("click", () => onCellClick(r,c));
            boardEl.appendChild(div);
        }
    }
    function onCellClick(r,c) {
        if (fini || tour!=="b") return;
        if (selection) {
            if (pieceLegale(selection.r, selection.c, r, c)) {
                deplacer(selection.r, selection.c, r, c, "b");
                selection=null; render();
                if (!fini) { tour="n"; statusEl.innerText="Tour de l'IA..."; setTimeout(iaJoue, 500); }
            } else if (board[r][c] && board[r][c][0]==="b") selection={r,c};
            else selection=null;
        } else if (board[r][c] && board[r][c][0]==="b") selection={r,c};
        render();
    }
    function deplacer(r1,c1,r2,c2,camp) {
        const cible = board[r2][c2];
        board[r2][c2] = board[r1][c1]; board[r1][c1] = "";
        if (cible && cible[1]==="K") {
            fini=true;
            statusEl.innerText = camp==="b" ? "🎉 Tu as capturé le roi adverse !" : "💀 Ton roi a été capturé...";
            if (camp==="b") incrementerVictoire("echecs");
        }
    }
    function iaJoue() {
        if (fini) return;
        let coups=[];
        for (let r=0;r<8;r++) for (let c=0;c<8;c++) if (board[r][c] && board[r][c][0]==="n") {
            for (let r2=0;r2<8;r2++) for (let c2=0;c2<8;c2++) if (pieceLegale(r,c,r2,c2)) coups.push({r,c,r2,c2});
        }
        if (coups.length===0) { fini=true; statusEl.innerText="🎉 L'IA ne peut plus bouger, tu gagnes !"; incrementerVictoire("echecs"); render(); return; }
        const prioritaires = coups.filter(m => board[m.r2][m.c2]);
        const m = (prioritaires.length ? prioritaires : coups)[Math.floor(Math.random()*(prioritaires.length?prioritaires.length:coups.length))];
        deplacer(m.r,m.c,m.r2,m.c2,"n");
        render();
        if (!fini) { tour="b"; statusEl.innerText="Tour du joueur (blancs)"; }
    }
    render();
    return () => {};
};

// ---------- BILLARD MINI ----------
GAMES.billard = (zone) => {
    zone.innerHTML = `<canvas id="poolCv" width="500" height="280" style="background:#0b3d24;border:2px solid #ffbe0b;"></canvas><p style="color:var(--text-secondary);margin-top:8px;">Clique et fais glisser depuis la bille blanche, relâche pour tirer</p>`;
    const cv = document.getElementById("poolCv"), ctx = cv.getContext("2d");
    const pockets = [[10,10],[250,8],[490,10],[10,270],[250,272],[490,270]];
    let cue = {x:120,y:140,vx:0,vy:0,in:true};
    let cible = {x:350,y:140,vx:0,vy:0,in:true};
    let score = 0, dragStart = null, dragNow = null, actif = true;
    function onDown(e) { const r=cv.getBoundingClientRect(); dragStart = {x:e.clientX-r.left, y:e.clientY-r.top}; }
    function onMoveM(e) { if (!dragStart) return; const r=cv.getBoundingClientRect(); dragNow = {x:e.clientX-r.left, y:e.clientY-r.top}; }
    function onUp() {
        if (dragStart && dragNow && cue.in) {
            cue.vx = (cue.x-dragNow.x)*0.12;
            cue.vy = (cue.y-dragNow.y)*0.12;
        }
        dragStart=null; dragNow=null;
    }
    cv.addEventListener("mousedown", onDown); cv.addEventListener("mousemove", onMoveM); window.addEventListener("mouseup", onUp);
    function dansTrou(b) { return pockets.some(([px,py]) => Math.hypot(b.x-px,b.y-py) < 16); }
    let raf;
    function step() {
        [cue,cible].forEach(b=>{
            if (!b.in) return;
            b.x+=b.vx; b.y+=b.vy; b.vx*=0.985; b.vy*=0.985;
            if (Math.abs(b.vx)<0.03) b.vx=0; if (Math.abs(b.vy)<0.03) b.vy=0;
            if (b.x<14||b.x>486) b.vx*=-1;
            if (b.y<14||b.y>266) b.vy*=-1;
            b.x = Math.max(14,Math.min(486,b.x)); b.y = Math.max(14,Math.min(266,b.y));
        });
        const dx=cible.x-cue.x, dy=cible.y-cue.y, dist=Math.hypot(dx,dy);
        if (dist<16 && cue.in && cible.in) {
            const nx=dx/dist, ny=dy/dist;
            const p = (cue.vx*nx+cue.vy*ny) - (cible.vx*nx+cible.vy*ny);
            cue.vx -= p*nx; cue.vy -= p*ny; cible.vx += p*nx; cible.vy += p*ny;
        }
        if (cible.in && dansTrou(cible)) { cible.in=false; score++; enregistrerScore("billard", score); }
        if (cue.in && dansTrou(cue)) { cue.x=120; cue.y=140; cue.vx=0; cue.vy=0; }
        if (!cible.in) { cible = {x: 60+Math.random()*380, y: 40+Math.random()*200, vx:0, vy:0, in:true}; }

        ctx.fillStyle="#0b3d24"; ctx.fillRect(0,0,500,280);
        pockets.forEach(([px,py])=>{ ctx.fillStyle="#000"; ctx.beginPath(); ctx.arc(px,py,14,0,7); ctx.fill(); });
        if (cue.in) { ctx.fillStyle="#fff"; ctx.beginPath(); ctx.arc(cue.x,cue.y,10,0,7); ctx.fill(); }
        if (cible.in) { ctx.fillStyle="#ff3366"; ctx.beginPath(); ctx.arc(cible.x,cible.y,10,0,7); ctx.fill(); }
        if (dragStart && dragNow) { ctx.strokeStyle="#ffbe0b"; ctx.beginPath(); ctx.moveTo(cue.x,cue.y); ctx.lineTo(dragNow.x,dragNow.y); ctx.stroke(); }
        ctx.fillStyle="#fff"; ctx.font="16px Orbitron"; ctx.fillText(`Billes empochées: ${score}`, 10, 20);
        if (actif) raf = requestAnimationFrame(step);
    }
    raf = requestAnimationFrame(step);
    return () => { actif=false; cancelAnimationFrame(raf); cv.removeEventListener("mousedown", onDown); cv.removeEventListener("mousemove", onMoveM); window.removeEventListener("mouseup", onUp); };
};

// ---------- BASE DEFENSE ----------
GAMES["base-defense"] = (zone) => {
    zone.innerHTML = `
        <div style="text-align:center; padding:6px;">
            <h2 style="color:#00f2ff; font-family:'Orbitron';">🏰 BASE DEFENSE</h2>
            <canvas id="tdCv" width="600" height="300" style="border:2px solid #00f2ff; background:#05070c;"></canvas>
            <div style="margin-top:10px;">
                <button class="mini-btn" id="tdBuild">Placer Tourelle (50 Or)</button>
                <span id="tdGold" style="color:#ffbe0b; margin-left:15px; font-weight:bold;">Or: 100</span>
                <span id="tdHealth" style="color:#ff3366; margin-left:15px; font-weight:bold;">Base: 100 HP</span>
                <span id="tdScore" style="color:#00ff87; margin-left:15px; font-weight:bold;">Score: 0</span>
            </div>
        </div>`;
    const cv = document.getElementById("tdCv"), ctx = cv.getContext("2d");
    let gold=100, hp=100, score=0, turrets=[], enemies=[], balles=[], actif=true;
    const goldEl = document.getElementById("tdGold"), hpEl = document.getElementById("tdHealth"), scoreEl = document.getElementById("tdScore");
    function build() { if (gold>=50 && turrets.length<10) { gold-=50; turrets.push({x:80+turrets.length*45, y:150, cooldown:0}); goldEl.innerText=`Or: ${gold}`; } }
    document.getElementById("tdBuild").addEventListener("click", build);
    let interval = setInterval(() => {
        if (!actif) return;
        if (Math.random()<0.035) enemies.push({x:600,y:130+Math.random()*40,hp:30});
        turrets.forEach(t => {
            t.cooldown--;
            if (t.cooldown<=0) {
                const cible = enemies.find(e => Math.abs(e.y-t.y)<40 && e.x>t.x);
                if (cible) { balles.push({x:t.x+10,y:t.y+10,tx:cible}); t.cooldown=20; }
            }
        });
        balles.forEach(b => b.x += 8);
        balles = balles.filter(b => {
            if (!enemies.includes(b.tx)) return false;
            if (Math.abs(b.x-b.tx.x)<10) { b.tx.hp -= 15; if (b.tx.hp<=0) { enemies.splice(enemies.indexOf(b.tx),1); gold+=15; score+=10; goldEl.innerText=`Or: ${gold}`; scoreEl.innerText=`Score: ${score}`; } return false; }
            return b.x < 600;
        });
        ctx.clearRect(0,0,600,300);
        ctx.fillStyle="#00f2ff"; ctx.fillRect(0,120,30,60);
        ctx.fillStyle="#ffbe0b"; turrets.forEach(t=>ctx.fillRect(t.x,t.y,20,20));
        ctx.fillStyle="#fff"; balles.forEach(b=>ctx.fillRect(b.x,b.y,6,3));
        ctx.fillStyle="#ff3366";
        enemies.forEach((e,i) => {
            e.x -= 1.2;
            ctx.fillRect(e.x,e.y,16,16);
            if (e.x<=30) { hp-=10; enemies.splice(i,1); hpEl.innerText=`Base: ${hp} HP`; if (hp<=0) finDePartie(); }
        });
    }, 1000/30);
    function finDePartie() { actif=false; enregistrerScore("base-defense", score); ctx.fillStyle="#fff"; ctx.font="26px Orbitron"; ctx.textAlign="center"; ctx.fillText("BASE DÉTRUITE", 300, 150); }
    return () => { actif=false; clearInterval(interval); };
};