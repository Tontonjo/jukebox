// ============================================================
//  Jukebox — serveur
//  Version : 1.20.1 (2026-12-30)
//    1.20.1 : YouTube Music : videos officielles des artistes acceptees.
//            Selon l'adresse du serveur, YouTube cache les chansons et ne
//            montre que ces videos. Titre correspondant place en tete.
//  Version : 1.20.0 (2026-12-30)
//    1.20.0 : YouTube Music : deux recherches en parallele, avec et sans le
//            filtre « Songs ». La reponse filtree omet parfois la chanson
//            d'origine, l'autre la fournit.
//  Version : 1.19.0 (2026-12-30)
//    1.19.0 : Ordre de priorite des sources au choix (SOURCE_ORDER, reglable
//            en direct dans l'admin). Par defaut : Navidrome, YouTube Music,
//            Soulseek. La 3e source n'est interrogee que si les deux
//            premieres n'ont rien renvoye.
//  Version : 1.18.1 (2026-12-29)
//    1.18.1 : sockseek 4 : un utilisateur injoignable faisait attendre sans
//            fin (nouvel essai interne toutes les 3 minutes). L'echec est de
//            nouveau immediat, les autres sources prennent le relais. Dernier
//            essai apres 30 s si le serveur Soulseek tardait a repondre.
//            Fichiers verrouilles ecartes, fichier refuse non redemande.
//            « Artiste - Album - 05 - Titre » : titre correctement lu. Noms
//            de fichiers contenant + ou % transmis correctement.
//  Version : 1.18.0 (2026-12-29)
//    1.18.0 : Compatible avec sockseek 4 (et toujours avec la 3) : son demon
//            exige une authentification, desactivee ici (--no-auth) car il
//            n'ecoute que sur cette machine.
//  Version : 1.17.0 (2026-12-29)
//    1.17.0 : Ajout par un invite : la chanson n'entre dans la playlist
//            qu'une fois telechargee (reponse 202, suivi par
//            GET /api/playlist/add/:userId, un seul ajout a la fois).
//            Telechargement rate : 2e essai, puis une fois chez un autre
//            utilisateur Soulseek, puis YouTube Music si active. Une autre
//            source n'est prise que si c'est exactement le meme
//            enregistrement (isSameRecording). Vraie cause dans le journal.
//  Version : 1.16.0 (2026-12-29)
//    1.16.0 : Mode « open party » (OPEN_PARTY, defaut true, reglable en
//            direct dans l'admin) : les invites rejoignent avec un simple
//            pseudo (POST /api/guest/join). Un seul pseudo par appareil,
//            reconnu par un cookie. Les codes restent valables.
//  Version : 1.15.0 (2026-11-01)
//    1.15.0 : Pochette de secours : une piste de la playlist sans pochette
//            (Soulseek sans image integree, Navidrome sans pochette, cache
//            sans pochette) en cherche une sur Deezer (API publique, sans
//            cle) par artiste et titre. Une requete par morceau, l'image
//            est gardee en local et suit le morceau dans le cache.
//  Version : 1.14.1 (2026-11-01)
//    1.14.1 : Piste jouee dont la copie temporaire est supprimee mais qui
//            est dans le cache : downloadStatus 'cached' (l'admin affiche
//            « en cache » au lieu de « supprime apres lecture »).
//  Version : 1.14.0 (2026-11-01)
//    1.14.0 : Priorite limitee aux premieres chansons de la soiree d'un
//            invite (PRIORITY_FIRST_SONGS, defaut 1, 0 = aucune) : elles
//            passent en tete de leur tour. Ensuite, ordre d'arrivee dans
//            le tour (remplace le classement par chansons servies, 1.12.0).
//  Version : 1.13.0 (2026-11-01)
//    1.13.0 : Duree max des chansons ajoutees par les invites
//            (MAX_SONG_MINUTES, defaut 8, 0 = sans limite, reglable dans
//            l'admin). Resultats trop longs marques tooLong, ajout refuse.
//            Duree inconnue : verifiee apres telechargement, piste retiree
//            et credit rendu si elle depasse. L'admin n'est pas limite.
//  Version : 1.12.0 (2026-11-01)
//    1.12.0 : Ordre par tours : dans un meme tour, l'invite le moins servi
//            de la soiree (chansons deja passees) passe en premier. Un
//            nouvel invite passe donc vite. La prochaine piste a venir
//            n'est jamais decalee (annoncee, peut-etre en telechargement).
//  Version : 1.11.0 (2026-11-01)
//    1.11.0 : Pas de delai d'ajout pour un invite qui n'a aucune chanson
//            en attente : le cooldown ne separe que des chansons en attente.
//  Version : 1.10.0 (2026-11-01)
//    1.10.0 : Rattrapage du quota. Un invite peut depasser le max tant
//            qu'un autre invite a plus de chansons en attente que lui
//            (sa chanson ne rallonge pas la file des tours), plafond
//            2 x max (QUOTA_CATCH_UP_FACTOR). L'admin n'est pas compte.
//            maxSongs renvoye par invite = limite effective.
//  Version : 1.9.0 (2026-10-31)
//    1.9.0 : Quota et ordre de passage. Le quota compte les chansons en
//            attente : une chanson libere sa place des qu'elle passe (fin
//            de la fenetre glissante QUOTA_WINDOW_MINUTES). Ordre par tours :
//            la n-ieme chanson en attente d'un invite passe apres la
//            n-ieme des autres. File courte (moins de SHORT_QUEUE_SONGS
//            chansons a venir) : quota et cooldown ignores.
//  Version : 1.8.0 (2026-10-31)
//    1.8.0 : Recherche : une source qui renvoie moins de 3 resultats
//            (SEARCH_MIN_RESULTS) fait aussi interroger la suivante
//            (Navidrome -> Soulseek -> YouTube Music). Les resultats
//            s'additionnent, doublons retires.
//  Version : 1.7.0 (2026-10-29)
//    1.7.0 : Ecran de lecture, options du .env (desactivees par defaut) :
//            PLAYER_ADDED_BY (« Ajoutee par » au demarrage d'une chanson),
//            PLAYER_ADD_TOAST (annonce de chaque ajout), PLAYER_REACTIONS
//            (emojis envoyes par les invites, POST /api/reaction) et
//            PLAYER_STANDBY (message pendant la musique d'attente). Ajouts
//            et reactions passent par un fil d'evenements (GET /api/feed).
//  Version : 1.6.1 (2026-10-29)
//    1.6.1 : Le cache n'empeche plus la recherche Soulseek (ni YouTube
//            Music) : ses morceaux s'affichent en tete, a cote des
//            nouveaux resultats, au lieu d'etre les seuls proposes.
//    1.6.0 : Source YouTube Music (optionnelle, YOUTUBE_ENABLED=true).
//            Troisieme dans l'ordre : interrogee seulement si Navidrome
//            puis Soulseek ne trouvent rien. Recherche par l'API du site
//            YouTube Music (repli : recherche YouTube via yt-dlp),
//            telechargement par yt-dlp (l'outil du repli --yt-dlp de
//            sockseek). Meme circuit que Soulseek : dossier temporaire,
//            cache, suppression apres lecture.
//    1.5.0 : Cache Soulseek. Un morceau joue est copie dans un cache
//            (SOULSEEK_CACHE_DIR, ./cache par defaut) limite a
//            SOULSEEK_CACHE_MAX_MB (1024 par defaut, 0 = desactive).
//            Redemande, il demarre sans telechargement et ressort dans la
//            recherche. Au-dela de la limite, les morceaux utilises le
//            moins recemment sont supprimes. Le cache survit aux
//            redemarrages (index.json).
//    1.4.0 :Paroles : les morceaux Navidrome utilisent d'abord les
//            paroles du fichier (tags ou .lrc voisin), lues par
//            getLyricsBySongId (Navidrome 0.49+). LRCLIB ne sert plus que
//            de complement. Une requete LRCLIB en echec (delai, reseau)
//            ne coupe plus toute la recherche : on passe a la suivante.
//    1.3.0 :Webradio : titre et artiste en cours. Le relais du flux
//            demande les metadonnees ICY (Icy-MetaData: 1), les retire du
//            son avant de l'envoyer au lecteur et lit leur StreamTitle
//            ("Artiste - Titre"). Ils remplacent le nom de la radio dans
//            la piste d'attente. Sans info (flux HLS, radio muette), le
//            nom de la radio reste affiche.
//    1.2.2 — /api/qr accepte ?margin=0..4 (marge blanche en modules).
//    1.2.1 — Webradio : prise en charge des flux HLS (.m3u8). La liste
//            des segments est relayee et reecrite par le jukebox, le
//            navigateur ne joint qu'une seule origine. hls.js est servi
//            depuis les dependances du projet (/vendor/hls.js).
//    1.2.0 — Musique d'attente : quand plus aucune chanson d'invité
//            n'attend son tour, le jukebox joue une webradio ou une
//            playlist Navidrome, choisie depuis le panneau admin.
//            Une chanson ajoutée coupe la webradio sur-le-champ ;
//            en mode playlist, elle attend la fin de la piste en cours.
//            Nouvelles routes /api/admin/fallback, /api/stream/radio.
//    1.1.0 — Retrait d'une chanson : l'invité récupère son crédit
//            (place dans le quota + délai d'ajout remis à zéro), que le
//            retrait vienne de l'organisateur ou de l'invité lui-même.
//            Nouvelle route POST /api/playlist/remove.
//    1.0.0 — Version initiale
// ============================================================

const express = require('express');
const cors = require('cors');
const axios = require('axios');
const { execFile, spawn } = require('child_process');
const net = require('net');
const fs = require('fs');
const os = require('os');
const crypto = require('crypto');
const path = require('path');
const { Transform } = require('stream');
const { qrSvg } = require('./qrcode');
require('dotenv').config();

console.log('=== ENV DEBUG ===');
console.log('NAVIDROME_ENABLED =', process.env.NAVIDROME_ENABLED);
console.log('NAVIDROME_URL     =', process.env.NAVIDROME_URL);
console.log('NAVIDROME_USER    =', process.env.NAVIDROME_USER);
console.log('NAVIDROME_PASS    =', process.env.NAVIDROME_PASS ? '***présent***' : 'ABSENT');
console.log('SOULSEEK_ENABLED  =', process.env.SOULSEEK_ENABLED !== 'false');
console.log('YOUTUBE_ENABLED   =', process.env.YOUTUBE_ENABLED === 'true');
console.log('=================');

const app = express();
app.use(express.json());
app.use(cors());
app.use(express.static('public'));

// ============= ORDRE DES SOURCES =============
const DEFAULT_SOURCE_ORDER = ['navidrome', 'youtube', 'soulseek'];

// « navidrome,youtube,soulseek » -> liste. Les noms inconnus ou répétés sont
// ignorés, les sources oubliées ajoutées à la fin dans l'ordre par défaut.
function parseSourceOrder(texte) {
  const noms = String(texte || '').toLowerCase().split(',').map(nom => nom.trim())
    .filter(nom => DEFAULT_SOURCE_ORDER.includes(nom));
  return [...new Set([...noms, ...DEFAULT_SOURCE_ORDER])];
}

// ============= CONFIGURATION =============
const CONFIG = {
  // Admin
  adminPassword: process.env.ADMIN_PASSWORD || 'admin123',

  // Navidrome/Subsonic
  navidrome: {
    enabled: process.env.NAVIDROME_ENABLED === 'true',
    url: process.env.NAVIDROME_URL || 'http://localhost:4533',
    username: process.env.NAVIDROME_USER || '',
    password: process.env.NAVIDROME_PASS || ''
  },

  // Soulseek : place dans la recherche fixée par sourceOrder.
  // Passe par sockseek (https://github.com/fiso64/sockseek), en CLI ou en
  // mode démon. Le démon est fortement recommandé : il garde la connexion
  // Soulseek ouverte au lieu de se reconnecter à chaque recherche.
  soulseek: {
    enabled: process.env.SOULSEEK_ENABLED !== 'false',
    sockseekPath: process.env.SOCKSEEK_PATH || 'sockseek',
    // Vide = lancer sockseek en autonome (plus lent, reconnexion à chaque fois).
    // On distingue "non défini" (défaut) de "défini à vide" (autonome voulu).
    remote: process.env.SOCKSEEK_REMOTE !== undefined
      ? process.env.SOCKSEEK_REMOTE.trim()
      : 'http://127.0.0.1:5030',
    // Lancer le démon sockseek avec le jukebox, s'il n'écoute pas déjà.
    autostart: process.env.SOCKSEEK_AUTOSTART !== 'false',
    downloadDir: process.env.SOULSEEK_DOWNLOAD_DIR || path.join(__dirname, 'downloads'),
    maxResults: parseInt(process.env.SOULSEEK_MAX_RESULTS || '10'),
    // Temps que sockseek passe à collecter les réponses des pairs, et
    // délai annoncé au client pour la barre de progression de recherche.
    // Sa valeur par défaut (6 s côté sockseek) est courte : les pairs lents
    // n'ont pas le temps de répondre et la recherche paraît vide. Réglable
    // à chaud depuis le panneau admin (Réglages > Délai de recherche
    // Soulseek), ou au démarrage via SOULSEEK_SEARCH_TIME (ms).
    searchTimeMs: parseInt(process.env.SOULSEEK_SEARCH_TIME || '20000'),
    downloadTimeoutMs: parseInt(process.env.SOULSEEK_DOWNLOAD_TIMEOUT || '180') * 1000,
    maxConcurrentDownloads: parseInt(process.env.SOULSEEK_MAX_DOWNLOADS || '2'),
    // Supprimer le fichier dès que la lecture du morceau est terminée
    deleteAfterPlay: process.env.SOULSEEK_DELETE_AFTER_PLAY !== 'false',
    // Cache des morceaux joues : dossier hors des telechargements (vide a
    // chaque demarrage) et taille maximale en Mo (0 = pas de cache).
    cacheDir: process.env.SOULSEEK_CACHE_DIR || path.join(__dirname, 'cache'),
    cacheMaxBytes: (parseInt(process.env.SOULSEEK_CACHE_MAX_MB || '1024', 10) || 0) * 1024 * 1024,
    // Soulseek bannit 30 min au-delà de ~34 recherches / 220 s : on reste en deçà
    searchRateLimit: parseInt(process.env.SOULSEEK_RATE_LIMIT || '30'),
    searchRateWindowMs: 220 * 1000,
    // Renseigné au démarrage
    version: null
  },

  // YouTube Music, optionnel : YOUTUBE_ENABLED=true.
  // Téléchargement par yt-dlp, l'outil qu'utilise aussi sockseek pour son
  // repli --yt-dlp. Les fichiers suivent le même circuit que Soulseek
  // (dossier temporaire, cache, suppression après lecture).
  youtube: {
    enabled: process.env.YOUTUBE_ENABLED === 'true',
    ytdlpPath: process.env.YTDLP_PATH || 'yt-dlp',
    // Moteur JavaScript dont yt-dlp a besoin face aux protections de
    // YouTube. Par défaut le Node.js qui fait tourner le jukebox (20 ou
    // plus requis par yt-dlp). Vide = réglage de yt-dlp seul (deno).
    jsRuntime: process.env.YTDLP_JS_RUNTIME !== undefined
      ? process.env.YTDLP_JS_RUNTIME.trim()
      : `node:${process.execPath}`,
    // Audio d'origine, sans conversion (pas besoin de ffmpeg). Le m4a
    // passe dans tous les navigateurs, Safari compris.
    format: process.env.YOUTUBE_FORMAT || 'bestaudio[ext=m4a]/bestaudio',
    maxResults: parseInt(process.env.YOUTUBE_MAX_RESULTS || '10', 10),
    searchTimeoutMs: parseInt(process.env.YOUTUBE_SEARCH_TIMEOUT || '15', 10) * 1000,
    downloadTimeoutMs: parseInt(process.env.YOUTUBE_DOWNLOAD_TIMEOUT || '120', 10) * 1000,
    // Renseigné au démarrage
    version: null
  },

  // Ordre dans lequel les sources sont interrogées (voir runSearch)
  sourceOrder: parseSourceOrder(process.env.SOURCE_ORDER),

  // Ecran de lecture : effets optionnels, tous desactives par defaut
  display: {
    addedBy: process.env.PLAYER_ADDED_BY === 'true',      // « Ajoutée par Julie »
    addToast: process.env.PLAYER_ADD_TOAST === 'true',    // « Marc vient d'ajouter... »
    reactions: process.env.PLAYER_REACTIONS === 'true',   // emojis des invités
    standby: process.env.PLAYER_STANDBY === 'true',       // message pendant l'attente
    standbyText: process.env.PLAYER_STANDBY_TEXT || '📱 Scannez le QR code et ajoutez votre chanson !'
  },

  // Musique d'attente : ce qui joue quand plus aucune chanson d'invité
  // n'attend son tour. Réglée depuis le panneau admin ; ces valeurs ne
  // sont que le point de départ au premier démarrage.
  //   mode 'off'      : silence, comportement d'origine
  //   mode 'radio'    : flux webradio, coupé net dès qu'une chanson arrive
  //   mode 'playlist' : playlist Navidrome, la piste en cours va au bout
  fallback: {
    mode: ['off', 'radio', 'playlist'].includes(process.env.FALLBACK_MODE)
      ? process.env.FALLBACK_MODE : 'off',
    radioUrl: process.env.FALLBACK_RADIO_URL || '',
    radioName: process.env.FALLBACK_RADIO_NAME || '',
    // Flux HLS (.m3u8) : une liste de segments, pas du son. Le lecteur doit
    // le savoir pour passer par hls.js au lieu de le donner tel quel à
    // <audio>. Renseigné tout seul à l'enregistrement de l'adresse.
    radioHls: process.env.FALLBACK_RADIO_HLS === 'true',
    playlistId: process.env.FALLBACK_PLAYLIST_ID || '',
    playlistName: '',
    shuffle: process.env.FALLBACK_SHUFFLE === 'true'
  },

  // Open party (actif par défaut) : les invités rejoignent avec un simple
  // pseudo. OPEN_PARTY=false : seuls les codes créés par l'admin fonctionnent.
  openParty: process.env.OPEN_PARTY !== 'false',

  // Jukebox settings
  // Fondu entre deux chansons, en secondes. 0 = enchaînement sec.
  // Le morceau sortant baisse sur cette durée, le suivant monte sur la même.
  fadeSeconds: Math.min(15, Math.max(0, parseFloat(process.env.FADE_SECONDS || '3') || 0)),
  maxSongsPerUser: parseInt(process.env.MAX_SONGS_PER_USER || '3'),
  cooldownMinutes: parseInt(process.env.COOLDOWN_MINUTES || '5'),
  // File courte : sous ce nombre de chansons à venir, quota et cooldown
  // sont ignorés pour que la musique ne s'arrête pas. 0 = désactivé.
  shortQueueSongs: Math.max(0, parseInt(process.env.SHORT_QUEUE_SONGS || '2', 10) || 0),
  // Les N premières chansons de la soirée d'un invité passent en tête de
  // leur tour (un nouveau venu passe vite). 0 = pas de priorité.
  priorityFirstSongs: Math.max(0, parseInt(process.env.PRIORITY_FIRST_SONGS || '1', 10) || 0),
  // Durée max d'une chanson ajoutée par un invité, en minutes. 0 = sans limite.
  maxSongMinutes: Math.max(0, parseFloat(process.env.MAX_SONG_MINUTES || '8') || 0),
  sessionDuration: parseInt(process.env.SESSION_DURATION || '120') // minutes
};

// ============= ÉTAT EN MÉMOIRE =============
const state = {
  playlist: [],
  currentTrackIndex: 0,
  isPlaying: false,
  users: new Map(), // userId -> { id, name, totalAdded, lastAddTime, resetAt, createdAt }
  devices: new Map(), // identifiant d'appareil (cookie) -> userId
  adminTokens: new Set(),
  playbackTime: 0,
  // Incremente a chaque saut demande par l'admin : l'ecran de lecture
  // n'applique une position que lorsque ce compteur change.
  seekSeq: 0,
  trackStartedAt: 0,
  // Une chanson d'invité est la source en cours (par opposition a la
  // musique d'attente, qui prend le relais quand la file est a sec).
  guestActive: false,
  // Pause demandee par l'organisateur : elle fige tout, y compris l'attente.
  adminPaused: false,
  // Musique d'attente. `track` est la piste qu'elle joue en ce moment,
  // `handOver` signale qu'une chanson attend la fin de cette piste.
  fallback: {
    playing: false,
    track: null,
    queue: [],        // pistes de la playlist Navidrome d'attente
    index: 0,
    loadedFrom: null, // identifiant de la playlist actuellement chargee
    handOver: false,
    error: null,
    radioMeta: null   // { brut, artiste, titre } lu dans le flux webradio
  },
  sessionId: crypto.randomBytes(8).toString('hex')
};

// ============= UTILISATEURS =============
function generateUserId() {
  return crypto.randomBytes(6).toString('hex');
}

function normalizeName(name) {
  return String(name || '').trim().replace(/\s+/g, ' ');
}

function findUserById(userId) {
  if (!userId) return null;
  return state.users.get(String(userId)) || null;
}

// Cle de comparaison : insensible a la casse, aux accents et aux espaces multiples
function nameKey(name) {
  return normalizeName(name)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

// ---- Codes d'accès ----
// L'invité se connecte avec son seul code : celui-ci doit donc identifier
// une personne et une seule. Alphabet sans I, O, 0 ni 1 : un code se dicte
// et se recopie sans confusion.
const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function generatePassword(longueur = 6) {
  const octets = crypto.randomBytes(longueur);
  let code = '';
  for (let i = 0; i < longueur; i++) code += CODE_ALPHABET[octets[i] % CODE_ALPHABET.length];
  return code;
}

// Comparaison insensible à la casse et aux espaces de bord
function passwordKey(password) {
  return String(password == null ? '' : password).trim().toUpperCase();
}

function findUserByPassword(password) {
  const cible = passwordKey(password);
  if (!cible) return null;
  for (const user of state.users.values()) {
    if (passwordKey(user.password) === cible) return user;
  }
  return null;
}

function uniquePassword() {
  let code;
  do { code = generatePassword(); } while (findUserByPassword(code));
  return code;
}

// Valide un code choisi par l'organisateur, ou en génère un
function prepareUserPassword(demande, utilisateurCourant) {
  if (demande === undefined || demande === null || String(demande).trim() === '') {
    return { password: uniquePassword() };
  }

  const code = String(demande).trim();
  if (code.length < 4) return { error: 'Code trop court (4 caractères minimum)' };
  if (code.length > 40) return { error: 'Code trop long (40 caractères max)' };

  const proprietaire = findUserByPassword(code);
  if (proprietaire && proprietaire !== utilisateurCourant) {
    return { error: `Ce code est déjà celui de ${proprietaire.name}` };
  }

  return { password: code };
}

function findUserByName(name) {
  const target = nameKey(name);
  if (!target) return null;
  for (const user of state.users.values()) {
    if (nameKey(user.name) === target) return user;
  }
  return null;
}

function createUser(name, password) {
  const clean = normalizeName(name);
  if (!clean) return { error: 'Nom vide' };
  if (clean.length > 40) return { error: 'Nom trop long (40 caractères max)' };
  if (findUserByName(clean)) return { error: 'Ce nom existe déjà' };

  const code = prepareUserPassword(password);
  if (code.error) return { error: code.error };

  const user = {
    id: generateUserId(),
    name: clean,
    password: code.password,   // c'est lui qui identifie l'invité
    totalAdded: 0,       // compteur cumulé, informatif
    resetAt: 0,          // réinitialisation admin : les chansons plus anciennes ne comptent plus
    notices: [],         // messages à afficher à l'invité (ex : téléchargement échoué)
    lastAddTime: 0,
    createdAt: Date.now()
  };
  state.users.set(user.id, user);
  return { user };
}

// ---- Appareils ----
// Un cookie longue durée reconnaît le navigateur d'un invité : en mode open
// party, il limite chaque appareil à un pseudo. Il fonctionne quel que soit
// le réseau (Wi-Fi, Docker, proxy, 4G), mais une fenêtre de navigation
// privée ou l'effacement des cookies le contourne.
const DEVICE_COOKIE = 'jukeboxDevice';
const DEVICE_COOKIE_TTL_MS = 30 * 24 * 60 * 60 * 1000;

function deviceIdFrom(req) {
  const match = String(req.headers.cookie || '')
    .match(new RegExp(`(?:^|;\\s*)${DEVICE_COOKIE}=([0-9a-f]{32})(?:;|$)`));
  return match ? match[1] : null;
}

// Associe l'appareil à l'invité (un code saisi remplace l'association)
function linkDevice(req, res, user) {
  const deviceId = deviceIdFrom(req) || crypto.randomBytes(16).toString('hex');
  state.devices.set(deviceId, user.id);
  res.cookie(DEVICE_COOKIE, deviceId, {
    maxAge: DEVICE_COOKIE_TTL_MS, httpOnly: true, sameSite: 'lax'
  });
}

// Etat renvoyé à la page invité (connexion, open party, synchronisation)
function guestView(user) {
  return {
    userId: user.id,
    name: user.name,
    canAdd: canUserAddSong(user),
    addedSongs: pendingSongs(user).length,
    maxSongs: userSongLimit(user),
    cooldownMinutes: CONFIG.cooldownMinutes,
    shortQueueSongs: CONFIG.shortQueueSongs,
    notices: activeNotices(user),
    // Ajout encore en cours : la page rechargée reprend l'attente
    addJob: user.addJob && user.addJob.state === 'pending' ? addJobView(user) : null
  };
}

function adminUserView(user) {
  const canAdd = canUserAddSong(user);   // purge aussi les chansons expirées
  return {
    id: user.id,
    name: user.name,
    password: user.password,   // l'organisateur doit pouvoir le redonner
    addedSongs: pendingSongs(user).length,
    totalAdded: user.totalAdded,
    maxSongs: userSongLimit(user),
    lastAddTime: user.lastAddTime,
    createdAt: user.createdAt,
    canAdd,
    waitSeconds: canAdd.waitSeconds || 0
  };
}

// Duree lisible : 45 s / 2 min 05 s
function formatDuration(seconds) {
  if (seconds < 60) return `${seconds} s`;
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m} min ${s.toString().padStart(2, '0')} s`;
}

// ---- Messages destinés à un invité ----
// Un invité ne regarde pas forcément sa page au moment où sa chanson échoue :
// on garde le message une demi-heure, sa page le récupère à sa prochaine
// synchronisation (toutes les 15 s).
const NOTICE_TTL_MS = 30 * 60 * 1000;

function addUserNotice(user, id, message) {
  const notices = (user.notices || []).filter(n => n.id !== id);
  notices.push({ id, message, at: Date.now() });
  user.notices = notices.slice(-5);
}

function activeNotices(user) {
  const cutoff = Date.now() - NOTICE_TTL_MS;
  user.notices = (user.notices || []).filter(n => n.at > cutoff);
  return user.notices;
}

// Rend à l'invité la place occupée par une chanson qui n'a jamais pu être
// jouée : compteur cumulé et cooldown (ce dernier suivait cet ajout, il n'a
// plus lieu d'être). Le quota se libère seul : la piste a quitté la file.
// À appeler après l'avoir retirée de la playlist.
function refundUserCredit(track, message) {
  const user = findUserById(track.addedById);
  if (!user) return null;

  user.totalAdded = Math.max(0, (user.totalAdded || 0) - 1);

  const restantes = pendingSongs(user);
  user.lastAddTime = restantes.length
    ? Math.max(...restantes.map(entry => entry.addedAt || 0))
    : 0;

  if (message) addUserNotice(user, track.id, message);
  return user;
}

// Pistes encore à venir : pas encore jouées, après le morceau courant.
// Celui-ci compte tant qu'il n'a pas démarré (première piste en attente
// du bouton lecture). Les pistes sautées avant le morceau courant ne
// repasseront pas d'elles-mêmes, elles sont ignorées.
function upcomingIndexes() {
  const indexes = [];
  const current = state.playlist[state.currentTrackIndex];
  const currentStarted = !current || current.played || state.isPlaying || state.playbackTime > 0;
  const from = state.currentTrackIndex + (currentStarted ? 1 : 0);
  for (let i = from; i < state.playlist.length; i++) {
    if (!state.playlist[i].played) indexes.push(i);
  }
  return indexes;
}

// Chansons de l'invité encore en attente : ce sont elles qui comptent dans
// le quota. Une chanson libère sa place dès qu'elle passe. Une
// réinitialisation par l'admin efface celles ajoutées avant.
function pendingSongs(user) {
  const depuis = user.resetAt || 0;
  return upcomingIndexes()
    .map(i => state.playlist[i])
    .filter(track => track.addedById === user.id && (track.addedAt || 0) > depuis);
}

// Rattrapage : un invité peut aller au-delà du max jusqu'au nombre de
// chansons à venir de l'invité qui en a le plus (l'admin n'est pas
// compté), sans dépasser QUOTA_CATCH_UP_FACTOR x max. Sa chanson tombe
// alors dans un tour qui existe déjà : la file ne s'allonge pas.
const QUOTA_CATCH_UP_FACTOR = 2;

function userSongLimit(user) {
  const base = CONFIG.maxSongsPerUser;
  if (base <= 0) return 0;   // ajouts fermés par l'organisateur

  const compte = new Map();
  for (const i of upcomingIndexes()) {
    const owner = state.playlist[i].addedById;
    if (owner && owner !== user.id && state.users.has(owner)) {
      compte.set(owner, (compte.get(owner) || 0) + 1);
    }
  }
  const plusLongue = Math.max(0, ...compte.values());
  return Math.min(base * QUOTA_CATCH_UP_FACTOR, Math.max(base, plusLongue));
}

// Durée max (invités) : seule une durée connue peut dépasser
function tooLong(duration) {
  return CONFIG.maxSongMinutes > 0 && Number(duration) > CONFIG.maxSongMinutes * 60;
}

function tooLongReason(title, duration) {
  return `« ${title} » dure ${formatDuration(Math.round(duration))}, `
    + `la limite est de ${formatDuration(Math.round(CONFIG.maxSongMinutes * 60))}`;
}

// File courte : moins de CONFIG.shortQueueSongs chansons à venir
function shortQueue() {
  return CONFIG.shortQueueSongs > 0 && upcomingIndexes().length < CONFIG.shortQueueSongs;
}

function canUserAddSong(user) {
  if (!user) return { allowed: false, reason: 'Utilisateur non autorisé', limit: 'unknown' };

  // File presque vide : on laisse ajouter, la musique ne doit pas s'arrêter
  if (shortQueue()) return { allowed: true, shortQueue: true };

  // Quota : nombre de chansons en attente
  if (pendingSongs(user).length >= userSongLimit(user)) {
    return {
      allowed: false,
      limit: 'quota',
      reason: CONFIG.maxSongsPerUser > 0
        ? 'Quota atteint : une place se libère dès que l\'une de vos chansons passe'
        : 'Ajouts fermés par l\'organisateur'
    };
  }

  // Cooldown : délai minimum entre deux chansons en attente. Un invité
  // qui n'a plus rien dans la file peut ajouter tout de suite.
  if (pendingSongs(user).length === 0) return { allowed: true };
  const cooldownMs = CONFIG.cooldownMinutes * 60 * 1000;
  const elapsed = Date.now() - user.lastAddTime;
  if (user.lastAddTime > 0 && elapsed < cooldownMs) {
    const waitSeconds = Math.ceil((cooldownMs - elapsed) / 1000);
    return {
      allowed: false,
      limit: 'cooldown',
      waitSeconds,
      reason: `Attendre encore ${formatDuration(waitSeconds)} avant d'ajouter une nouvelle chanson`
    };
  }

  return { allowed: true };
}

// Priorité : la chanson fait partie des CONFIG.priorityFirstSongs premières
// de la soirée de l'invité (toutes ses pistes encore dans la playlist,
// jouées ou à venir ; une chanson retirée ne compte pas).
function isPrioritySong(user) {
  if (CONFIG.priorityFirstSongs <= 0) return false;
  const dejaAjoutees = state.playlist.filter(t => t.addedById === user.id).length;
  return dejaAjoutees < CONFIG.priorityFirstSongs;
}

// Ordre par tours. Parmi les pistes à venir, la n-ième de chaque
// participant (chaque invité, et l'admin compté comme un participant)
// forme le tour n. Une nouvelle chanson au tour n se place avant la
// première piste à venir d'un tour supérieur, sinon à la fin. Une chanson
// prioritaire (voir isPrioritySong) passe aussi devant les pistes non
// prioritaires de son tour ; entre prioritaires, l'ordre d'arrivée.
// La prochaine piste à venir n'est jamais décalée : elle est annoncée et
// peut être en téléchargement. L'ordre en place (y compris un
// déplacement manuel) n'est jamais modifié.
function fairInsertIndex(userId, prioritaire) {
  const upcoming = upcomingIndexes();
  if (!upcoming.length) return state.playlist.length;

  const compte = new Map();
  const tours = upcoming.map((i) => {
    const owner = state.playlist[i].addedById || 'admin';
    const tour = (compte.get(owner) || 0) + 1;
    compte.set(owner, tour);
    return { tour, priority: Boolean(state.playlist[i].priority) };
  });
  const tourNouveau = (compte.get(userId) || 0) + 1;

  // Recherche à partir de la 2e piste à venir : la prochaine ne bouge pas
  const k = tours.findIndex(({ tour, priority }, j) => j > 0
    && (tour > tourNouveau || (prioritaire && tour === tourNouveau && !priority)));
  return k === -1 ? state.playlist.length : upcoming[k];
}

// ============= AUTH =============
function extractToken(req) {
  const header = req.headers.authorization || '';
  if (header.startsWith('Bearer ')) return header.slice(7);
  return req.headers['x-admin-token'] || req.query.token || '';
}

function requireAdmin(req, res, next) {
  const token = extractToken(req);
  if (token && state.adminTokens.has(token)) return next();
  return res.status(401).json({ error: 'Session admin invalide' });
}

// ============= NAVIDROME / SUBSONIC API =============
// Subsonic s'authentifie à chaque requête : un sel tiré au sort et le
// md5 du mot de passe salé. Les jetons n'expirent pas, on peut donc les
// coller dans une URL de flux ou de pochette.
function navidromeAuth() {
  const salt = crypto.randomBytes(8).toString('hex');
  const token = crypto.createHash('md5')
    .update(CONFIG.navidrome.password + salt)
    .digest('hex');

  return {
    u: CONFIG.navidrome.username,
    t: token,
    s: salt,
    v: '1.12.0',
    c: 'jukebox'
  };
}

// Appel d'une méthode de l'API. Lève une erreur parlante plutôt que de
// renvoyer un objet vide : l'organisateur doit savoir ce qui cloche.
async function navidromeCall(endpoint, params) {
  if (!CONFIG.navidrome.enabled) throw new Error('Navidrome est désactivé');

  const auth = navidromeAuth();
  const response = await axios.get(`${CONFIG.navidrome.url}/rest/${endpoint}`, {
    params: Object.assign({}, auth, params, { f: 'json' }),
    timeout: 15000
  });

  const body = response.data && response.data['subsonic-response'];
  if (!body) throw new Error('réponse Navidrome illisible');
  if (body.status === 'failed') {
    throw new Error((body.error && body.error.message) || 'Navidrome a refusé la requête');
  }

  return { body, auth };
}

// Fiche d'un morceau, telle que la manipule le jukebox
function navidromeSong(song, auth) {
  const jeton = new URLSearchParams(auth).toString();

  return {
    source: 'navidrome',
    id: song.id,
    title: song.title,
    artist: song.artist,
    album: song.album,
    duration: song.duration,
    coverArt: song.coverArt
      ? `${CONFIG.navidrome.url}/rest/getCoverArt?id=${song.coverArt}&${jeton}`
      : null,
    streamUrl: `${CONFIG.navidrome.url}/rest/stream?id=${song.id}&${jeton}`
  };
}

async function searchNavidrome(query) {
  if (!CONFIG.navidrome.enabled) return [];

  try {
    const { body, auth } = await navidromeCall('search3', { query });
    const songs = (body.searchResult3 && body.searchResult3.song) || [];
    return songs.map(song =>
      Object.assign(navidromeSong(song, auth), { metadata: song }));
  } catch (error) {
    console.error('Navidrome search error:', error.message);
    return [];
  }
}

// Playlists de la bibliothèque, pour le choix de la musique d'attente
async function navidromePlaylists() {
  const { body } = await navidromeCall('getPlaylists');
  const list = (body.playlists && body.playlists.playlist) || [];
  return list.map(p => ({
    id: String(p.id),
    name: p.name,
    songCount: p.songCount || 0,
    duration: p.duration || 0
  }));
}

// Contenu d'une playlist
async function navidromePlaylist(id) {
  const { body, auth } = await navidromeCall('getPlaylist', { id });
  if (!body.playlist) throw new Error('Playlist introuvable');

  return {
    name: body.playlist.name || 'Playlist',
    songs: (body.playlist.entry || []).map(song => navidromeSong(song, auth))
  };
}

// ============= SOULSEEK =============
// Recherche et téléchargement via sockseek. Les fichiers sont éphémères :
// téléchargés à l'ajout, supprimés dès la fin de leur lecture.

const SOULSEEK_DIR = path.resolve(CONFIG.soulseek.downloadDir);
// Marge de sécurité (ms) accordée au processus sockseek au-delà du délai
// de recherche configuré, avant de le tuer. Interne : n'affecte pas la
// barre de progression annoncée au client.
const SOULSEEK_PROCESS_OVERHEAD_MS = 20000;
const AUDIO_EXTENSIONS = ['.mp3', '.flac', '.m4a', '.aac', '.ogg', '.opus', '.wav', '.wma', '.webm', '.weba'];

// id -> { link, title, artist, ... } : résultats récents (Soulseek, YouTube
// Music, cache), pour retrouver le lien slsk:// ou l'identifiant YouTube à
// partir de l'identifiant court manipulé par les clients
const remoteResults = new Map();
// id -> { status, file, error, startedAt }
const downloads = new Map();

let searchTimestamps = [];
let downloadQueue = [];
let activeDownloads = 0;
let loggedSampleResult = false;
let loggedRawOutput = false;

function soulseekAvailable() {
  return CONFIG.soulseek.enabled && !!CONFIG.soulseek.version;
}

// Sources dont les morceaux sont téléchargés avant d'être joués
function isDownloadSource(source) {
  return source === 'soulseek' || source === 'youtube';
}

function sourceName(track) {
  return track && track.source === 'youtube' ? 'YouTube Music' : 'Soulseek';
}

// La piste peut-elle être téléchargée maintenant ?
function downloadPossible(track) {
  if (track.source === 'youtube') return youtubeAvailable() && !!track.youtubeId;
  return soulseekAvailable() && !!track.slskLink;
}

function remoteArgs() {
  return CONFIG.soulseek.remote ? ['--remote', CONFIG.soulseek.remote] : [];
}

function lastLine(text) {
  const lines = String(text || '').trim().split('\n').filter(Boolean);
  return lines.length ? lines[lines.length - 1] : '';
}

function runSockseek(args, timeout, signal) {
  return new Promise((resolve, reject) => {
    execFile(
      CONFIG.soulseek.sockseekPath,
      args,
      // `signal` permet d'arreter sockseek si le client annule sa recherche
      { timeout, maxBuffer: 16 * 1024 * 1024, signal },
      (error, stdout, stderr) => {
        // sockseek écrit parfois sur stderr tout en réussissant : on ne
        // considère l'échec que si rien d'exploitable n'est sorti.
        if (error && !String(stdout).trim()) {
          return reject(new Error(lastLine(stderr) || error.message || 'échec de sockseek'));
        }
        resolve(String(stdout));
      }
    );
  });
}

function detectSockseek() {
  return new Promise(resolve => {
    execFile(CONFIG.soulseek.sockseekPath, ['--version'], { timeout: 15000 },
      (error, stdout) => resolve(error ? null : (lastLine(stdout) || 'présent')));
  });
}

// ---- Démon sockseek ----
// Le démon garde la connexion Soulseek ouverte : sans lui, chaque recherche
// se reconnecte au réseau, ce qui prend des secondes. On le démarre donc avec
// le jukebox, sauf s'il tourne déjà (systemd, lancement manuel, autre machine).

let sockseekDaemon = null;

function parseRemote(remote) {
  try {
    const url = new URL(remote);
    return { host: url.hostname, port: parseInt(url.port, 10) || 5030 };
  } catch (error) {
    return null;
  }
}

// Le démon répond-il déjà ? Une simple connexion TCP suffit à le savoir.
function portOuvert(host, port, timeout = 1000) {
  return new Promise(resolve => {
    const socket = net.connect({ host, port });
    const fin = ouvert => { socket.destroy(); resolve(ouvert); };
    socket.setTimeout(timeout);
    socket.once('connect', () => fin(true));
    socket.once('timeout', () => fin(false));
    socket.once('error', () => fin(false));
  });
}

function journaliserSockseek(flux, prefixe) {
  let reste = '';
  flux.on('data', morceau => {
    const lignes = (reste + morceau).split('\n');
    reste = lignes.pop();
    for (const ligne of lignes) {
      if (ligne.trim()) console.log(`${prefixe} ${ligne.trim()}`);
    }
  });
}

// Numéro de version majeure de sockseek (0 si inconnue)
function sockseekMajor() {
  const match = String(CONFIG.soulseek.version || '').match(/(\d+)\.\d+/);
  return match ? Number(match[1]) : 0;
}

async function startSockseekDaemon() {
  if (!CONFIG.soulseek.autostart) return 'désactivé';
  if (!CONFIG.soulseek.remote) return 'autonome';   // pas de démon voulu

  const cible = parseRemote(CONFIG.soulseek.remote);
  if (!cible) return 'adresse invalide';

  const local = ['127.0.0.1', 'localhost', '::1', '0.0.0.0'].includes(cible.host);
  if (!local) return 'distant';                     // le démon tourne ailleurs

  if (await portOuvert(cible.host, cible.port)) return 'déjà lancé';

  const hote = cible.host === 'localhost' ? '127.0.0.1' : cible.host;
  const args = ['daemon', '--server-ip', hote, '--server-port', String(cible.port)];
  // Depuis la version 4, le démon refuse de démarrer sans mot de passe. Il
  // n'écoute que sur cette machine, l'accès libre convient (option inconnue en 3).
  if (sockseekMajor() >= 4) args.push('--no-auth');

  const enfant = spawn(
    CONFIG.soulseek.sockseekPath,
    args,
    { stdio: ['ignore', 'pipe', 'pipe'] }
  );

  sockseekDaemon = enfant;
  journaliserSockseek(enfant.stdout, 'sockseek :');
  journaliserSockseek(enfant.stderr, 'sockseek :');

  enfant.on('error', error => {
    console.error('sockseek : démarrage impossible —', error.message);
    if (sockseekDaemon === enfant) sockseekDaemon = null;
  });

  enfant.on('exit', code => {
    if (sockseekDaemon === enfant) {
      sockseekDaemon = null;
      console.error(`sockseek : le démon s'est arrêté (code ${code}).`
        + ' Les recherches Soulseek repassent en mode autonome, plus lent.');
    }
  });

  // On attend qu'il réponde avant de dire qu'il est prêt (20 s au plus)
  for (let essai = 0; essai < 40; essai++) {
    if (!sockseekDaemon) return null;               // mort-né
    if (await portOuvert(cible.host, cible.port)) return 'lancé';
    await new Promise(resolve => setTimeout(resolve, 500));
  }

  return null;
}

function stopSockseekDaemon() {
  const enfant = sockseekDaemon;
  if (!enfant) return;

  sockseekDaemon = null;   // l'arrêt est volontaire : pas de message d'alerte
  try { enfant.kill('SIGTERM'); } catch (error) { /* déjà parti */ }
}

// ---- Recherche ----

// Soulseek bannit temporairement au-delà d'un certain rythme de recherches
function searchAllowed() {
  const now = Date.now();
  searchTimestamps = searchTimestamps.filter(t => now - t < CONFIG.soulseek.searchRateWindowMs);
  return searchTimestamps.length < CONFIG.soulseek.searchRateLimit;
}

// sockseek peut sortir un tableau JSON, un objet, ou du JSON ligne par ligne
function parseSockseekJson(stdout) {
  const text = String(stdout).trim();
  if (!text) return [];

  try {
    const parsed = JSON.parse(text);
    if (Array.isArray(parsed)) return parsed;
    if (parsed && Array.isArray(parsed.results)) return parsed.results;
    if (parsed && typeof parsed === 'object') return [parsed];
  } catch (error) { /* on tente le mode ligne par ligne */ }

  const entries = [];
  for (const line of text.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed.startsWith('{') && !trimmed.startsWith('[')) continue;
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) entries.push(...parsed);
      else entries.push(parsed);
    } catch (error) { /* ligne non JSON : ignorée */ }
  }
  return entries;
}

function firstDefined() {
  for (const value of arguments) {
    if (value !== undefined && value !== null && value !== '') return value;
  }
  return undefined;
}

// Devine artiste et titre à partir du chemin partagé. Les partages Soulseek
// suivent souvent "Artiste/Album/03 - Titre.mp3" ou "Artiste - Titre.mp3".
const GENERIC_FOLDERS = new Set([
  'music', 'musique', 'shared', 'share', 'partage', 'downloads', 'complete',
  'mp3', 'flac', 'albums', 'media', 'audio', 'soulseek', 'documents'
]);

function guessMetadata(filePath) {
  const segments = String(filePath || '').split(/[\\/]+/).filter(Boolean);
  const base = segments.pop() || '';
  const name = base.replace(/\.[a-z0-9]{2,5}$/i, '');

  // Retire un éventuel numéro de piste en tête. On exige un séparateur
  // explicite, ou un zéro initial ("01 Titre") : sans cette prudence,
  // "99 Luftballons" perdrait son titre.
  const cleaned = name
    .replace(/^\s*\d{1,3}\s*[.\-_)]+\s*/, '')
    .replace(/^\s*0\d\s+/, '')
    .trim();
  const parts = cleaned.split(/\s+-\s+/);

  // "Artiste - Album - 05 - Titre" : le titre suit le numéro de piste
  const numero = parts.findIndex((part, i) => i > 0 && i < parts.length - 1
    && /^(?:(?:cd|disc|disque)?\s*-?\s*\d{1,2}|\d{1,2}-\d{1,2})$/i.test(part.trim()));
  if (numero > 0) {
    return { artist: parts[0].trim(), title: parts.slice(numero + 1).join(' - ').trim() };
  }

  if (parts.length >= 2) {
    return { artist: parts[0].trim(), title: parts.slice(1).join(' - ').trim() };
  }

  const title = cleaned || name;

  // Pas d'artiste dans le nom du fichier : on remonte dans l'arborescence
  for (let i = segments.length - 1; i >= 0 && i >= segments.length - 3; i--) {
    const folder = segments[i].trim();
    if (!folder || GENERIC_FOLDERS.has(folder.toLowerCase())) continue;

    // "Artiste - Album (2013)" -> "Artiste"
    const dash = folder.split(/\s+-\s+/);
    if (dash.length >= 2) return { artist: dash[0].trim(), title };

    // Dossier d'album : l'artiste est en général juste au-dessus
    const parent = segments[i - 1];
    if (parent && !GENERIC_FOLDERS.has(parent.trim().toLowerCase())) {
      return { artist: parent.trim(), title };
    }

    // Un seul dossier utile : c'est probablement l'artiste
    return { artist: folder, title };
  }

  return { artist: null, title };
}

// Lit une propriété quel que soit le style de nommage
function pick(obj) {
  if (!obj || typeof obj !== 'object') return undefined;
  for (let i = 1; i < arguments.length; i++) {
    const value = obj[arguments[i]];
    if (value !== undefined && value !== null && value !== '') return value;
  }
  return undefined;
}

// sockseek renvoie { User: { Username, UploadSpeed, HasFreeUploadSlot },
//                    File: { Filename, Length, Size, Bitrate } }
// On accepte aussi une forme à plat, au cas où le format évoluerait.
function normalizeSoulseekResult(entry) {
  if (!entry || typeof entry !== 'object') return null;

  const file = entry.File || entry.file || entry;
  const user = entry.User || entry.user || entry;

  const username = firstDefined(
    pick(user, 'Username', 'username', 'user', 'name'),
    pick(entry, 'username', 'user', 'uploader')
  );

  const filePath = firstDefined(
    pick(file, 'Filename', 'filename', 'FileName', 'Path', 'path', 'file', 'name'),
    pick(entry, 'path', 'filename', 'file', 'fullPath')
  );

  let link = firstDefined(
    pick(entry, 'link', 'slsk', 'slskLink', 'url'),
    pick(file, 'Link', 'link')
  );
  if (!link && username && filePath) {
    link = `slsk://${username}/${String(filePath).replace(/\\/g, '/')}`;
  }
  if (!link) return null;

  const guessed = guessMetadata(filePath || link);
  const title = firstDefined(pick(file, 'Title', 'title'), pick(entry, 'title', 'track'), guessed.title, 'Sans titre');
  const artist = firstDefined(pick(file, 'Artist', 'artist'), pick(entry, 'artist'), guessed.artist, username, 'Inconnu');

  const duration = Number(firstDefined(
    pick(file, 'Length', 'length', 'Duration', 'duration', 'seconds'), 0)) || 0;
  const bitrate = Number(firstDefined(
    pick(file, 'Bitrate', 'bitrate', 'BitRate'), 0)) || 0;
  const size = Number(firstDefined(
    pick(file, 'Size', 'size', 'FileSize'), 0)) || 0;
  const uploadSpeed = Number(firstDefined(
    pick(user, 'UploadSpeed', 'uploadSpeed', 'speed'), 0)) || 0;

  const freeSlotRaw = firstDefined(
    pick(user, 'HasFreeUploadSlot', 'hasFreeUploadSlot', 'freeUploadSlot', 'FreeUploadSlot'));
  const freeSlot = freeSlotRaw === undefined ? true : Boolean(freeSlotRaw);

  return {
    source: 'soulseek',
    id: crypto.createHash('sha1').update(String(link)).digest('hex').slice(0, 12),
    title: String(title),
    artist: String(artist),
    duration,
    coverArt: null,
    bitrate,
    size,
    format: (String(filePath || '').match(/\.([a-z0-9]{2,5})$/i) || [, ''])[1].toLowerCase(),
    username: username ? String(username) : null,
    uploadSpeed,
    freeSlot,
    slskLink: String(link)
  };
}

// sockseek interprète "Artiste - Titre" comme une recherche de morceau, mais
// une requête sans tiret comme une recherche d'ALBUM : il renvoie alors des
// dossiers, inutilisables pour un jukebox. La syntaxe structurée "title=..."
// force la recherche de morceau.
function soulseekQuery(query) {
  const clean = String(query).trim();

  if (/\s+-\s+/.test(clean)) return clean;   // "Artiste - Titre" : tel quel

  // Les propriétés sont séparées par des virgules : on neutralise , et =
  return 'title=' + clean.replace(/[,=]/g, ' ').replace(/\s+/g, ' ').trim();
}

async function searchSoulseek(query, signal) {
  if (!soulseekAvailable()) return [];

  if (!searchAllowed()) {
    console.warn('Soulseek : limite de recherches atteinte, requête refusée');
    return [];
  }
  searchTimestamps.push(Date.now());

  const sent = soulseekQuery(query);

  try {
    const stdout = await runSockseek(
      [sent, '--print', 'json-all',
       '--search-timeout', String(CONFIG.soulseek.searchTimeMs)]
        // Fichiers réservés aux amis de leur propriétaire : refusés au téléchargement
        .concat(sockseekMajor() >= 4 ? ['--exclude-locked'] : [])
        .concat(remoteArgs()),
      // Marge de sécurité interne pour le processus (démarrage, parsing…),
      // au-delà du délai de recherche lui-même. Purement technique : elle
      // n'est jamais montrée à l'invité (cf. searchMaxDurationMs).
      CONFIG.soulseek.searchTimeMs + SOULSEEK_PROCESS_OVERHEAD_MS,
      signal
    );

    const entries = parseSockseekJson(stdout);

    // Le format exact de sockseek peut évoluer : on garde une trace du
    // premier résultat pour pouvoir corriger la correspondance des champs.
    if (!loggedSampleResult && entries.length) {
      loggedSampleResult = true;
      console.log('Soulseek : exemple de résultat brut →',
        JSON.stringify(entries[0]).slice(0, 500));
    }

    if (!entries.length) {
      console.log(`Soulseek : aucun résultat pour « ${sent} »`);

      // Sortie non vide mais illisible : la montrer est le seul moyen de
      // corriger la correspondance des champs.
      const raw = String(stdout).trim();
      if (raw && !loggedRawOutput) {
        loggedRawOutput = true;
        console.log('Soulseek : sortie non reconnue →', raw.slice(0, 800));
      }
    }

    const results = [];
    const seen = new Set();

    for (const entry of entries) {
      const normalized = normalizeSoulseekResult(entry);
      if (!normalized || seen.has(normalized.id)) continue;
      if (normalized.format && !AUDIO_EXTENSIONS.includes('.' + normalized.format)) continue;

      seen.add(normalized.id);
      results.push(normalized);
    }

    // sockseek trie déjà selon ses préférences (format, débit...). On se
    // contente de remonter les pairs ayant un créneau d'envoi libre : sans
    // cela, le téléchargement reste en file d'attente chez l'autre.
    results.sort((a, b) => (a.freeSlot === b.freeSlot) ? 0 : (a.freeSlot ? -1 : 1));

    const selected = results.slice(0, CONFIG.soulseek.maxResults);
    // On retient plus de résultats qu'on n'en montre : ils servent de source
    // de rechange si le téléchargement choisi échoue
    for (const track of results.slice(0, Math.max(100, selected.length))) {
      remoteResults.set(track.id, track);
    }

    return selected;
  } catch (error) {
    if (signal && signal.aborted) {
      console.log('Soulseek : recherche annulée par le client');
      return [];
    }
    console.error('Soulseek search error:', explainSockseekError(error.message));
    return [];
  }
}

// Transforme les erreurs sockseek courantes en conseil actionnable
function explainSockseekError(message) {
  const text = String(message || '');

  if (/not configured for Soulseek login|Configure username\/password/i.test(text)) {
    return text +
      "\n  → Le démon sockseek n'a pas d'identifiants Soulseek." +
      '\n     Ajoutez dans ~/.config/sockseek/sockseek.conf :' +
      '\n       username = votre-pseudo' +
      '\n       password = votre-mot-de-passe' +
      '\n     puis redémarrez le démon (sockseek daemon).';
  }

  if (/connection refused|ECONNREFUSED|could not connect/i.test(text)) {
    return text +
      `\n  → Démon injoignable sur ${CONFIG.soulseek.remote}.` +
      '\n     Lancez-le (sockseek daemon --server-port 5030),' +
      '\n     ou videz SOCKSEEK_REMOTE dans .env pour le mode autonome.';
  }

  if (/banned|too many searches|rate/i.test(text)) {
    return text +
      '\n  → Soulseek limite le rythme des recherches (bannissement ~30 min).' +
      '\n     Baissez SOULSEEK_RATE_LIMIT dans le .env.';
  }

  return text;
}

// ============= YOUTUBE MUSIC =============
// Recherche : API interne du site YouTube Music, deux requêtes en parallèle
// (avec et sans filtre). Titre, artiste, album, durée et pochette. Si elles échouent (format
// changé, refus), recherche YouTube classique via yt-dlp, moins précise
// (l'artiste est la chaîne). Téléchargement : yt-dlp, par identifiant.

const YTM_SEARCH_URL = 'https://music.youtube.com/youtubei/v1/search?prettyPrint=false';
// Client « web » de YouTube Music ; une version ancienne reste acceptée
const YTM_CLIENT = { clientName: 'WEB_REMIX', clientVersion: '1.20250101.01.00', hl: 'en', gl: 'US' };
// Filtre « Songs » du site : ni vidéos, ni albums, ni artistes
const YTM_SONGS_FILTER = 'EgWKAQIIAWoMEA4QChADEAQQCRAF';
const YTM_HEADERS = {
  'Content-Type': 'application/json',
  'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36',
  Origin: 'https://music.youtube.com',
  Referer: 'https://music.youtube.com/'
};
const YOUTUBE_ID = /^[A-Za-z0-9_-]{11}$/;

function youtubeAvailable() {
  return CONFIG.youtube.enabled && !!CONFIG.youtube.version;
}

// yt-dlp écrit ses avertissements sur stderr : on garde la ligne ERROR
function ytDlpError(stderr) {
  const lines = String(stderr || '').trim().split('\n').filter(Boolean);
  const error = lines.reverse().find(line => /^ERROR:/.test(line));
  return (error || lines[0] || '').replace(/^ERROR:\s*/, '');
}

function runYtDlp(args, timeout, signal) {
  const runtime = CONFIG.youtube.jsRuntime ? ['--js-runtimes', CONFIG.youtube.jsRuntime] : [];
  return new Promise((resolve, reject) => {
    execFile(
      CONFIG.youtube.ytdlpPath,
      runtime.concat(args),
      { timeout, maxBuffer: 16 * 1024 * 1024, signal },
      (error, stdout, stderr) => {
        if (error) return reject(new Error(ytDlpError(stderr) || error.message || 'échec de yt-dlp'));
        resolve(String(stdout));
      }
    );
  });
}

function detectYtDlp() {
  return new Promise(resolve => {
    execFile(CONFIG.youtube.ytdlpPath, ['--version'], { timeout: 15000 },
      (error, stdout) => resolve(error ? null : (lastLine(stdout) || 'présent')));
  });
}

const runsText = text => ((text && text.runs) || []).map(run => run.text || '').join('');

// "3:45" ou "1:02:03" -> secondes ; 0 si ce n'est pas une durée
function durationSeconds(text) {
  const clean = String(text || '').trim();
  if (!/^\d+(:\d{1,2}){1,2}$/.test(clean)) return 0;
  return clean.split(':').reduce((total, part) => total * 60 + Number(part), 0);
}

// Toutes les lignes de résultat, où qu'elles soient dans la réponse : la
// structure exacte change d'une version du site à l'autre.
function collectRenderers(node, key, found = []) {
  if (!node || typeof node !== 'object') return found;
  if (Array.isArray(node)) {
    for (const item of node) collectRenderers(item, key, found);
    return found;
  }
  for (const [name, value] of Object.entries(node)) {
    if (name === key) found.push(value);
    else collectRenderers(value, key, found);
  }
  return found;
}

// Pochette en grand : les adresses de YouTube Music portent leur taille
function largeThumbnail(url, videoId) {
  if (url && /googleusercontent\.com|ggpht\.com/.test(url)) {
    return url.replace(/=w\d+-h\d+/, '=w544-h544');
  }
  return `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
}

function youtubeTrack({ videoId, title, artist, album, duration, thumbnail }) {
  const cover = largeThumbnail(thumbnail, videoId);
  return {
    source: 'youtube',
    id: videoId,
    title: String(title),
    artist: String(artist || 'Inconnu'),
    album: album || null,
    duration: duration || 0,
    coverArt: cover,
    coverUrl: cover,        // pochette d'origine, si la copie locale disparaît
    youtubeId: videoId
  };
}

// Une ligne de résultat YouTube Music -> piste, ou null
function youtubeMusicEntry(renderer) {
  const columns = (renderer.flexColumns || []).map(column =>
    (column.musicResponsiveListItemFlexColumnRenderer || {}).text || {});

  const firstRun = ((columns[0] || {}).runs || [])[0] || {};
  const videoId = (renderer.playlistItemData && renderer.playlistItemData.videoId)
    || ((firstRun.navigationEndpoint || {}).watchEndpoint || {}).videoId;
  const title = runsText(columns[0]).trim();
  if (!videoId || !YOUTUBE_ID.test(videoId) || !title) return null;

  // Deuxième colonne : « Artiste • Album • 3:45 », chaque élément lié à sa page
  const artists = [];
  let album = null;
  let duration = 0;
  for (const run of (columns[1] || {}).runs || []) {
    const text = String(run.text || '').trim();
    const browse = (run.navigationEndpoint || {}).browseEndpoint || {};
    const pageType = String((((browse.browseEndpointContextSupportedConfigs || {})
      .browseEndpointContextMusicConfig) || {}).pageType || '');

    if (/ARTIST|USER_CHANNEL/.test(pageType)) artists.push(text);
    else if (/ALBUM/.test(pageType)) album = text;
    else if (durationSeconds(text)) duration = durationSeconds(text);
  }

  // Artiste sans lien : premier segment qui n'est ni un type ni une durée
  if (!artists.length) {
    const plain = runsText(columns[1]).split(' • ').map(part => part.trim())
      .find(part => part && !durationSeconds(part) && !/^(song|video|single|ep|album)$/i.test(part));
    if (plain) artists.push(plain);
  }

  // Selon la mise en page, la durée est dans une colonne fixe
  if (!duration) {
    for (const column of renderer.fixedColumns || []) {
      duration = durationSeconds(runsText((column.musicResponsiveListItemFixedColumnRenderer || {}).text));
      if (duration) break;
    }
  }

  const thumbnails = (((renderer.thumbnail || {}).musicThumbnailRenderer || {}).thumbnail || {}).thumbnails || [];
  const thumbnail = thumbnails.length ? thumbnails[thumbnails.length - 1].url : null;

  return youtubeTrack({ videoId, title, artist: artists.join(', '), album, duration, thumbnail });
}

// Réponse brute de YouTube Music. `params` : filtre du site, facultatif.
async function youtubeMusicRequest(query, params, signal) {
  const response = await axios.post(YTM_SEARCH_URL,
    { context: { client: YTM_CLIENT }, query, params },
    { headers: YTM_HEADERS, timeout: CONFIG.youtube.searchTimeoutMs, signal });
  return response.data;
}

// Recherche avec le filtre « Songs » : durée et album connus
async function searchYoutubeMusic(query, signal) {
  const data = await youtubeMusicRequest(query, YTM_SONGS_FILTER, signal);
  return collectRenderers(data, 'musicResponsiveListItemRenderer')
    .map(youtubeMusicEntry)
    .filter(Boolean);
}

// Meilleur résultat, présenté à part par le site : remis au format d'une ligne
function cardAsRow(card) {
  const watch = collectRenderers(card.title, 'watchEndpoint')[0] || {};
  const column = text => ({ musicResponsiveListItemFlexColumnRenderer: { text } });
  return {
    playlistItemData: { videoId: watch.videoId },
    flexColumns: [column(card.title), column(card.subtitle)],
    thumbnail: card.thumbnail
  };
}

// Tous les mots cherchés sont-ils dans l'artiste ou le titre ?
function matchesQuery(track, query) {
  const mots = netCache(query).split(' ').filter(Boolean);
  const texte = netCache(`${track.artist} ${track.title}`);
  return mots.length > 0 && mots.every(mot => texte.includes(mot));
}

// Recherche sans filtre, comme la recherche par défaut du site. Sont gardées
// les chansons (« Song • Artiste ») et les vidéos officielles, publiées par
// l'artiste : selon l'adresse du serveur, YouTube Music cache les chansons et
// ne montre que ces vidéos. Le reste (vidéos d'internautes, podcasts...) est
// écarté, comme les titres sans rapport avec la recherche. La durée manque
// souvent : elle est alors vérifiée après le téléchargement.
async function searchYoutubeMusicUnfiltered(query, signal) {
  const data = await youtubeMusicRequest(query, undefined, signal);
  const chansons = [];
  const videos = [];

  const rows = collectRenderers(data, 'musicCardShelfRenderer').map(cardAsRow)
    .concat(collectRenderers(data, 'musicResponsiveListItemRenderer'));
  for (const row of rows) {
    const details = (((row.flexColumns || [])[1] || {}).musicResponsiveListItemFlexColumnRenderer || {}).text;
    const type = runsText(details).split(' • ')[0].trim().toLowerCase();
    const officielle = collectRenderers(details, 'pageType').some(page => /ARTIST/.test(page));
    if (type !== 'song' && !(type === 'video' && officielle)) continue;
    const track = youtubeMusicEntry(row);
    if (track) (type === 'song' ? chansons : videos).push(track);
  }

  // Une chanson passe avant la vidéo du même titre, qui est alors inutile
  const connues = new Set(chansons.map(cleCache));
  const tracks = chansons.concat(videos.filter(track => !connues.has(cleCache(track))));
  const trouves = tracks.filter(track => matchesQuery(track, query));
  // Recherche mal orthographiée : on se fie au premier choix du site
  return trouves.length ? trouves : tracks.slice(0, 1);
}

// Les deux recherches en parallèle : la réponse filtrée omet parfois la
// chanson d'origine. Résultats alternés, en commençant par la réponse dont le
// premier titre correspond à la recherche. Une seule réponse suffit.
async function searchYoutubeMusicCombined(query, signal) {
  const [filtree, libre] = await Promise.allSettled([
    searchYoutubeMusic(query, signal),
    searchYoutubeMusicUnfiltered(query, signal)
  ]);
  if (filtree.status === 'rejected' && libre.status === 'rejected') throw filtree.reason;
  for (const [nom, reponse] of [['avec filtre', filtree], ['sans filtre', libre]]) {
    if (reponse.status === 'rejected' && !(signal && signal.aborted)) {
      console.error(`YouTube Music : recherche ${nom} impossible —`, reponse.reason.message);
    }
  }

  const principaux = filtree.value || [];
  // Déjà dans la réponse filtrée : cette version-là est plus complète (durée, album)
  const ids = new Set(principaux.map(track => track.id));
  const titres = new Set(principaux.map(cleCache));
  const ajoutes = (libre.value || []).filter(track => !ids.has(track.id) && !titres.has(cleCache(track)));

  const premier = liste => (liste.length ? `« ${liste[0].artist} - ${liste[0].title} »` : 'aucun');
  console.log(`YouTube Music : avec filtre ${principaux.length} (1er : ${premier(principaux)}), `
    + `ajoutés sans filtre ${ajoutes.length} (1er : ${premier(ajoutes)})`);

  const ajoutesDabord = ajoutes.length > 0 && matchesQuery(ajoutes[0], query)
    && !(principaux.length > 0 && matchesQuery(principaux[0], query));
  const [a, b] = ajoutesDabord ? [ajoutes, principaux] : [principaux, ajoutes];
  const results = [];
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    if (a[i]) results.push(a[i]);
    if (b[i]) results.push(b[i]);
  }
  return results;
}

// Repli : recherche YouTube classique, l'artiste est le nom de la chaîne
// (« Artiste - Topic » pour les chaînes générées par YouTube Music)
async function searchYoutubeVideos(query, signal) {
  const stdout = await runYtDlp(
    ['--flat-playlist', '--dump-single-json', '--no-warnings',
     `ytsearch${CONFIG.youtube.maxResults}:${query}`],
    CONFIG.youtube.searchTimeoutMs, signal);

  const data = JSON.parse(stdout);
  return (data.entries || [])
    .filter(entry => entry && YOUTUBE_ID.test(String(entry.id || '')) && entry.title)
    .map(entry => youtubeTrack({
      videoId: entry.id,
      title: entry.title,
      artist: String(entry.channel || entry.uploader || '').replace(/\s+-\s+Topic$/i, ''),
      duration: Math.round(entry.duration || 0),
      thumbnail: null
    }));
}

async function searchYoutube(query, signal) {
  if (!youtubeAvailable()) return [];
  const aborted = () => Boolean(signal && signal.aborted);
  let results = [];

  try {
    results = await searchYoutubeMusicCombined(query, signal);
  } catch (error) {
    if (aborted()) return [];
    console.error('YouTube Music : recherche impossible —', error.message,
      '→ repli sur la recherche YouTube (yt-dlp)');
  }

  if (!results.length && !aborted()) {
    try {
      results = await searchYoutubeVideos(query, signal);
    } catch (error) {
      if (!aborted()) console.error('YouTube : recherche yt-dlp impossible —', error.message);
      return [];
    }
  }

  // Un même titre peut apparaître dans plusieurs rubriques de la réponse
  const seen = new Set();
  const selected = results
    .filter(track => !seen.has(track.id) && seen.add(track.id))
    .slice(0, CONFIG.youtube.maxResults);

  for (const track of selected) remoteResults.set(track.id, track);
  console.log(`YouTube Music : ${selected.length} résultat(s) pour « ${query} »`);
  return selected;
}

async function downloadYoutube(track, dir) {
  if (!YOUTUBE_ID.test(String(track.youtubeId || ''))) throw new Error('identifiant YouTube invalide');

  await runYtDlp([
    '--no-playlist', '--no-progress', '--no-warnings', '--no-mtime',
    '-f', CONFIG.youtube.format,
    '-o', path.join(dir, '%(id)s.%(ext)s'),
    `https://www.youtube.com/watch?v=${track.youtubeId}`
  ], CONFIG.youtube.downloadTimeoutMs);
}

// Les fichiers YouTube n'ont pas de pochette intégrée : on enregistre la
// vignette à côté, pour le cache et pour la couleur de l'écran de lecture
// (une image d'une autre origine y est illisible).
async function saveYoutubeCover(track, entry, dir) {
  const url = track.coverUrl || track.coverArt;
  if (!/^https:\/\//.test(String(url || ''))) return;

  try {
    const response = await axios.get(url, { responseType: 'arraybuffer', timeout: 15000 });
    const type = String(response.headers['content-type'] || '').split(';')[0].toLowerCase();
    const target = path.join(dir, 'cover' + (COVER_EXTENSIONS[type] || '.jpg'));
    fs.writeFileSync(target, Buffer.from(response.data));
    entry.cover = target;
    track.coverArt = `/api/cover/soulseek/${track.id}`;
  } catch (error) {
    console.error(`Pochette YouTube : téléchargement impossible — ${error.message}`);
  }
}

// ---- Métadonnées et pochette embarquées ----
// Une fois le fichier là, ses tags valent mieux que ce qu'on avait deviné
// du nom de fichier : titre, artiste, et surtout la pochette.
const COVER_EXTENSIONS = {
  'image/jpeg': '.jpg', 'image/jpg': '.jpg', 'image/png': '.png',
  'image/webp': '.webp', 'image/gif': '.gif'
};

async function readEmbeddedMetadata(file) {
  // music-metadata est en ESM : import dynamique depuis ce module CommonJS
  const mm = await import('music-metadata');
  const parsed = await mm.parseFile(file, { duration: false, skipPostHeaders: true });
  return parsed;
}

// Extrait la pochette à côté du fichier audio, renvoie son chemin ou null
async function extractCover(parsed, dir) {
  const pictures = (parsed.common && parsed.common.picture) || [];
  if (!pictures.length) return null;

  const picture = pictures[0];
  const extension = COVER_EXTENSIONS[String(picture.format || '').toLowerCase()] || '.jpg';
  const target = path.join(dir, 'cover' + extension);

  fs.writeFileSync(target, Buffer.from(picture.data));
  return target;
}

// ---- Doublons ----
// Deux invités peuvent demander le même morceau sans le savoir, et la même
// chanson se retrouve rarement sous un identifiant identique (Navidrome d'un
// côté, plusieurs pairs Soulseek de l'autre). On compare donc aussi artiste et
// titre, en ignorant casse, accents, ponctuation et mentions entre
// parenthèses : « Bohemian Rhapsody (Remastered 2011) » et « Bohemian
// Rhapsody » sont le même morceau pour une soirée.
function titleKey(title) {
  return String(title == null ? '' : title)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\([^)]*\)|\[[^\]]*\]/g, ' ')   // (remastered), [live]...
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function trackKey(track) {
  return `${titleKey(track && track.artist)}|${titleKey(track && track.title)}`;
}

// Renvoie la piste déjà présente dans la playlist, ou null
function findPlaylistDuplicate(song) {
  if (!song) return null;
  const cle = trackKey(song);

  return state.playlist.find(track =>
    (track.source === song.source && track.id === song.id)
    || (cle !== '|' && trackKey(track) === cle)
  ) || null;
}

// ---- Téléchargement ----

function downloadStatus(id) {
  const entry = downloads.get(id);
  return entry ? entry.status : 'absent';
}

function findAudioFile(dir) {
  let best = null;

  const walk = (current) => {
    let items = [];
    try { items = fs.readdirSync(current, { withFileTypes: true }); } catch (e) { return; }

    for (const item of items) {
      const full = path.join(current, item.name);
      if (item.isDirectory()) { walk(full); continue; }

      const ext = path.extname(item.name).toLowerCase();
      if (!AUDIO_EXTENSIONS.includes(ext)) continue;

      let size = 0;
      try { size = fs.statSync(full).size; } catch (e) { continue; }
      if (!best || size > best.size) best = { file: full, size };
    }
  };

  walk(dir);
  return best ? best.file : null;
}

// suivi (facultatif) : { onStep(etape), onDone(erreur | null) }, pour un
// ajout d'invité qui attend la fin du téléchargement.
function queueDownload(track, suivi) {
  const fini = erreur => { if (suivi) suivi.onDone(erreur); };
  if (downloads.has(track.id)) return fini(null);
  if (servirDepuisCache(track)) return fini(null);   // deja joue : pas de telechargement
  if (!downloadPossible(track)) return fini(new Error('source indisponible'));

  downloads.set(track.id, { status: 'pending', file: null, error: null, startedAt: Date.now(), suivi });
  downloadQueue.push(track);
  pumpDownloads();
}

function pumpDownloads() {
  while (activeDownloads < CONFIG.soulseek.maxConcurrentDownloads && downloadQueue.length) {
    const track = downloadQueue.shift();
    activeDownloads++;
    runDownload(track).finally(() => {
      activeDownloads--;
      pumpDownloads();
    });
  }
}

// ---- Essais successifs ----
const RETRY_DELAY_MS = 3000;          // avant le 2e essai du même fichier
const LAST_RETRY_DELAY_MS = 30000;    // avant le dernier, si le serveur Soulseek tardait
// Le propriétaire a répondu non : redemander le même fichier ne sert à rien
const PEER_REFUSAL = /refused the download|transfer rejected|not shared/i;
// Le serveur Soulseek n'a pas donné l'adresse de l'utilisateur. Souvent
// passager : il répond de nouveau un peu plus tard.
const SERVER_TOO_SLOW = /wait timed out after \d+ milliseconds/i;
const SAME_DURATION_TOLERANCE = 3;    // secondes d'écart admises entre deux copies

function plainText(text) {
  return String(text == null ? '' : text).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

// Mentions entre parenthèses qui ne changent pas l'enregistrement. Toutes
// les autres (remix, live, edit, sped up...) restent dans le titre comparé.
const HARMLESS_MENTION = new RegExp('^(?:(?:official|officiel|music|audio|video|clip|lyrics?'
  + '|visuali[sz]er|explicit|album|version|original|hd|hq|4k|remaster(?:ed)?|\\d{4})\\s*)+$');
const FEATURING = /\s*[([]?\s*\b(?:feat|ft|featuring)\b\.?\s+([^()[\]]*?)(?=\s+-\s|[()[\]]|$)[)\]]?/g;

function exactTitle(title) {
  return plainText(title)
    .replace(FEATURING, ' ')
    .replace(/[([]([^)\]]*)[)\]]/g, (_, mention) => (HARMLESS_MENTION.test(mention.trim()) ? ' ' : ` ${mention} `))
    .replace(/\s-\s(?:\d{4}\s+)?remaster(?:ed)?(?:\s+\d{4})?(?:\s+version)?\s*$/, ' ')
    .replace(/&/g, ' and ')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

// Tous les interprètes, invités compris : « Levitating » et « Levitating
// (feat. DaBaby) » sont deux enregistrements différents.
function performers(track) {
  const invites = [...plainText(track.title).matchAll(FEATURING)].map(m => m[1]);
  return [track.artist, ...invites].map(plainText).join(',')
    .split(/[,;&/]|\b(?:feat|ft|featuring|vs|and|et|with|x)\b\.?/)
    .map(nom => nom.replace(/[^\p{L}\p{N}]+/gu, ' ').trim())
    .filter(Boolean)
    .filter((nom, i, tous) => tous.indexOf(nom) === i)
    .sort().join('|');
}

// Indices de version cherchés aussi dans l'album et le chemin du fichier
function versionMarks(track) {
  const texte = plainText([track.title, track.album, track.slskLink].join(' '));
  const marques = texte.match(new RegExp('(?<![a-z])(?:remix|rmx|mashup|bootleg|live|unplugged|acoustic|acoustique'
    + '|karaoke|instrumental|tribute|covers?|demo|sped up|slowed|nightcore|extended|radio edit)(?![a-z])', 'g')) || [];
  return [...new Set(marques.map(m => m.replace(/^covers$/, 'cover')))].sort().join('|');
}

// Même enregistrement ? Titre complet, interprètes, version et durée doivent
// tous concorder. Dans le doute (durée ou artiste inconnus) : non.
function isSameRecording(a, b) {
  const titre = exactTitle(a.title);
  const artistes = performers(a);
  return Boolean(titre && artistes)
    && titre === exactTitle(b.title)
    && artistes === performers(b)
    && versionMarks(a) === versionMarks(b)
    && a.duration > 0 && b.duration > 0
    && Math.abs(a.duration - b.duration) <= SAME_DURATION_TOLERANCE;
}

// La même chanson chez un autre utilisateur, parmi les résultats déjà reçus
function otherSoulseekSource(track) {
  return [...remoteResults.values()]
    .filter(r => r.source === 'soulseek' && !r.cached && r.slskLink
      && r.username !== track.username && isSameRecording(track, r))
    .sort((a, b) => (b.freeSlot - a.freeSlot) || (b.uploadSpeed - a.uploadSpeed))[0] || null;
}

// La même chanson sur YouTube Music. Uniquement le catalogue « Songs » : la
// recherche YouTube classique donne la chaîne à la place de l'artiste.
async function youtubeSource(track) {
  if (!youtubeAvailable()) return null;
  try {
    const query = `${track.artist} ${track.title}`;
    const trouve = (await searchYoutubeMusic(query)).find(r => isSameRecording(track, r)) || null;
    if (!trouve) console.log(`YouTube Music : pas de correspondance exacte pour "${track.artist} - ${track.title}"`);
    return trouve;
  } catch (error) {
    console.error('YouTube Music : recherche de secours impossible,', error.message);
    return null;
  }
}

// Téléchargement Soulseek. sockseek se termine sans erreur franche même
// quand rien n'est arrivé : la cause est relevée dans sa sortie.
function downloadSoulseek(link, dir) {
  // sockseek décode le lien : sans cela, un « + » deviendrait une espace
  const lien = 'slsk://' + String(link).replace(/^slsk:\/\//i, '').split('/').map(encodeURIComponent).join('/');
  const args = [lien, '-p', dir].concat(remoteArgs());
  // sockseek 4 garde un simple fichier en attente tant que son propriétaire
  // est injoignable. En mode morceau il échoue tout de suite ; les nouveaux
  // essais sont faits par fetchAudio.
  if (sockseekMajor() >= 4) args.push('--song', '--unknown-error-retries', '0');

  return new Promise((resolve, reject) => {
    const enfant = execFile(
      CONFIG.soulseek.sockseekPath,
      args,
      { timeout: CONFIG.soulseek.downloadTimeoutMs, maxBuffer: 16 * 1024 * 1024 },
      (error, stdout, stderr) => {
        if (findAudioFile(dir)) return resolve();
        if (error && error.killed) {
          return reject(new Error(`délai de ${CONFIG.soulseek.downloadTimeoutMs / 1000} s dépassé`));
        }
        const cause = `${stdout}\n${stderr}`.split('\n').map(ligne => ligne.trim())
          .filter(ligne => /error|timed out|offline|rejected|refused|not configured/i.test(ligne)).pop();
        reject(new Error(cause || (error && error.message) || 'aucun fichier audio téléchargé'));
      }
    );
    // S'il ignore la demande d'arrêt à la fin du délai, on ne l'attend pas
    const garde = setTimeout(() => enfant.kill('SIGKILL'), CONFIG.soulseek.downloadTimeoutMs + 5000);
    enfant.once('exit', () => clearTimeout(garde));
  });
}

// Récupère le fichier : même source, 2e essai, autre utilisateur Soulseek
// (une fois), YouTube Music, puis un dernier essai si le serveur tardait. Si une autre source a servi, la piste en
// prend les références et garde son identifiant. Lève la dernière erreur.
async function fetchAudio(track, dir, encoreVoulu, onStep) {
  let derniereErreur = null;
  let numero = 0;

  // Un sous-dossier par essai : un transfert abandonné peut encore écrire
  const essayer = async (source, etape) => {
    if (!encoreVoulu()) return null;
    onStep(etape);
    const cible = path.join(dir, String(++numero));
    fs.mkdirSync(cible, { recursive: true });
    try {
      if (source.source === 'youtube') await downloadYoutube(source, cible);
      else await downloadSoulseek(source.slskLink, cible);
      const file = findAudioFile(cible);
      if (!file) throw new Error('aucun fichier audio téléchargé');
      return file;
    } catch (error) {
      derniereErreur = error;
      console.error(`${sourceName(source)} : essai ${numero} raté pour "${track.title}" (${explainSockseekError(error.message)})`);
      return null;
    }
  };

  const attendre = ms => new Promise(resolve => setTimeout(resolve, ms));
  const debut = Date.now();
  let file = await essayer(track, 'downloading');
  const premiereErreur = derniereErreur ? derniereErreur.message : '';

  // Pair trop lent (tout le délai consommé) : insister ferait attendre pour rien
  const delai = track.source === 'youtube' ? CONFIG.youtube.downloadTimeoutMs : CONFIG.soulseek.downloadTimeoutMs;
  if (!file && Date.now() - debut < delai * 0.9 && !PEER_REFUSAL.test(premiereErreur) && encoreVoulu()) {
    onStep('retry');
    await attendre(RETRY_DELAY_MS);
    file = await essayer(track, 'retry');
  }

  if (!file && track.source === 'soulseek' && encoreVoulu()) {
    const original = { ...track };   // la comparaison se fait toujours avec le choix de l'invité

    const autre = otherSoulseekSource(original);
    if (autre) {
      file = await essayer(autre, 'otherUser');
      if (file) Object.assign(track, { slskLink: autre.slskLink, username: autre.username });
    }

    if (!file && encoreVoulu()) {
      onStep('youtube');
      const video = await youtubeSource(original);
      if (video) {
        file = await essayer(video, 'youtube');
        if (file) {
          Object.assign(track, {
            source: 'youtube', youtubeId: video.youtubeId, coverUrl: video.coverUrl,
            coverArt: track.coverArt || video.coverArt, album: track.album || video.album,
            duration: video.duration, slskLink: null, username: null
          });
        }
      }
    }
  }

  // Rien n'a marché, mais l'utilisateur choisi n'a jamais été contacté
  if (!file && SERVER_TOO_SLOW.test(premiereErreur) && encoreVoulu()) {
    onStep('lastTry');
    await attendre(LAST_RETRY_DELAY_MS);
    file = await essayer(track, 'lastTry');
  }

  if (!file) throw derniereErreur || new Error('téléchargement abandonné');
  return file;
}

async function runDownload(track) {
  const entry = downloads.get(track.id);
  const suivi = entry && entry.suivi;
  await processDownload(track, entry);
  if (!suivi) return;
  if (entry.status === 'ready') suivi.onDone(null);
  else suivi.onDone(new Error(entry.error || 'téléchargement abandonné'));
}

async function processDownload(track, entry) {
  if (!entry || entry.status === 'deleted') return;

  entry.status = 'downloading';
  const dir = path.join(SOULSEEK_DIR, track.id);

  try {
    fs.mkdirSync(dir, { recursive: true });

    // La piste a pu être retirée entre-temps
    const encoreVoulu = () => downloads.get(track.id) === entry && entry.status !== 'deleted';
    const onStep = etape => { if (entry.suivi) entry.suivi.onStep(etape); };
    const file = await fetchAudio(track, dir, encoreVoulu, onStep);
    if (!encoreVoulu()) return;

    entry.file = file;
    entry.status = 'ready';
    console.log(`${sourceName(track)} : "${track.title}" prêt (${path.basename(file)})`);

    await applyEmbeddedMetadata(track, entry, dir);
    if (handleTooLongDownload(track)) return;
    if (track.source === 'youtube' && !entry.cover) await saveYoutubeCover(track, entry, dir);
    if (!entry.cover) fallbackCoverForDownload(track, entry);
  } catch (error) {
    if (downloads.get(track.id) !== entry || entry.status === 'deleted') return;
    entry.status = 'failed';
    entry.error = error.message;
    console.error(`${sourceName(track)} : "${track.title}" abandonnée, toutes les sources ont échoué (${error.message})`);
    removeDownloadDir(track.id);
    handleFailedDownload(track, error.message);
  }
}

// Complète la piste avec ce que contient réellement le fichier
async function applyEmbeddedMetadata(track, entry, dir) {
  let parsed;
  try {
    parsed = await readEmbeddedMetadata(entry.file);
  } catch (error) {
    console.error(`Métadonnées illisibles pour "${track.title}" — ${error.message}`);
    return;
  }

  // Lecture rapide sans durée (certains MP3) : on la calcule si la limite
  // de durée doit être vérifiée.
  if (!(parsed && parsed.format && parsed.format.duration > 0) && CONFIG.maxSongMinutes > 0) {
    try {
      const mm = await import('music-metadata');
      parsed = await mm.parseFile(entry.file, { duration: true, skipPostHeaders: true });
    } catch (error) {
      console.error(`Durée illisible pour "${track.title}" — ${error.message}`);
    }
  }

  const tags = (parsed && parsed.common) || {};
  const format = (parsed && parsed.format) || {};

  // Les tags sont plus fiables que le nom de fichier, mais on ne remplace
  // que ce qui est réellement renseigné.
  const oldTitle = track.title;
  const oldArtist = track.artist;

  if (tags.title && tags.title.trim()) track.title = tags.title.trim();
  if (tags.artist && tags.artist.trim()) track.artist = tags.artist.trim();
  if (tags.album && tags.album.trim()) track.album = tags.album.trim();
  if (format.duration > 0) track.duration = Math.round(format.duration);

  try {
    const cover = await extractCover(parsed, dir);
    if (cover) {
      entry.cover = cover;
      track.coverArt = `/api/cover/soulseek/${track.id}`;
      console.log(`Pochette : extraite pour "${track.title}"`);
    }
  } catch (error) {
    console.error(`Pochette : extraction impossible — ${error.message}`);
  }

  // Les tags corrigent souvent ce que le nom de fichier avait mal deviné :
  // on retente les paroles si elles avaient échoué, ou si l'identité a changé.
  const identityChanged = track.title !== oldTitle || track.artist !== oldArtist;
  if (track.lyricsState === 'none' || (identityChanged && track.lyricsState !== 'synced')) {
    fetchLyricsFor(track);
  }
}

function removeDownloadDir(id) {
  const dir = path.join(SOULSEEK_DIR, id);
  try {
    fs.rmSync(dir, { recursive: true, force: true });
  } catch (error) {
    console.error(`Soulseek : suppression impossible (${id}) — ${error.message}`);
  }
}

// Supprime le fichier local d'une piste : appelé dès la fin de sa lecture
// forget : la piste quitte la playlist, plus rien à retenir d'elle.
// Sinon on garde un marqueur 'deleted', que l'admin affiche.
function discardDownload(id, forget) {
  const entry = downloads.get(id);
  if (!entry) return;

  removeDownloadDir(id);
  downloadQueue = downloadQueue.filter(t => t.id !== id);

  // La pochette vivait dans le dossier supprimé. Une piste YouTube Music
  // retrouve celle d'origine, toujours en ligne.
  const track = state.playlist.find(t => isDownloadSource(t.source) && t.id === id);
  if (track && String(track.coverArt || '').startsWith('/api/cover/')) {
    track.coverArt = track.coverUrl || null;
  }

  if (forget) {
    downloads.delete(id);
    return;
  }

  entry.status = 'deleted';
  entry.file = null;
  entry.cover = null;
}

// Retire une piste de la playlist en gardant le morceau courant sous les
// yeux du lecteur, et libère sa copie locale.
function removePlaylistIndex(index) {
  if (index < 0 || index >= state.playlist.length) return null;

  const [removed] = state.playlist.splice(index, 1);
  if (removed && isDownloadSource(removed.source)) discardDownload(removed.id, true);

  if (index < state.currentTrackIndex) state.currentTrackIndex -= 1;
  if (state.currentTrackIndex >= state.playlist.length) {
    state.currentTrackIndex = Math.max(0, state.playlist.length - 1);
  }

  // File vidée : plus aucune chanson d'invité ne joue, la musique
  // d'attente peut reprendre la main.
  if (!state.playlist.length) state.guestActive = false;
  majAttente();

  return removed;
}

// Téléchargement échoué : la piste est injouable, elle n'a rien à faire dans
// la playlist. On la retire et on rend son crédit à l'invité.
// L'erreur brute vise l'organisateur (et peut contenir le lien slsk://,
// qui révèle le pseudo d'un pair) : l'invité reçoit une raison courte.
function guestFailureReason(message) {
  const text = String(message || '');
  if (/aucun fichier audio/i.test(text)) return "la source n'a pas envoyé le fichier";
  if (/timed?\s?out|ETIMEDOUT|killed|délai|offline/i.test(text)) return 'la source ne répond pas';
  if (PEER_REFUSAL.test(text)) return 'le fichier a été refusé par son propriétaire';
  if (/connection refused|ECONNREFUSED|could not connect|not configured|login/i.test(text)) {
    return 'source momentanément indisponible';
  }
  return 'téléchargement impossible';
}

function handleFailedDownload(track, reason) {
  // Plusieurs invités peuvent avoir demandé le même morceau : ils partagent
  // le téléchargement, ils partagent donc l'échec. Une piste déjà jouée (ou
  // en cours de lecture) a eu son tour : on n'y touche pas.
  const doomed = state.playlist.filter(entry =>
    entry.source === track.source && entry.id === track.id && !entry.played);

  for (const entry of doomed) {
    const index = state.playlist.indexOf(entry);
    if (index === -1) continue;   // retirée entre-temps par l'admin

    removePlaylistIndex(index);

    const user = refundUserCredit(entry,
      `« ${entry.title} » n'a pas pu être téléchargée (${guestFailureReason(reason)}). `
      + 'Elle a été retirée de la playlist et votre crédit vous a été rendu.');

    console.log(`Playlist : "${entry.title}" retirée (téléchargement échoué)`
      + (user ? ` — crédit rendu à ${user.name}` : ''));
  }
}

// Durée réelle connue après téléchargement : une chanson d'invité trop
// longue est retirée et son crédit rendu, comme un téléchargement échoué.
// Les pistes de l'admin ne sont pas limitées. Renvoie true si retirée.
function handleTooLongDownload(track) {
  if (!tooLong(track.duration)) return false;

  const doomed = state.playlist.filter(entry =>
    entry.source === track.source && entry.id === track.id && !entry.played && entry.addedById);
  if (!doomed.length) return false;

  const reason = tooLongReason(track.title, track.duration);
  for (const entry of doomed) {
    const index = state.playlist.indexOf(entry);
    if (index === -1) continue;   // retirée entre-temps par l'admin

    removePlaylistIndex(index);
    const user = refundUserCredit(entry,
      `${reason}. Elle a été retirée de la playlist et votre crédit vous a été rendu.`);

    console.log(`Playlist : "${entry.title}" retirée (trop longue)`
      + (user ? ` — crédit rendu à ${user.name}` : ''));
  }
  return true;
}

function discardPlayedTrack(track) {
  if (!track || !isDownloadSource(track.source)) return;
  mettreEnCache(track);   // avant la suppression : le fichier est encore la
  if (!CONFIG.soulseek.deleteAfterPlay) return;

  // Le meme morceau peut figurer deux fois dans la playlist (deux invites
  // l'ont demande) : supprimer le fichier de celui qui vient de finir
  // couperait la lecture de celui qui commence, puisqu'ils le partagent.
  const current = state.playlist[state.currentTrackIndex];
  if (current && current.source === track.source && current.id === track.id) return;

  discardDownload(track.id);
}

// ============= CACHE SOULSEEK =============
// Un morceau Soulseek joue est copie dans un cache borne (1 Go par defaut).
// Redemande, il demarre aussitot sans nouveau telechargement, et il ressort
// dans la recherche des invites. Au-dela de la limite, les morceaux utilises
// le moins recemment sont supprimes. Le cache survit aux redemarrages.
// Index : <cacheDir>/index.json, une entree par morceau :
//   { title, artist, album, duration, fichier, pochette, taille,
//     ajouteLe, dernierUsage, slskLink, username }

const CACHE_DIR = path.resolve(CONFIG.soulseek.cacheDir);
const CACHE_INDEX = path.join(CACHE_DIR, 'index.json');
let cacheIndex = {};
let cacheActif = false;

// Plus strict que trackKey : les mentions entre parentheses comptent, un
// remix ne doit pas etre servi a la place de l'original.
const netCache = v => String(v == null ? '' : v).toLowerCase().normalize('NFD')
  .replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const cleCache = track => `${netCache(track && track.artist)}|${netCache(track && track.title)}`;
const idCache = cle => 'cache-' + crypto.createHash('sha1').update(cle).digest('hex').slice(0, 12);

function chargerCache() {
  cacheActif = false;
  if (CONFIG.soulseek.cacheMaxBytes <= 0) return;

  // Le dossier des telechargements est vide a chaque demarrage : le cache
  // ne doit surtout pas s'y trouver.
  if (CACHE_DIR === SOULSEEK_DIR || CACHE_DIR.startsWith(SOULSEEK_DIR + path.sep)) {
    console.error('Cache : SOULSEEK_CACHE_DIR est dans le dossier des téléchargements, cache désactivé');
    return;
  }

  try {
    fs.mkdirSync(CACHE_DIR, { recursive: true });
    cacheIndex = fs.existsSync(CACHE_INDEX)
      ? JSON.parse(fs.readFileSync(CACHE_INDEX, 'utf8'))
      : {};
  } catch (error) {
    console.error('Cache : index illisible, cache repris à vide —', error.message);
    cacheIndex = {};
  }

  // Fichier supprime a la main : l'entree n'a plus de raison d'etre
  for (const [cle, e] of Object.entries(cacheIndex)) {
    if (!e || !e.fichier || !fs.existsSync(path.join(CACHE_DIR, e.fichier))) delete cacheIndex[cle];
  }

  cacheActif = true;
  evincerCache();   // la limite a pu baisser depuis le dernier lancement
  sauverCache();
}

function sauverCache() {
  try {
    // Ecriture puis renommage : un arret brutal ne laisse pas d'index tronque
    const temporaire = CACHE_INDEX + '.tmp';
    fs.writeFileSync(temporaire, JSON.stringify(cacheIndex, null, 2));
    fs.renameSync(temporaire, CACHE_INDEX);
  } catch (error) {
    console.error('Cache : enregistrement de l\'index impossible —', error.message);
  }
}

const tailleCache = () => Object.values(cacheIndex).reduce((total, e) => total + (e.taille || 0), 0);

function enMo(octets) {
  return `${Math.round(octets / 1024 / 1024)} Mo`;
}

// Un fichier du cache en cours d'utilisation (joue ou en file) est intouchable
function fichierUtilise(chemin) {
  for (const entry of downloads.values()) {
    if (entry.file === chemin) return true;
  }
  return false;
}

function supprimerDuCache(cle) {
  const e = cacheIndex[cle];
  if (!e) return;
  for (const nom of [e.fichier, e.pochette]) {
    if (!nom) continue;
    try { fs.rmSync(path.join(CACHE_DIR, nom), { force: true }); } catch (error) { /* deja parti */ }
  }
  delete cacheIndex[cle];
}

// Libere de la place en commencant par les morceaux utilises le moins recemment
function evincerCache() {
  const limite = CONFIG.soulseek.cacheMaxBytes;
  let total = tailleCache();
  if (total <= limite) return;

  const parAnciennete = Object.entries(cacheIndex)
    .sort((a, b) => (a[1].dernierUsage || 0) - (b[1].dernierUsage || 0));

  for (const [cle, e] of parAnciennete) {
    if (total <= limite) break;
    if (fichierUtilise(path.join(CACHE_DIR, e.fichier))) continue;
    total -= e.taille || 0;
    console.log(`Cache : "${e.artist} — ${e.title}" retiré pour faire de la place`);
    supprimerDuCache(cle);
  }
}

// Apres lecture : copie du fichier et de sa pochette dans le cache
function mettreEnCache(track) {
  if (!cacheActif) return;
  const entry = downloads.get(track.id);
  if (!entry || entry.status !== 'ready' || !entry.file) return;

  const cle = cleCache(track);
  if (cle === '|') return;

  // Deja en cache (servi depuis le cache, ou rejoue) : on note l'usage,
  // et on garde la pochette trouvée entre-temps s'il n'en avait pas
  if (cacheIndex[cle]) {
    const e = cacheIndex[cle];
    e.dernierUsage = Date.now();
    if (!e.pochette && entry.cover) {
      try {
        const pochette = `${idCache(cle)}-pochette${path.extname(entry.cover).toLowerCase()}`;
        fs.copyFileSync(entry.cover, path.join(CACHE_DIR, pochette));
        e.pochette = pochette;
        e.taille += fs.statSync(entry.cover).size;
      } catch (error) {
        console.error(`Cache : pochette non conservée — ${error.message}`);
      }
    }
    sauverCache();
    return;
  }

  try {
    const base = idCache(cle);
    const fichier = base + path.extname(entry.file).toLowerCase();
    const pochette = entry.cover ? `${base}-pochette${path.extname(entry.cover).toLowerCase()}` : null;
    const taille = fs.statSync(entry.file).size + (entry.cover ? fs.statSync(entry.cover).size : 0);

    if (taille > CONFIG.soulseek.cacheMaxBytes) return;   // ne tiendrait jamais

    fs.copyFileSync(entry.file, path.join(CACHE_DIR, fichier));
    if (pochette) fs.copyFileSync(entry.cover, path.join(CACHE_DIR, pochette));

    cacheIndex[cle] = {
      title: track.title,
      artist: track.artist,
      album: track.album || null,
      duration: track.duration || 0,
      fichier,
      pochette,
      taille,
      ajouteLe: Date.now(),
      dernierUsage: Date.now(),
      slskLink: track.slskLink || null,
      username: track.username || null,
      source: track.source,
      youtubeId: track.youtubeId || null,
      coverUrl: track.coverUrl || null
    };

    console.log(`Cache : "${track.artist} — ${track.title}" conservé (${enMo(tailleCache())} / ${enMo(CONFIG.soulseek.cacheMaxBytes)})`);
    evincerCache();
    sauverCache();
  } catch (error) {
    console.error(`Cache : impossible de conserver "${track.title}" — ${error.message}`);
  }
}

// Morceau deja en cache : pret tout de suite, sans passer par Soulseek.
// Le fichier est lu sur place ; le supprimer apres lecture ne touche que le
// dossier de telechargement de la piste, jamais le cache.
function servirDepuisCache(track) {
  if (!cacheActif) return false;

  const cle = track.cacheKey || cleCache(track);
  const e = cacheIndex[cle];
  if (!e) return false;

  const fichier = path.join(CACHE_DIR, e.fichier);
  if (!fs.existsSync(fichier)) {
    supprimerDuCache(cle);
    sauverCache();
    return false;
  }

  const pochette = e.pochette && fs.existsSync(path.join(CACHE_DIR, e.pochette))
    ? path.join(CACHE_DIR, e.pochette)
    : null;

  const servi = {
    status: 'ready', file: fichier, cover: pochette, error: null,
    startedAt: Date.now(), fromCache: true
  };
  downloads.set(track.id, servi);
  if (!pochette) fallbackCoverForDownload(track, servi);

  if (e.duration > 0) track.duration = e.duration;
  if (e.album) track.album = e.album;
  if (pochette) track.coverArt = `/api/cover/soulseek/${track.id}`;

  e.dernierUsage = Date.now();
  sauverCache();
  console.log(`Cache : "${e.artist} — ${e.title}" servi depuis le cache`);
  return true;
}

// Morceaux du cache correspondant a une recherche : tous les mots demandes
// doivent apparaitre dans l'artiste, le titre ou l'album.
function chercherCache(query) {
  if (!cacheActif) return [];
  const mots = netCache(query).split(' ').filter(Boolean);
  if (!mots.length) return [];

  return Object.entries(cacheIndex)
    .filter(([, e]) => {
      const texte = netCache(`${e.artist} ${e.title} ${e.album || ''}`);
      return mots.every(mot => texte.includes(mot));
    })
    .sort((a, b) => (b[1].dernierUsage || 0) - (a[1].dernierUsage || 0))
    .slice(0, 10)
    .map(([cle, e]) => {
      const track = {
        source: e.source || 'soulseek',
        id: idCache(cle),
        title: e.title,
        artist: e.artist,
        album: e.album,
        duration: e.duration,
        coverArt: e.coverUrl || null,
        format: path.extname(e.fichier).slice(1),
        cached: true,
        cacheKey: cle,
        slskLink: e.slskLink,
        username: e.username,
        youtubeId: e.youtubeId || null,
        coverUrl: e.coverUrl || null
      };
      // Meme circuit qu'un resultat Soulseek ou YouTube : l'ajout le retrouve ici
      remoteResults.set(track.id, track);
      return track;
    });
}

// Repart d'un dossier propre : les restes d'une exécution précédente
// n'ont aucune raison de survivre.
function resetDownloadDir() {
  try {
    fs.rmSync(SOULSEEK_DIR, { recursive: true, force: true });
    fs.mkdirSync(SOULSEEK_DIR, { recursive: true });
  } catch (error) {
    console.error('Soulseek : impossible de préparer le dossier de téléchargement —', error.message);
  }
}

// Vue publique d'une piste : ni chemin local, ni lien slsk:// (il révèle
// le pseudo d'un pair), mais l'état du téléchargement pour le lecteur.
// includeLyrics : les paroles ne sont envoyées que pour le morceau en cours.
// La playlist est interrogée toutes les 2 s par trois pages ; transporter le
// texte de chaque titre à chaque fois serait du gâchis.
function publicTrack(track, includeLyrics) {
  const view = Object.assign({}, track);
  delete view.slskLink;
  delete view.localFile;

  if (!includeLyrics) {
    delete view.lyrics;
    delete view.plainLyrics;
  }

  if (isDownloadSource(track.source)) {
    const entry = downloads.get(track.id);
    view.downloadStatus = entry ? entry.status : 'absent';
    // Copie temporaire supprimée, mais le morceau reste dans le cache :
    // rejoué, il repart aussitôt sans nouveau téléchargement.
    if (view.downloadStatus === 'deleted' && cacheActif
        && cacheIndex[track.cacheKey || cleCache(track)]) {
      view.downloadStatus = 'cached';
    }
    view.downloadError = entry ? entry.error : null;
  }
  return view;
}

// ============= POCHETTE DE SECOURS (DEEZER) =============
// Seulement pour une piste sans pochette. L'API de recherche publique de
// Deezer ne demande aucune clé ; on exige que l'artiste et le titre
// correspondent (mentions entre parenthèses ignorées) : une pochette
// fausse est pire que pas de pochette. L'image est enregistrée en
// local (même origine : l'écran de lecture peut en lire la couleur) dans
// le dossier des téléchargements, vidé à chaque démarrage.
const COVER_LOOKUP_DIR = path.join(SOULSEEK_DIR, '_pochettes');
const coverLookups = new Map();   // clé du morceau -> Promise<chemin | null>

function sameArtist(a, b) {
  const na = netCache(a);
  const nb = netCache(b);
  return Boolean(na && nb) && (na === nb || na.includes(nb) || nb.includes(na));
}

async function fetchDeezerCover(track, cle) {
  const target = path.join(COVER_LOOKUP_DIR, idCache(cle) + '.jpg');
  if (fs.existsSync(target)) return target;

  const artist = cleanForLyrics(track.artist);
  const title = cleanForLyrics(track.title).replace(/\([^)]*\)|\[[^\]]*\]/g, ' ').trim();
  const titre = titleKey(title);
  const memeTitre = (h) => {
    const t = titleKey(cleanForLyrics(h.title));
    return Boolean(t) && (t === titre || t.includes(titre) || titre.includes(t));
  };
  const requetes = [`artist:"${artist}" track:"${title}"`, `${artist} ${title}`];

  for (const q of requetes) {
    const { data } = await axios.get('https://api.deezer.com/search',
      { params: { q, limit: 10 }, timeout: 8000 });
    if (data && data.error) throw new Error(data.error.message || 'Deezer a refusé la requête');

    const candidats = ((data && data.data) || []).filter(hit => hit.album && hit.album.cover_xl
      && sameArtist(hit.artist && hit.artist.name, track.artist) && memeTitre(hit));
    // Titre identique de préférence, sinon l'un contient l'autre (« Edit »...)
    const hit = candidats.find(h => titleKey(cleanForLyrics(h.title)) === titre) || candidats[0];
    if (!hit) continue;

    const image = await axios.get(hit.album.cover_xl, { responseType: 'arraybuffer', timeout: 15000 });
    fs.mkdirSync(COVER_LOOKUP_DIR, { recursive: true });
    fs.writeFileSync(target, Buffer.from(image.data));
    console.log(`Pochette : trouvée sur Deezer pour "${track.artist} — ${track.title}" (album « ${hit.album.title} »)`);
    return target;
  }

  console.log(`Pochette : rien sur Deezer pour "${track.artist} — ${track.title}"`);
  return null;
}

// Une seule recherche par morceau ; une erreur réseau sera retentée plus tard
function lookupCover(track) {
  // Variantes « (Radio Edit) », extension .mp3 : même recherche
  const cle = `${titleKey(track.artist)}|${titleKey(cleanForLyrics(track.title))}`;
  if (!netCache(track.artist) || !netCache(track.title) || netCache(track.artist) === 'inconnu') {
    return Promise.resolve(null);
  }
  if (!coverLookups.has(cle)) {
    coverLookups.set(cle, fetchDeezerCover(track, cle).catch((error) => {
      console.error(`Pochette : recherche Deezer impossible — ${error.message}`);
      coverLookups.delete(cle);
      return null;
    }));
  }
  return coverLookups.get(cle);
}

// Fichier téléchargé (ou servi par le cache) sans pochette : celle trouvée
// devient la sienne, elle partira donc aussi dans le cache.
function fallbackCoverForDownload(track, entry) {
  lookupCover(track).then((file) => {
    if (!file || entry.cover || downloads.get(track.id) !== entry) return;
    entry.cover = file;
    state.playlist
      .filter(t => t.source === track.source && t.id === track.id)
      .forEach((t) => { t.coverArt = `/api/cover/soulseek/${track.id}`; });
  });
}

// Piste en streaming (Navidrome) sans pochette
function fallbackCoverForStream(track) {
  lookupCover(track).then((file) => {
    if (file && !track.coverArt) track.coverArt = `/api/cover/lookup/${path.basename(file, '.jpg')}`;
  });
}

// ============= PAROLES (LRCLIB) =============
// LRCLIB indexe par artiste + titre + durée. Les titres venant de Soulseek
// sortent de noms de fichiers : bruités, souvent suffixés. On nettoie, puis
// on tente plusieurs requêtes de la plus précise à la plus large.

const LRCLIB_BASE = process.env.LRCLIB_BASE || 'https://lrclib.net/api';
const LYRICS_HEADERS = {
  // LRCLIB demande de s'identifier
  'User-Agent': 'Jukebox (https://github.com/fiso64/sockseek jukebox local)'
};

// Retire ce qui empêche la correspondance : mentions de qualité, éditions,
// balises de release, extensions résiduelles.
function cleanForLyrics(text) {
  return String(text || '')
    .replace(/\.[a-z0-9]{2,5}$/i, '')
    .replace(/\[[^\]]*\]/g, ' ')
    .replace(/\((?:official|lyric|audio|video|hd|hq|remaster[^)]*|explicit|clean)[^)]*\)/gi, ' ')
    .replace(/\b(official\s+(music\s+)?video|lyrics?\s+video|audio\s+officiel)\b/gi, ' ')
    .replace(/\b(320\s*kbps|flac|mp3|wav|24bit|16bit|44\.1|48khz)\b/gi, ' ')
    .replace(/\bwww\.\S+/gi, ' ')
    .replace(/[_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// "Calvin Harris & Dua Lipa" -> ["Calvin Harris & Dua Lipa", "Calvin Harris"]
// "Artiste feat. X"          -> ["Artiste feat. X", "Artiste"]
function artistVariants(artist) {
  const base = cleanForLyrics(artist);
  if (!base) return [];

  const variants = [base];
  const first = base
    .split(/\s+(?:feat\.?|ft\.?|featuring|with|vs\.?|&|,|x)\s+/i)[0]
    .trim();

  if (first && first.toLowerCase() !== base.toLowerCase()) variants.push(first);
  return variants;
}

// "One Kiss (Radio Edit)" -> ["One Kiss (Radio Edit)", "One Kiss"]
function titleVariants(title) {
  const base = cleanForLyrics(title);
  if (!base) return [];

  const variants = [base];
  const stripped = base.replace(/\s*[\(\[][^\)\]]*[\)\]]\s*$/, '').trim();
  if (stripped && stripped.toLowerCase() !== base.toLowerCase()) variants.push(stripped);
  return variants;
}

// Une requete en echec ne doit pas arreter la recherche : /api/get est
// parfois lent (LRCLIB interroge d'autres sources), et un seul delai
// depasse faisait conclure "pas de paroles" sans tenter les suivantes.
async function lrclibRequest(endpoint, params) {
  try {
    const response = await axios.get(`${LRCLIB_BASE}/${endpoint}`, {
      params,
      headers: LYRICS_HEADERS,
      timeout: 10000,
      validateStatus: status => status === 200 || status === 404
    });
    return response.status === 200 ? response.data : null;
  } catch (error) {
    console.error(`Paroles LRCLIB : /${endpoint} en echec (${error.message})`);
    return null;
  }
}

// Parmi plusieurs candidats, garder le plus plausible : paroles synchronisées
// d'abord, puis la durée la plus proche de celle du morceau joué.
function bestLyricsMatch(candidates, duration) {
  const usable = (candidates || []).filter(c => c && (c.syncedLyrics || c.plainLyrics || c.instrumental));
  if (!usable.length) return null;

  return usable.sort((a, b) => {
    const synced = (b.syncedLyrics ? 1 : 0) - (a.syncedLyrics ? 1 : 0);
    if (synced !== 0) return synced;

    if (duration > 0) {
      const da = Math.abs((a.duration || 0) - duration);
      const db = Math.abs((b.duration || 0) - duration);
      if (da !== db) return da - db;
    }
    return 0;
  })[0];
}

async function getLyrics(title, artist, duration) {
  const titles = titleVariants(title);
  const artists = artistVariants(artist);

  if (!titles.length) return null;

  try {
    // 1. Correspondance exacte, la plus fiable quand la durée est connue
    if (duration > 0 && artists.length) {
      for (const t of titles) {
        for (const a of artists) {
          const exact = await lrclibRequest('get', {
            track_name: t, artist_name: a, duration: Math.round(duration)
          });
          if (exact) {
            const match = bestLyricsMatch([exact], duration);
            if (match) return formatLyrics(match, title, artist);
          }
        }
      }
    }

    // 2. Recherche par champs
    for (const t of titles) {
      for (const a of (artists.length ? artists : [undefined])) {
        const params = a ? { track_name: t, artist_name: a } : { track_name: t };
        const match = bestLyricsMatch(await lrclibRequest('search', params), duration);
        if (match) return formatLyrics(match, title, artist);
      }
    }

    // 3. Recherche libre, dernier recours
    const query = cleanForLyrics(`${artists[0] || ''} ${titles[0]}`).trim();
    if (query) {
      const match = bestLyricsMatch(await lrclibRequest('search', { q: query }), duration);
      if (match) return formatLyrics(match, title, artist);
    }
  } catch (error) {
    console.error('Lyrics fetch error:', error.message);
  }

  return null;
}

// On ne fabrique plus d'horodatage pour des paroles non synchronisées :
// inventer un défilement faux est pire que pas de défilement du tout.
function formatLyrics(match, title, artist) {
  if (match.instrumental) {
    console.log(`Paroles : "${title}" est marqué instrumental sur LRCLIB`);
    return { synced: null, plain: null, instrumental: true, source: lyricsCredit(match) };
  }

  if (match.syncedLyrics) {
    console.log(`Paroles : "${title}" — synchronisées (${lyricsCredit(match)})`);
    return { synced: match.syncedLyrics, plain: match.plainLyrics || null, instrumental: false, source: lyricsCredit(match) };
  }

  console.log(`Paroles : "${title}" — non synchronisées (${lyricsCredit(match)})`);
  return { synced: null, plain: match.plainLyrics, instrumental: false, source: lyricsCredit(match) };
}

// ============= PAROLES (NAVIDROME) =============
// Navidrome lit les paroles rangees dans le fichier (tags USLT / SYLT /
// LYRICS) ou dans un .lrc a cote. getLyricsBySongId (extension
// OpenSubsonic, Navidrome 0.49+) les rend ligne par ligne, avec leur
// horodatage en millisecondes quand elles sont synchronisees.

const deuxChiffres = n => String(n).padStart(2, '0');

// Lignes structurees -> texte LRC, le format que lit l'ecran de lecture.
// offset positif = paroles affichees plus tot (norme OpenSubsonic).
function lignesEnLrc(lignes, offset) {
  return lignes.map(ligne => {
    const ms = Math.max(0, (Number(ligne.start) || 0) - (Number(offset) || 0));
    const minutes = Math.floor(ms / 60000);
    const secondes = Math.floor(ms / 1000) % 60;
    const centiemes = Math.floor((ms % 1000) / 10);
    return `[${deuxChiffres(minutes)}:${deuxChiffres(secondes)}.${deuxChiffres(centiemes)}]${ligne.value || ''}`;
  }).join('\n');
}

const lignesEnTexte = lignes => lignes.map(ligne => ligne.value || '').join('\n');

async function navidromeLyrics(entry) {
  if (entry.source !== 'navidrome' || !CONFIG.navidrome.enabled) return null;

  try {
    const { body } = await navidromeCall('getLyricsBySongId', { id: entry.id });
    const versions = ((body.lyricsList && body.lyricsList.structuredLyrics) || [])
      .filter(v => Array.isArray(v.line) && v.line.length);

    const synchronisee = versions.find(v => v.synced);
    if (synchronisee) {
      console.log(`Paroles : "${entry.title}" — synchronisées (Navidrome)`);
      return {
        synced: lignesEnLrc(synchronisee.line, synchronisee.offset),
        plain: lignesEnTexte(synchronisee.line),
        instrumental: false,
        source: 'Navidrome'
      };
    }

    if (versions.length) {
      return { synced: null, plain: lignesEnTexte(versions[0].line), instrumental: false, source: 'Navidrome' };
    }
  } catch (error) {
    // Navidrome trop ancien (methode inconnue) ou morceau introuvable :
    // LRCLIB prend le relais.
    console.error(`Paroles Navidrome : "${entry.title}" — ${error.message}`);
  }
  return null;
}

// Renseigne les paroles d'une entrée de playlist sans bloquer l'appelant.
// Ordre : paroles synchronisees du fichier, puis LRCLIB, puis paroles non
// synchronisees du fichier (plus fiables que celles trouvees par recherche).
async function fetchLyricsFor(entry) {
  try {
    const duFichier = await navidromeLyrics(entry);
    let lyrics = duFichier && duFichier.synced
      ? duFichier
      : await getLyrics(entry.title, entry.artist, entry.duration);
    if (duFichier && (!lyrics || !lyrics.synced)) lyrics = duFichier;

    if (!lyrics) {
      entry.lyricsState = 'none';
      console.log(`Paroles : rien trouvé pour "${entry.artist} — ${entry.title}"`);
      return;
    }

    entry.lyrics = lyrics.synced;
    entry.plainLyrics = lyrics.plain;
    entry.lyricsSource = lyrics.source;
    entry.lyricsState = lyrics.instrumental ? 'instrumental'
      : (lyrics.synced ? 'synced' : 'plain');
  } catch (error) {
    entry.lyricsState = 'none';
    console.error('Paroles : erreur —', error.message);
  }
}

function lyricsCredit(match) {
  return [match.artistName, match.trackName].filter(Boolean).join(' — ') || 'LRCLIB';
}

// ============= MUSIQUE D'ATTENTE =============
// Elle occupe le silence quand plus aucune chanson d'invité n'attend son
// tour : une webradio, ou une playlist Navidrome. Dès qu'une chanson est
// ajoutée, la webradio est coupée net ; une piste de playlist, elle, va
// au bout — sinon on couperait une chanson en plein milieu pour rien.
//
// Le serveur ne joue rien lui-même : il désigne la piste à jouer, l'écran
// de lecture la joue et rend compte de sa fin, comme pour la playlist.

const FALLBACK_STORE = process.env.FALLBACK_STORE
  || path.join(__dirname, 'fallback.json');

// Les réglages doivent survivre à un redémarrage : sans cela, l'organisateur
// ressaisirait l'adresse de sa webradio à chaque relance.
function chargerReglagesAttente() {
  let brut;
  try {
    brut = JSON.parse(fs.readFileSync(FALLBACK_STORE, 'utf8'));
  } catch (error) {
    return;   // absent ou illisible : on garde les valeurs du .env
  }

  const f = CONFIG.fallback;
  if (['off', 'radio', 'playlist'].includes(brut.mode)) f.mode = brut.mode;
  if (typeof brut.radioUrl === 'string') f.radioUrl = brut.radioUrl;
  if (typeof brut.radioName === 'string') f.radioName = brut.radioName;
  if (typeof brut.radioHls === 'boolean') f.radioHls = brut.radioHls;
  if (typeof brut.playlistId === 'string') f.playlistId = brut.playlistId;
  if (typeof brut.playlistName === 'string') f.playlistName = brut.playlistName;
  f.shuffle = Boolean(brut.shuffle);
}

function enregistrerReglagesAttente() {
  const f = CONFIG.fallback;
  try {
    fs.writeFileSync(FALLBACK_STORE, JSON.stringify({
      mode: f.mode,
      radioUrl: f.radioUrl,
      radioName: f.radioName,
      radioHls: f.radioHls,
      playlistId: f.playlistId,
      playlistName: f.playlistName,
      shuffle: f.shuffle
    }, null, 2));
  } catch (error) {
    // Dossier en lecture seule (conteneur) : les réglages restent valables
    // pour cette soirée, ils repartiront du .env au prochain démarrage.
    console.error('Attente : réglages non enregistrés —', error.message);
  }
}

// Une attente mal configurée ne doit pas laisser le lecteur tourner à vide
function attenteConfiguree() {
  const f = CONFIG.fallback;
  if (f.mode === 'radio') return Boolean(f.radioUrl);
  if (f.mode === 'playlist') return Boolean(f.playlistId) && CONFIG.navidrome.enabled;
  return false;
}

// Première chanson d'invité qui n'a pas encore commencé, -1 s'il n'y en a plus
function prochaineChanson() {
  return state.playlist.findIndex(track => !track.played);
}

function melanger(liste) {
  const copie = liste.slice();
  for (let i = copie.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copie[i], copie[j]] = [copie[j], copie[i]];
  }
  return copie;
}

// La webradio n'est pas une piste : pas de durée, pas de fin annoncée.
function pisteRadio() {
  return appliquerTitreRadio({
    source: 'radio',
    id: 'radio',
    title: '',
    artist: '',
    duration: 0,
    live: true,
    hls: Boolean(CONFIG.fallback.radioHls),
    coverArt: null,
    lyricsState: 'none'
  });
}

// Titre et artiste de la piste radio : le morceau annoncé par le flux s'il
// est connu, sinon le nom de la radio. `nowPlaying` dit à l'écran lequel
// des deux il affiche.
function appliquerTitreRadio(track) {
  const nom = CONFIG.fallback.radioName || 'Webradio';
  const meta = state.fallback.radioMeta;
  track.title = meta ? meta.titre : nom;
  track.artist = meta ? (meta.artiste || nom) : "Musique d'attente";
  track.nowPlaying = Boolean(meta);
  return track;
}

// ---- Métadonnées ICY (Icecast / Shoutcast) ----
// Sur demande (Icy-MetaData: 1), le serveur radio glisse un bloc de texte
// tous les `metaint` octets de son : 1 octet de longueur (x16), puis
// "StreamTitle='Artiste - Titre';" complété par des zéros.

// Extrait le StreamTitle d'un bloc. null si le bloc n'en contient pas.
function lireStreamTitle(bloc) {
  let texte = bloc.toString('utf8');
  // Les vieux serveurs envoient du Latin-1 : l'UTF-8 y voit des caractères invalides
  if (texte.includes('�')) texte = bloc.toString('latin1');
  const trouve = texte.replace(/\0+$/, '').match(/StreamTitle='([\s\S]*?)';/);
  return trouve ? trouve[1].trim() : null;
}

// "Artiste - Titre" -> { artiste, titre }. Sans séparateur, tout est le titre.
function decouperTitre(brut) {
  const sep = brut.indexOf(' - ');
  if (sep <= 0) return { artiste: '', titre: brut };
  return { artiste: brut.slice(0, sep).trim(), titre: brut.slice(sep + 3).trim() };
}

// Un nouveau StreamTitle est arrivé (chaîne vide = la radio n'annonce rien)
function noterTitreRadio(url, brut) {
  if (url !== CONFIG.fallback.radioUrl) return;   // flux d'une radio remplacée
  const fb = state.fallback;
  const ancien = fb.radioMeta ? fb.radioMeta.brut : '';
  if ((brut || '') === ancien) return;

  fb.radioMeta = brut ? Object.assign({ brut }, decouperTitre(brut)) : null;
  console.log(`Webradio : ${brut || '(titre inconnu)'}`);
  if (fb.track && fb.track.source === 'radio') appliquerTitreRadio(fb.track);
}

// Filtre le flux : laisse passer le son, retire les blocs de métadonnées
// (sinon le lecteur les prendrait pour du son et crachoterait).
function filtreIcy(metaint, surTitre) {
  let resteSon = metaint;   // octets de son avant le prochain bloc
  let bloc = null;          // bloc de métadonnées en cours de lecture
  let lu = 0;

  return new Transform({
    transform(morceau, encodage, fini) {
      const son = [];
      let i = 0;

      while (i < morceau.length) {
        if (resteSon > 0) {
          const n = Math.min(resteSon, morceau.length - i);
          son.push(morceau.subarray(i, i + n));
          i += n;
          resteSon -= n;
        } else if (!bloc) {
          // Octet de longueur. 0 = rien de neuf depuis le dernier bloc.
          const taille = morceau[i++] * 16;
          if (taille) { bloc = Buffer.alloc(taille); lu = 0; }
          else resteSon = metaint;
        } else {
          const n = Math.min(bloc.length - lu, morceau.length - i);
          morceau.copy(bloc, lu, i, i + n);
          i += n;
          lu += n;
          if (lu === bloc.length) {
            const titre = lireStreamTitle(bloc);
            if (titre !== null) surTitre(titre);
            bloc = null;
            resteSon = metaint;
          }
        }
      }

      if (son.length) this.push(son.length === 1 ? son[0] : Buffer.concat(son));
      fini();
    }
  });
}

// Chargement de la playlist d'attente. Jamais attendu par l'appelant : le
// lecteur interroge /api/playlist toutes les 2 s, il prendra la file dès
// qu'elle sera là.
let chargementAttente = null;
let prochainEssaiAttente = 0;
const ATTENTE_DELAI_REESSAI_MS = 30000;

function chargerFileAttente() {
  const f = CONFIG.fallback;
  const fb = state.fallback;

  if (fb.loadedFrom === f.playlistId && fb.queue.length) return chargementAttente;
  if (chargementAttente) return chargementAttente;
  // Navidrome injoignable : trois écrans interrogent le jukebox toutes les
  // 2 s, inutile de le harceler pour autant.
  if (Date.now() < prochainEssaiAttente) return null;

  chargementAttente = navidromePlaylist(f.playlistId)
    .then(({ name, songs }) => {
      f.playlistName = name;
      fb.queue = f.shuffle ? melanger(songs) : songs;
      fb.index = 0;
      fb.loadedFrom = f.playlistId;
      fb.error = songs.length ? null : 'Cette playlist est vide';
      prochainEssaiAttente = songs.length ? 0 : Date.now() + ATTENTE_DELAI_REESSAI_MS;
      console.log(`Attente : playlist « ${name} » chargée (${songs.length} pistes)`);
    })
    .catch(error => {
      fb.queue = [];
      fb.loadedFrom = null;
      fb.error = error.message;
      prochainEssaiAttente = Date.now() + ATTENTE_DELAI_REESSAI_MS;
      console.error('Attente : playlist indisponible —', error.message);
    })
    .finally(() => { chargementAttente = null; });

  return chargementAttente;
}

// Désigne la piste que l'attente doit jouer maintenant
function alimenterAttente() {
  const fb = state.fallback;

  if (CONFIG.fallback.mode === 'radio') {
    fb.error = null;
    if (!fb.track || fb.track.source !== 'radio') fb.track = pisteRadio();
    else appliquerTitreRadio(fb.track);   // nom de la radio modifié entre-temps
    return;
  }

  if (fb.loadedFrom !== CONFIG.fallback.playlistId || !fb.queue.length) {
    chargerFileAttente();
  }

  const suivante = fb.queue[fb.index] || null;
  if (suivante && (!fb.track || fb.track.id !== suivante.id)) {
    fb.track = suivante;
    // Les paroles défilent aussi pendant l'attente : même écran, même soin.
    if (!suivante.lyricsState) {
      suivante.lyricsState = 'pending';
      fetchLyricsFor(suivante);
    }
  } else if (!suivante) {
    fb.track = null;
  }
}

function arreterAttente() {
  const fb = state.fallback;
  if (!fb.playing && !fb.track) return;
  fb.playing = false;
  fb.track = null;
  fb.handOver = false;
  fb.radioMeta = null;   // au retour de la radio, le morceau aura changé
}

// L'attente cède la place à une chanson d'invité
function passerALaChanson(index) {
  const track = state.playlist[index];
  if (!track) return;

  arreterAttente();
  state.currentTrackIndex = index;
  state.playbackTime = 0;
  state.isPlaying = true;
  state.guestActive = true;
  state.trackStartedAt = Date.now();
  track.played = true;

  console.log(`Attente : « ${track.title} » prend le relais`);
}

// Décide qui doit jouer. Appelée après chaque changement de file ou de
// lecture, et à chaque interrogation de /api/playlist : c'est le seul
// endroit où l'attente démarre et s'arrête.
function majAttente() {
  const f = CONFIG.fallback;
  const fb = state.fallback;

  if (!attenteConfiguree()) { arreterAttente(); return; }
  if (state.adminPaused) return;   // la pause fige tout, l'attente comprise

  const attente = prochaineChanson();

  if (fb.playing) {
    if (attente === -1) { alimenterAttente(); return; }

    // Une chanson attend son tour. La webradio n'a pas de fin : on la coupe.
    // Une piste de playlist, elle, mérite d'aller jusqu'au bout.
    if (f.mode === 'radio') passerALaChanson(attente);
    else { fb.handOver = true; alimenterAttente(); }
    return;
  }

  // Plus rien à jouer côté invités : l'attente prend le relais
  if (attente === -1 && !state.guestActive) {
    fb.playing = true;
    fb.handOver = false;
    state.isPlaying = true;
    state.playbackTime = 0;
    alimenterAttente();
  }
}

// L'écran de lecture signale la fin d'une piste d'attente
function attenteTerminee() {
  const fb = state.fallback;
  if (!fb.playing) return;

  if (CONFIG.fallback.mode === 'playlist' && fb.queue.length) {
    fb.index = (fb.index + 1) % fb.queue.length;
  }

  const attente = prochaineChanson();
  if (attente !== -1) { passerALaChanson(attente); return; }

  fb.handOver = false;
  alimenterAttente();
}

// Piste d'attente précédente (bouton ⏮ quand l'attente joue)
function attentePrecedente() {
  const fb = state.fallback;
  if (!fb.playing || CONFIG.fallback.mode !== 'playlist' || !fb.queue.length) return;
  fb.index = (fb.index - 1 + fb.queue.length) % fb.queue.length;
  alimenterAttente();
}

// Vue envoyée aux écrans. Le flux passe par le jukebox plutôt que par
// l'adresse d'origine : même origine, sinon le visualiseur de l'écran de
// lecture (Web Audio) coupe le son d'une source distante.
function attenteView() {
  const f = CONFIG.fallback;
  const fb = state.fallback;
  if (!fb.track) {
    return {
      mode: f.mode, configured: attenteConfiguree(), playing: fb.playing,
      track: null, error: fb.error
    };
  }

  const piste = publicTrack(fb.track, true);
  delete piste.streamUrl;
  delete piste.metadata;
  piste.streamPath = fb.track.source === 'radio'
    ? '/api/stream/radio'
    : `/api/stream/attente/${encodeURIComponent(fb.track.id)}`;

  return {
    mode: f.mode,
    configured: attenteConfiguree(),
    playing: fb.playing,
    handOver: fb.handOver,
    label: f.mode === 'radio'
      ? (f.radioName || 'Webradio')
      : (f.playlistName || 'Playlist Navidrome'),
    track: piste,
    error: fb.error
  };
}

// ============= API PUBLIQUE =============

// Admin auth (doit rester avant le middleware requireAdmin)
app.post('/api/admin/auth', (req, res) => {
  const { password } = req.body;
  if (password === CONFIG.adminPassword) {
    const token = crypto.randomBytes(32).toString('hex');
    state.adminTokens.add(token);
    res.json({
      success: true,
      token,
      sessionId: state.sessionId
    });
  } else {
    res.status(401).json({ success: false, error: 'Mot de passe incorrect' });
  }
});

// Toutes les autres routes admin sont protégées
app.use('/api/admin', requireAdmin);

// Get config
// ---- Adresse à afficher aux invités ----
// Derrière un proxy ou un nom de domaine, PUBLIC_URL a le dernier mot.
// Sinon on prend l'adresse du serveur sur le réseau local : c'est elle que
// les téléphones doivent viser, pas « localhost ».
function lanAddress() {
  const prive = ip => /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(ip) ? 1 : 0;
  const candidats = [];

  for (const liste of Object.values(os.networkInterfaces())) {
    for (const net of liste || []) {
      const ipv4 = net.family === 'IPv4' || net.family === 4;
      if (ipv4 && !net.internal) candidats.push(net.address);
    }
  }

  candidats.sort((a, b) => prive(b) - prive(a));
  return candidats[0] || 'localhost';
}

// L'adresse à donner aux invités est, en priorité, celle par laquelle le
// navigateur a lui-même joint le jukebox : nom de machine, domaine derrière
// un proxy, port particulier — tout est déjà dans la requête.
function guestUrl(req) {
  if (process.env.PUBLIC_URL) {
    return process.env.PUBLIC_URL.replace(/\/+$/, '') + '/guest';
  }

  const brut = req && (req.headers['x-forwarded-host'] || req.headers.host) || '';
  const hote = String(brut).split(',')[0].trim();
  const nom = hote.replace(/:\d+$/, '').replace(/^\[|\]$/g, '');

  const valide = /^[A-Za-z0-9.\-:\[\]]+$/.test(hote);
  const local = !nom || nom === 'localhost' || nom === '127.0.0.1' || nom === '::1';

  if (valide && !local) {
    const transmis = String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim();
    const protocole = transmis || (req.secure ? 'https' : 'http');
    return `${protocole}://${hote}/guest`;
  }

  // Page ouverte en « localhost » sur la machine du lecteur : un téléphone
  // n'irait nulle part. On retombe sur l'adresse du réseau local.
  return `http://${lanAddress()}:${process.env.PORT || 3000}/guest`;
}

// Budget maximal d'une recherche (toutes les sources interrogees), communique
// au client pour la barre de progression. Avec Soulseek, le budget annonce est
// exactement le delai de recherche Soulseek configure (CONFIG.soulseek.
// searchTimeMs, reglable depuis le panneau admin), sans rien ajouter pour
// Navidrome — ce dernier repond en pratique en une fraction de seconde, deja
// largement couverte par la marge du delai Soulseek. La marge de securite
// interne du processus (SOULSEEK_PROCESS_OVERHEAD_MS) ne rallonge jamais la
// barre de progression, cf. commentaire sur runSockseek.
// Si Soulseek n'est pas disponible, on retombe sur un budget fixe de 10 s
// pour la seule recherche Navidrome. YouTube Music ajoute son propre délai
// (YOUTUBE_SEARCH_TIMEOUT).
function searchMaxDurationMs() {
  let total = soulseekAvailable() ? CONFIG.soulseek.searchTimeMs : 10000;
  if (youtubeAvailable()) total += CONFIG.youtube.searchTimeoutMs;
  return total;
}

app.get('/api/config', (req, res) => {
  res.json({
    maxSongsPerUser: CONFIG.maxSongsPerUser,
    cooldownMinutes: CONFIG.cooldownMinutes,
    shortQueueSongs: CONFIG.shortQueueSongs,
    maxSongMinutes: CONFIG.maxSongMinutes,
    openParty: CONFIG.openParty,
    searchMaxMs: searchMaxDurationMs(),
    fadeSeconds: CONFIG.fadeSeconds,
    guestUrl: guestUrl(req),
    sources: {
      navidrome: CONFIG.navidrome.enabled,
      soulseek: soulseekAvailable(),
      youtube: youtubeAvailable()
    },
    sourceOrder: CONFIG.sourceOrder,
    fallbackMode: CONFIG.fallback.mode,
    // Effets de l'ecran de lecture (et barre de reactions des invites)
    display: Object.assign({ reactionsList: REACTIONS }, CONFIG.display)
  });
});

// QR code de la page invité, affiché sur l'écran de lecture.
// Genere a la volee, sans dependance ni acces internet.
app.get('/api/qr', (req, res) => {
  try {
    const taille = Math.min(600, Math.max(120, parseInt(req.query.size, 10) || 320));
    const m = parseInt(req.query.margin, 10);
    const marge = Number.isNaN(m) ? 4 : Math.min(4, Math.max(0, m));
    res.set('Content-Type', 'image/svg+xml; charset=utf-8');
    res.set('Cache-Control', 'no-store');   // l'adresse du serveur peut changer
    res.send(qrSvg(guestUrl(req), taille, marge));
  } catch (error) {
    console.error('QR code : génération impossible —', error.message);
    res.status(500).json({ error: error.message });
  }
});

// Connexion d'un utilisateur listé (par nom)
// L'invité se connecte avec son seul code : pas de nom à saisir.
app.post('/api/guest/login', (req, res) => {
  const user = findUserByPassword(req.body && req.body.password);
  if (!user) {
    return res.status(403).json({ error: "Code inconnu — demandez le vôtre à l'organisateur" });
  }
  linkDevice(req, res, user);
  res.json(guestView(user));
});

// Open party : l'invité choisit son pseudo, sans code. Un appareil déjà
// inscrit retrouve son pseudo (existing: true), quel que soit celui demandé.
app.post('/api/guest/join', (req, res) => {
  if (!CONFIG.openParty) {
    return res.status(403).json({ error: "L'accès libre est fermé : demandez un code à l'organisateur" });
  }

  const known = findUserById(state.devices.get(deviceIdFrom(req)));
  if (known) return res.json(Object.assign({ existing: true }, guestView(known)));

  const name = normalizeName(req.body && req.body.name);
  if (!name) return res.status(400).json({ error: 'Entrez un pseudo' });
  // « Admin » signe les ajouts de l'organisateur sur l'écran de lecture
  if (nameKey(name) === 'admin' || findUserByName(name)) {
    return res.status(409).json({ error: 'Ce pseudo est déjà pris, choisissez-en un autre' });
  }

  const result = createUser(name);
  if (result.error) return res.status(400).json({ error: result.error });

  linkDevice(req, res, result.user);
  console.log(`🎉 Open party : ${result.user.name} a rejoint la soirée`);
  res.json(guestView(result.user));
});

// Infos d'un utilisateur
app.get('/api/guest/info/:userId', (req, res) => {
  const user = findUserById(req.params.userId);
  if (!user) {
    return res.status(403).json({ error: 'Utilisateur non autorisé' });
  }

  res.json(guestView(user));
});

// ============= ECRAN DE LECTURE : FIL D'EVENEMENTS =============
// Annonces d'ajout et reactions des invites, relues par l'ecran de lecture
// (GET /api/feed?since=N, environ chaque seconde). Seuls les derniers
// evenements sont gardes : un ecran ouvert plus tard ne rejoue pas la soiree.
const FEED_MAX = 100;
const REACTIONS = ['🔥', '❤️', '😂'];
const REACTION_MIN_INTERVAL_MS = 1500;   // entre deux reactions d'un meme invite
let feedSeq = 0;
let feed = [];

function pushFeed(event) {
  feedSeq += 1;
  feed.push(Object.assign({ seq: feedSeq, at: Date.now() }, event));
  if (feed.length > FEED_MAX) feed = feed.slice(-FEED_MAX);
}

app.get('/api/feed', (req, res) => {
  const since = parseInt(req.query.since, 10);
  // Premier appel, ou serveur redemarre depuis : on part de maintenant
  if (!Number.isFinite(since) || since > feedSeq) {
    return res.json({ seq: feedSeq, events: [] });
  }
  res.json({ seq: feedSeq, events: feed.filter(event => event.seq > since) });
});

app.post('/api/reaction', (req, res) => {
  if (!CONFIG.display.reactions) {
    return res.status(404).json({ error: 'Réactions désactivées' });
  }

  const { userId, emoji } = req.body || {};
  const user = findUserById(userId);
  if (!user) return res.status(403).json({ error: 'Utilisateur non autorisé' });
  if (!REACTIONS.includes(emoji)) return res.status(400).json({ error: 'Réaction inconnue' });

  // Un pouce qui s'emballe ne doit pas noyer l'ecran
  const now = Date.now();
  if (user.lastReactionAt && now - user.lastReactionAt < REACTION_MIN_INTERVAL_MS) {
    return res.status(429).json({ error: 'Doucement !' });
  }
  user.lastReactionAt = now;

  pushFeed({ type: 'reaction', emoji });
  res.json({ success: true });
});

// ---- Recherche et ajout : logique commune aux invités et à l'admin ----

// Fonction de recherche et disponibilité de chaque source
const SOURCES = {
  navidrome: { search: searchNavidrome, available: () => CONFIG.navidrome.enabled },
  youtube: { search: searchYoutube, available: youtubeAvailable },
  soulseek: { search: searchSoulseek, available: soulseekAvailable }
};

// Les sources disponibles sont interrogées dans l'ordre de CONFIG.sourceOrder :
//   - la 2e seulement si la 1re renvoie moins de SEARCH_MIN_RESULTS résultats ;
//   - la 3e seulement si les deux premières n'ont rien renvoyé.
// Les résultats s'additionnent, doublons retirés.
const SEARCH_MIN_RESULTS = 3;

async function runSearch(query, signal) {
  const ordre = CONFIG.sourceOrder.filter(nom => SOURCES[nom].available());
  const interrogees = [];
  const results = [];
  const dejaVus = new Set();
  let trouves = 0;            // résultats renvoyés par les sources (cache non compté)
  let cacheAjoute = false;

  // Morceaux déjà joués et gardés en cache : disponibles tout de suite, ils
  // passent avant ceux qu'il faudrait télécharger.
  const ajouterCache = () => {
    if (cacheAjoute) return;
    cacheAjoute = true;
    ajouter(chercherCache(query));
  };

  // Garde les morceaux que les sources précédentes n'ont pas déjà proposés
  const ajouter = (tracks, garderVersions = false) => {
    const connus = garderVersions ? new Set(dejaVus) : dejaVus;
    for (const track of tracks) {
      const cle = trackKey(track);
      if (connus.has(cle)) continue;
      dejaVus.add(cle);
      results.push(track);
    }
  };

  for (const nom of ordre) {
    if (signal && signal.aborted) break;
    if (interrogees.length === 1 && trouves >= SEARCH_MIN_RESULTS) break;
    if (interrogees.length === 2 && trouves > 0) break;

    if (isDownloadSource(nom)) ajouterCache();
    interrogees.push(nom);
    const tracks = await SOURCES[nom].search(query, signal);
    trouves += tracks.length;
    // Navidrome : les versions d'un même titre (albums différents) restent listées
    ajouter(tracks, nom === 'navidrome');
  }
  ajouterCache();

  return {
    results,
    searchedSoulseek: interrogees.includes('soulseek'),
    searchedYoutube: interrogees.includes('youtube')
  };
}

// Vue client d'un résultat. Le lien slsk:// reste côté serveur : il révèle le
// pseudo d'un pair. inPlaylist grisè le bouton « Ajouter » plutôt que de
// laisser cliquer pour un refus.
function searchResultView(track) {
  const vue = publicTrack(track, false);
  if (tooLong(track.duration)) vue.tooLong = true;   // grisé côté invité
  const doublon = findPlaylistDuplicate(track);
  if (doublon) {
    vue.inPlaylist = true;
    vue.alreadyPlayed = Boolean(doublon.played);
  }
  return vue;
}

// Piste prête à entrer dans la file. `user` vaut null pour l'admin.
// L'erreur levée porte son propre statut HTTP.
function buildPlaylistEntry(song, user) {
  const playlistEntry = {
    ...song,
    lyrics: null,           // renseigné en arrière-plan, voir plus bas
    lyricsState: 'pending',
    addedBy: user ? user.name : 'Admin',
    addedById: user ? user.id : null,
    addedAt: Date.now(),
    played: false
  };

  // Le client n'envoie qu'une vue publique : on récupère le lien slsk:// ou
  // l'identifiant YouTube depuis les résultats gardés côté serveur.
  if (isDownloadSource(song.source)) {
    const known = remoteResults.get(song.id);
    if (!known || known.source !== song.source) {
      const expire = new Error(`Résultat ${sourceName(song)} expiré, relancez la recherche`);
      expire.status = 400;
      throw expire;
    }
    if (known.slskLink) playlistEntry.slskLink = known.slskLink;
    if (known.username) playlistEntry.username = known.username;
    if (known.youtubeId) playlistEntry.youtubeId = known.youtubeId;
    if (known.coverUrl) playlistEntry.coverUrl = known.coverUrl;
    if (known.cacheKey) playlistEntry.cacheKey = known.cacheKey;
  }

  // Les paroles ne doivent pas retarder la réponse : LRCLIB peut enchaîner
  // plusieurs requêtes, on le fait en arrière-plan.
  fetchLyricsFor(playlistEntry);
  return playlistEntry;
}

function insertPlaylistEntry(playlistEntry, user) {
  playlistEntry.addedAt = Date.now();

  // Invité : ordre par tours. Admin : à la fin, comme avant.
  if (user && state.playlist.length) {
    playlistEntry.priority = isPrioritySong(user);
    const position = fairInsertIndex(user.id, playlistEntry.priority);
    state.playlist.splice(position, 0, playlistEntry);   // toujours après le morceau courant
  } else {
    state.playlist.push(playlistEntry);
  }

  // Pas de pochette (Navidrome) : recherche de secours en arrière-plan.
  // Les téléchargements la cherchent une fois le fichier lu (tags d'abord).
  if (!playlistEntry.coverArt && !isDownloadSource(playlistEntry.source)) {
    fallbackCoverForStream(playlistEntry);
  }

  // Une chanson vient d'arriver : la musique d'attente doit s'effacer,
  // tout de suite s'il s'agit d'une webradio.
  majAttente();
}

// Ajout par l'admin : immédiat, le téléchargement suit en arrière-plan
function addToPlaylist(song) {
  const entry = buildPlaylistEntry(song, null);
  insertPlaylistEntry(entry, null);
  if (isDownloadSource(entry.source)) queueDownload(entry);
  return entry;
}

// ---- Ajout par un invité ----
// Une chanson à télécharger n'entre dans la playlist qu'une fois le fichier
// là et lisible. L'ajout en cours est gardé sur l'invité (user.addJob) : sa
// page le suit, et le retrouve après un rechargement.
//   state : 'pending' | 'done' | 'failed'
//   step  : 'queued' | 'downloading' | 'retry' | 'otherUser' | 'youtube' | 'lastTry'

function addJobView(user) {
  const job = user.addJob;
  if (!job) return null;
  const { id, state: etat, step, title, error, duplicate, isTooLong } = job;
  return { id, state: etat, step, title, error, duplicate, tooLong: isTooLong };
}

// Même chanson en cours d'ajout par quelqu'un : renvoie l'invité, ou null
function findPendingAdd(song) {
  const cle = trackKey(song);
  for (const user of state.users.values()) {
    const job = user.addJob;
    if (job && job.state === 'pending'
        && (job.songId === song.id || (cle !== '|' && job.key === cle))) return user;
  }
  return null;
}

// 409 si la chanson est déjà dans la playlist ou en cours d'ajout, sinon null
function duplicateError(song) {
  const doublon = findPlaylistDuplicate(song);
  if (doublon) {
    const qui = doublon.addedBy ? ` par ${doublon.addedBy}` : '';
    return doublon.played
      ? `« ${doublon.title} » est déjà passée ce soir`
      : `« ${doublon.title} » est déjà dans la playlist, ajoutée${qui}`;
  }
  const enCours = findPendingAdd(song);
  return enCours ? `« ${song.title} » est déjà en cours d'ajout par ${enCours.name}` : null;
}

// La chanson est prête : elle entre dans la file et compte pour l'invité
function commitGuestEntry(entry, user) {
  insertPlaylistEntry(entry, user);
  if (CONFIG.display.addToast) {
    pushFeed({ type: 'add', name: user.name, title: entry.title, artist: entry.artist });
  }
  user.totalAdded = (user.totalAdded || 0) + 1;
  user.lastAddTime = entry.addedAt;
}

function startGuestAdd(entry, user) {
  const job = {
    id: crypto.randomBytes(6).toString('hex'),
    state: 'pending', step: 'queued', title: entry.title,
    songId: entry.id, key: trackKey(entry)
  };
  user.addJob = job;

  const refuser = (error, details) => {
    discardDownload(entry.id, true);
    Object.assign(job, { state: 'failed', error }, details);
  };

  queueDownload(entry, {
    onStep: (step) => { job.step = step; },
    onDone: (error) => {
      if (error) {
        console.log(`Playlist : "${job.title}" non ajoutée pour ${user.name} (téléchargement échoué)`);
        return refuser(`« ${job.title} » n'a pas pu être téléchargée (${guestFailureReason(error.message)}). `
          + "Elle n'a pas été ajoutée et votre quota n'a pas changé.");
      }
      if (!state.users.has(user.id)) return refuser('Accès retiré');   // retiré par l'admin entre-temps

      // Titre, artiste et durée viennent maintenant du fichier : on revérifie
      if (tooLong(entry.duration)) return refuser(tooLongReason(entry.title, entry.duration), { isTooLong: true });
      const doublon = findPlaylistDuplicate(entry);
      if (doublon) return refuser(`« ${doublon.title} » est déjà dans la playlist`, { duplicate: true });

      commitGuestEntry(entry, user);
      Object.assign(job, { state: 'done', title: entry.title });
    }
  });
}

// Search songs (réservé aux utilisateurs listés)
app.get('/api/search', async (req, res) => {
  const { q, userId } = req.query;

  // Le client peut relancer ou annuler : on coupe alors sockseek au lieu de
  // laisser tourner une recherche dont plus personne n'attend le resultat.
  const abort = new AbortController();
  let finished = false;
  req.on('close', () => {
    if (!finished) abort.abort();
  });

  const user = findUserById(userId);
  if (!user) {
    return res.status(403).json({ error: 'Utilisateur non autorisé' });
  }

  if (!q || q.length < 2) {
    return res.status(400).json({ error: 'Query trop court' });
  }

  try {
    const { results, searchedSoulseek, searchedYoutube } = await runSearch(q, abort.signal);

    if (abort.signal.aborted) return;   // client parti : plus rien a renvoyer

    finished = true;
    res.json({
      results: results.map(searchResultView),
      searchedSoulseek,
      searchedYoutube,
      canAdd: canUserAddSong(user),
      userAddedCount: pendingSongs(user).length,
      maxSongMinutes: CONFIG.maxSongMinutes
    });
  } catch (error) {
    if (abort.signal.aborted) return;   // recherche annulee par le client
    finished = true;
    res.status(500).json({ error: error.message });
  }
});

// Add song to playlist (réservé aux utilisateurs listés)
app.post('/api/playlist/add', async (req, res) => {
  const { song, userId } = req.body;

  if (!song) {
    return res.status(400).json({ error: 'Song requis' });
  }

  const user = findUserById(userId);
  if (!user) {
    return res.status(403).json({ error: 'Utilisateur non autorisé' });
  }

  // Un ajout à la fois : le précédent doit d'abord aboutir ou échouer
  if (user.addJob && user.addJob.state === 'pending') {
    return res.status(423).json({ error: 'Un ajout est déjà en cours', job: addJobView(user) });
  }

  // Doublon : on refuse avant de toucher au quota de l'invité
  const doublon = duplicateError(song);
  if (doublon) return res.status(409).json({ duplicate: true, error: doublon });

  // Durée max : la copie gardée côté serveur fait foi quand elle existe
  const known = isDownloadSource(song.source) ? remoteResults.get(song.id) : null;
  const duree = Number((known && known.duration) || song.duration) || 0;
  if (tooLong(duree)) {
    return res.status(400).json({ tooLong: true, error: tooLongReason(song.title, duree) });
  }

  const canAdd = canUserAddSong(user);
  if (!canAdd.allowed) {
    return res.status(429).json({ error: canAdd.reason });
  }

  try {
    const entry = buildPlaylistEntry(song, user);

    // À télécharger : la page suit l'ajout jusqu'à son issue. Un morceau en
    // cache est prêt tout de suite.
    if (isDownloadSource(entry.source)) {
      startGuestAdd(entry, user);
      const job = addJobView(user);
      if (job.state === 'failed') {
        return res.status(job.duplicate ? 409 : 400).json(job);
      }
      if (job.state === 'pending') return res.status(202).json({ pending: true, job });
    } else {
      commitGuestEntry(entry, user);
    }

    res.json({
      success: true,
      playlistLength: state.playlist.length,
      yourSongsCount: pendingSongs(user).length
    });
  } catch (error) {
    res.status(error.status || 500).json({ error: error.message });
  }
});

// Suivi de l'ajout en cours (ou du dernier) d'un invité
app.get('/api/playlist/add/:userId', (req, res) => {
  const user = findUserById(req.params.userId);
  if (!user) return res.status(403).json({ error: 'Utilisateur non autorisé' });
  res.json({ job: addJobView(user) });
});

// Retrait par l'invite d'une de ses propres chansons : erreur de selection,
// mauvaise version, changement d'avis. Tant qu'elle n'est pas passee, elle ne
// lui coute rien : quota et delai d'ajout lui sont rendus (meme logique qu'un
// telechargement echoue). Il ne peut toucher qu'a ses chansons, et jamais a
// celle qui joue.
app.post('/api/playlist/remove', (req, res) => {
  const { songId, userId } = req.body || {};

  const user = findUserById(userId);
  if (!user) {
    return res.status(403).json({ error: 'Utilisateur non autorisé' });
  }

  const index = state.playlist.findIndex((track, i) =>
    String(track.id) === String(songId)
    && track.addedById === user.id
    && !track.played
    && i !== state.currentTrackIndex);

  if (index === -1) {
    return res.status(404).json({
      error: 'Chanson introuvable : déjà jouée, en cours de lecture ou déjà retirée'
    });
  }

  const removed = removePlaylistIndex(index);
  // Pas de notice : l'invite vient de faire le geste, il n'a pas besoin
  // qu'on le lui raconte.
  refundUserCredit(removed);

  console.log(`Playlist : "${removed.title}" retirée par ${user.name} — crédit rendu`);

  res.json({
    success: true,
    playlistLength: state.playlist.length,
    yourSongsCount: pendingSongs(user).length,
    canAdd: canUserAddSong(user)
  });
});

// Get playlist
app.get('/api/playlist', (req, res) => {
  // Le morceau courant a été supprimé et on veut le rejouer : on le récupère.
  // Conditionné à la lecture en cours, sinon la fin de playlist relancerait
  // aussitôt le téléchargement qu'elle vient de supprimer.
  const current = state.playlist[state.currentTrackIndex];
  if (current && isDownloadSource(current.source) && state.isPlaying
      && downloadStatus(current.id) === 'deleted') {
    downloads.delete(current.id);
    queueDownload(current);
  }

  // C'est aussi le battement de coeur de la musique d'attente : elle
  // demarre, cede la place ou avance ici, sans minuterie dediee.
  majAttente();

  res.json({
    playlist: state.playlist.map((track, index) =>
      publicTrack(track, index === state.currentTrackIndex)),
    currentIndex: state.currentTrackIndex,
    isPlaying: state.isPlaying,
    playbackTime: state.playbackTime,
    seekSeq: state.seekSeq,
    fadeSeconds: CONFIG.fadeSeconds,
    fallback: attenteView()
  });
});

// ============= API ADMIN =============

// Lire les réglages globaux
app.get('/api/admin/settings', (req, res) => {
  res.json({
    maxSongsPerUser: CONFIG.maxSongsPerUser,
    cooldownMinutes: CONFIG.cooldownMinutes,
    shortQueueSongs: CONFIG.shortQueueSongs,
    maxSongMinutes: CONFIG.maxSongMinutes,
    openParty: CONFIG.openParty,
    fadeSeconds: CONFIG.fadeSeconds,
    soulseekSearchSeconds: Math.round(CONFIG.soulseek.searchTimeMs / 1000),
    sourceOrder: CONFIG.sourceOrder
  });
});

// Modifier les réglages globaux (appliqués immédiatement, y compris aux quotas en cours)
app.put('/api/admin/settings', (req, res) => {
  const body = req.body || {};

  if (body.maxSongsPerUser !== undefined) {
    const max = Number(body.maxSongsPerUser);
    if (!Number.isInteger(max) || max < 0 || max > 100) {
      return res.status(400).json({ error: 'Max chansons : nombre entier entre 0 et 100' });
    }
    CONFIG.maxSongsPerUser = max;
  }

  if (body.cooldownMinutes !== undefined) {
    const cd = Number(body.cooldownMinutes);
    if (!Number.isFinite(cd) || cd < 0 || cd > 1440) {
      return res.status(400).json({ error: 'Cooldown : entre 0 et 1440 minutes' });
    }
    CONFIG.cooldownMinutes = Math.round(cd * 100) / 100;
  }

  if (body.shortQueueSongs !== undefined) {
    const seuil = Number(body.shortQueueSongs);
    if (!Number.isInteger(seuil) || seuil < 0 || seuil > 50) {
      return res.status(400).json({ error: 'File courte : nombre entier entre 0 et 50' });
    }
    CONFIG.shortQueueSongs = seuil;
  }

  if (body.maxSongMinutes !== undefined) {
    const duree = Number(body.maxSongMinutes);
    if (!Number.isFinite(duree) || duree < 0 || duree > 120) {
      return res.status(400).json({ error: 'Durée max : entre 0 et 120 minutes' });
    }
    CONFIG.maxSongMinutes = Math.round(duree * 10) / 10;
  }

  if (body.openParty !== undefined) {
    if (typeof body.openParty !== 'boolean') {
      return res.status(400).json({ error: 'Open party : true ou false attendu' });
    }
    CONFIG.openParty = body.openParty;
  }

  if (body.fadeSeconds !== undefined) {
    const fade = Number(body.fadeSeconds);
    if (!Number.isFinite(fade) || fade < 0 || fade > 15) {
      return res.status(400).json({ error: 'Fondu : entre 0 et 15 secondes' });
    }
    CONFIG.fadeSeconds = Math.round(fade * 10) / 10;
  }

  if (body.soulseekSearchSeconds !== undefined) {
    const delai = Number(body.soulseekSearchSeconds);
    if (!Number.isFinite(delai) || delai < 5 || delai > 120) {
      return res.status(400).json({ error: 'Délai de recherche Soulseek : entre 5 et 120 secondes' });
    }
    CONFIG.soulseek.searchTimeMs = Math.round(delai) * 1000;
  }

  if (body.sourceOrder !== undefined) {
    const ordre = body.sourceOrder;
    if (!Array.isArray(ordre) || ordre.length !== DEFAULT_SOURCE_ORDER.length
      || !DEFAULT_SOURCE_ORDER.every(nom => ordre.includes(nom))) {
      return res.status(400).json({ error: `Priorité des sources : ${DEFAULT_SOURCE_ORDER.join(', ')}, chacune une fois` });
    }
    CONFIG.sourceOrder = [...ordre];
  }

  console.log(`⚙ Réglages mis à jour : max=${CONFIG.maxSongsPerUser}, cooldown=${CONFIG.cooldownMinutes}min,`
    + ` file courte=${CONFIG.shortQueueSongs}, durée max=${CONFIG.maxSongMinutes}min, fondu=${CONFIG.fadeSeconds}s,`
    + ` open party=${CONFIG.openParty ? 'oui' : 'non'},`
    + ` recherche Soulseek=${CONFIG.soulseek.searchTimeMs / 1000}s,`
    + ` sources=${CONFIG.sourceOrder.join(' > ')}`);

  res.json({
    success: true,
    maxSongsPerUser: CONFIG.maxSongsPerUser,
    cooldownMinutes: CONFIG.cooldownMinutes,
    shortQueueSongs: CONFIG.shortQueueSongs,
    maxSongMinutes: CONFIG.maxSongMinutes,
    openParty: CONFIG.openParty,
    fadeSeconds: CONFIG.fadeSeconds,
    soulseekSearchSeconds: Math.round(CONFIG.soulseek.searchTimeMs / 1000),
    sourceOrder: CONFIG.sourceOrder
  });
});

// ---- Musique d'attente ----

function reglagesAttenteView() {
  const f = CONFIG.fallback;
  const fb = state.fallback;

  return {
    mode: f.mode,
    radioUrl: f.radioUrl,
    radioName: f.radioName,
    radioHls: f.radioHls,
    playlistId: f.playlistId,
    playlistName: f.playlistName,
    shuffle: f.shuffle,
    configured: attenteConfiguree(),
    navidrome: CONFIG.navidrome.enabled,
    hlsDisponible: hlsInstalle(),
    status: {
      playing: fb.playing,
      handOver: fb.handOver,
      queueLength: fb.queue.length,
      position: fb.queue.length ? fb.index + 1 : 0,
      title: fb.track ? fb.track.title : null,
      artist: fb.track ? fb.track.artist : null,
      error: fb.error
    }
  };
}

app.get('/api/admin/fallback', (req, res) => {
  res.json(reglagesAttenteView());
});

// Playlists disponibles dans Navidrome, pour la liste déroulante
app.get('/api/admin/fallback/playlists', async (req, res) => {
  if (!CONFIG.navidrome.enabled) {
    return res.status(400).json({ error: 'Navidrome est désactivé dans le .env' });
  }

  try {
    res.json({ playlists: await navidromePlaylists() });
  } catch (error) {
    console.error('Navidrome : playlists indisponibles —', error.message);
    res.status(502).json({ error: error.message });
  }
});

// Interroge une adresse de flux : répond-elle du son, et de quelle sorte ?
// Sert au bouton « Tester » comme à l'enregistrement du réglage.
async function sonderFlux(url) {
  const essai = await axios.get(url, {
    responseType: 'stream',
    timeout: 8000,
    maxRedirects: 5,
    headers: { 'User-Agent': 'Jukebox', 'Icy-MetaData': '0' },
    validateStatus: status => status >= 200 && status < 400
  });

  const type = String(essai.headers['content-type'] || '').toLowerCase();
  const nom = essai.headers['icy-name'] || null;
  essai.data.destroy();   // on voulait juste savoir si ça répond

  return { contentType: type, name: nom, hls: estHls(type, url) };
}

// Vérifie qu'une adresse de webradio répond bien du son, avant la soirée
app.post('/api/admin/fallback/test', async (req, res) => {
  const url = String((req.body && req.body.url) || '').trim();
  if (!/^https?:\/\//i.test(url)) {
    return res.status(400).json({ error: 'Adresse invalide (http:// ou https://)' });
  }

  let sonde;
  try {
    sonde = await sonderFlux(url);
  } catch (error) {
    return res.status(502).json({ error: `Flux injoignable (${error.message})` });
  }

  if (!sonde.hls && !/audio|ogg|octet-stream|video\/mp2t/.test(sonde.contentType)) {
    return res.status(400).json({
      error: `Le serveur répond « ${sonde.contentType || 'type inconnu'} », pas du son.`
           + ' Vérifiez que c\'est bien l\'adresse du flux, pas celle du site.'
    });
  }

  res.json({
    success: true,
    contentType: sonde.contentType,
    name: sonde.name,
    hls: sonde.hls,
    // hls.js absent : un flux .m3u8 ne sortira que sur Safari. Mieux vaut
    // le dire maintenant qu'en pleine soirée.
    hlsPret: sonde.hls ? hlsInstalle() : true
  });
});

app.put('/api/admin/fallback', async (req, res) => {
  const body = req.body || {};
  const f = CONFIG.fallback;

  const mode = body.mode === undefined ? f.mode : String(body.mode);
  if (!['off', 'radio', 'playlist'].includes(mode)) {
    return res.status(400).json({ error: 'Mode inconnu' });
  }

  const radioUrl = body.radioUrl === undefined ? f.radioUrl : String(body.radioUrl).trim();
  const playlistId = body.playlistId === undefined ? f.playlistId : String(body.playlistId).trim();

  if (mode === 'radio' && !/^https?:\/\//i.test(radioUrl)) {
    return res.status(400).json({ error: 'Adresse du flux invalide (http:// ou https://)' });
  }
  if (mode === 'playlist') {
    if (!CONFIG.navidrome.enabled) {
      return res.status(400).json({ error: 'Navidrome est désactivé dans le .env' });
    }
    if (!playlistId) return res.status(400).json({ error: 'Choisissez une playlist' });
  }

  const ancienneListe = f.playlistId;
  const ancienMelange = f.shuffle;
  const ancienneRadio = f.radioUrl;

  f.mode = mode;
  f.radioUrl = radioUrl;
  f.playlistId = playlistId;
  if (body.radioName !== undefined) f.radioName = String(body.radioName).trim().slice(0, 60);
  if (body.shuffle !== undefined) f.shuffle = Boolean(body.shuffle);
  if (body.playlistName !== undefined) f.playlistName = String(body.playlistName).trim().slice(0, 80);

  // Playlist changée (ou ordre de lecture) : la file d'attente est à refaire
  if (f.playlistId !== ancienneListe || f.shuffle !== ancienMelange) {
    state.fallback.queue = [];
    state.fallback.index = 0;
    state.fallback.loadedFrom = null;
    state.fallback.error = null;
    prochainEssaiAttente = 0;   // l'organisateur veut un essai tout de suite
  }

  // HLS ou son brut ? Le lecteur doit le savoir avant de jouer. On le
  // demande au serveur de la radio ; s'il ne répond pas, l'extension de
  // l'adresse tranche.
  if (radioUrl !== ancienneRadio) state.fallback.radioMeta = null;   // titre d'une autre radio

  if (mode === 'radio' && radioUrl !== ancienneRadio) {
    f.radioHls = estHls(null, radioUrl);
    try {
      f.radioHls = (await sonderFlux(radioUrl)).hls;
    } catch (error) {
      console.error('Webradio : sondage impossible —', error.message);
    }
  }

  // Changer de mode en pleine attente : on repart de la nouvelle source
  if (state.fallback.playing) {
    state.fallback.track = null;
    if (!attenteConfiguree()) arreterAttente();
  }

  enregistrerReglagesAttente();
  majAttente();

  // La playlist est chargée maintenant : l'organisateur voit tout de suite
  // si elle est lisible, au lieu de le découvrir au premier silence.
  if (f.mode === 'playlist') {
    await chargerFileAttente();
    majAttente();   // la file est là : l'attente peut désigner sa piste
  }

  console.log(`⚙ Musique d'attente : ${f.mode === 'off' ? 'désactivée'
    : f.mode === 'radio' ? `webradio ${f.radioUrl}${f.radioHls ? ' (HLS)' : ''}`
    : `playlist « ${f.playlistName || f.playlistId} »${f.shuffle ? ' (aléatoire)' : ''}`}`);

  res.json(Object.assign({ success: true }, reglagesAttenteView()));
});

// Liste complète des utilisateurs
app.get('/api/admin/users', (req, res) => {
  const users = Array.from(state.users.values())
    .sort((a, b) => a.createdAt - b.createdAt)
    .map(adminUserView);
  res.json({
    users,
    openParty: CONFIG.openParty,
    maxSongs: CONFIG.maxSongsPerUser,
    cooldownMinutes: CONFIG.cooldownMinutes
  });
});

// Ajouter un utilisateur
app.post('/api/admin/users', (req, res) => {
  const { name, password } = req.body || {};
  const result = createUser(name, password);
  if (result.error) {
    return res.status(400).json({ error: result.error });
  }
  res.json({ success: true, user: adminUserView(result.user) });
});

// Renommer un utilisateur
app.put('/api/admin/users/:id', (req, res) => {
  const user = findUserById(req.params.id);
  if (!user) return res.status(404).json({ error: 'Utilisateur introuvable' });

  const clean = normalizeName(req.body && req.body.name);
  if (!clean) return res.status(400).json({ error: 'Nom vide' });
  if (clean.length > 40) return res.status(400).json({ error: 'Nom trop long (40 caractères max)' });

  const existing = findUserByName(clean);
  if (existing && existing.id !== user.id) {
    return res.status(400).json({ error: 'Ce nom existe déjà' });
  }

  user.name = clean;
  res.json({ success: true, user: adminUserView(user) });
});

// Supprimer un utilisateur (révoque immédiatement son accès)
app.delete('/api/admin/users/:id', (req, res) => {
  const user = findUserById(req.params.id);
  if (!user) return res.status(404).json({ error: 'Utilisateur introuvable' });

  state.users.delete(user.id);
  res.json({ success: true });
});

// Réinitialiser le quota d'un utilisateur
// Nouveau code d'accès : celui choisi par l'organisateur, ou un code tiré au sort
app.post('/api/admin/users/:id/password', (req, res) => {
  const user = findUserById(req.params.id);
  if (!user) return res.status(404).json({ error: 'Utilisateur introuvable' });

  const code = prepareUserPassword(req.body && req.body.password, user);
  if (code.error) return res.status(400).json({ error: code.error });

  user.password = code.password;
  console.log(`🔑 Nouveau code pour ${user.name}`);
  res.json({ success: true, user: adminUserView(user) });
});

app.post('/api/admin/users/:id/reset', (req, res) => {
  const user = findUserById(req.params.id);
  if (!user) return res.status(404).json({ error: 'Utilisateur introuvable' });

  user.resetAt = Date.now();   // ses chansons en attente ne comptent plus
  user.totalAdded = 0;
  user.lastAddTime = 0;
  res.json({ success: true, user: adminUserView(user) });
});

// Applique une commande de lecture. Utilisee par l'admin (qui pilote) et par
// l'ecran de lecture (qui signale seulement la fin d'une piste).
function applyPlaybackAction(action, trackIndex, time) {
  const previousIndex = state.currentTrackIndex;
  const previousTrack = state.playlist[previousIndex];

  // ⏭ et ⏮ pendant la musique d'attente, sans chanson en file : ils
  // font defiler l'attente elle-meme plutot que de ne rien faire.
  if (state.fallback.playing && prochaineChanson() === -1
      && (action === 'next' || action === 'prev')) {
    if (action === 'next') attenteTerminee();
    else attentePrecedente();
    state.adminPaused = false;
    state.isPlaying = true;
    return {
      isPlaying: state.isPlaying,
      currentIndex: state.currentTrackIndex,
      playbackTime: state.playbackTime,
      seekSeq: state.seekSeq
    };
  }

  switch (action) {
    case 'play':
      state.isPlaying = true;
      state.adminPaused = false;
      // Relancer la lecture sur une file non vide, c'est reprendre la
      // chanson : l'attente rend la main.
      if (!state.fallback.playing && state.playlist[state.currentTrackIndex]) {
        state.guestActive = true;
      }
      break;
    case 'pause':
      state.isPlaying = false;
      state.adminPaused = true;
      break;
    case 'seek':
      state.playbackTime = time;
      state.seekSeq += 1;   // signale a l'ecran de lecture qu'il doit se caler
      break;
    case 'next':
      arreterAttente();
      state.adminPaused = false;
      if (state.currentTrackIndex >= state.playlist.length - 1) {
        // Dernier morceau terminé : on arrête et on libère sa copie locale.
        // La musique d'attente prendra le relais si elle est configurée.
        state.isPlaying = false;
        state.playbackTime = 0;
        state.guestActive = false;
        if (previousTrack) {
          previousTrack.played = true;
          discardPlayedTrack(previousTrack);
        }
        break;
      }
      state.currentTrackIndex += 1;
      state.playbackTime = 0;
      state.isPlaying = true;
      state.guestActive = true;
      if (state.playlist[state.currentTrackIndex]) {
        state.playlist[state.currentTrackIndex].played = true;
      }
      break;
    case 'prev':
      arreterAttente();
      state.adminPaused = false;
      state.currentTrackIndex = Math.max(state.currentTrackIndex - 1, 0);
      state.playbackTime = 0;
      state.isPlaying = true;
      state.guestActive = Boolean(state.playlist[state.currentTrackIndex]);
      break;
    case 'goto':
      arreterAttente();
      state.adminPaused = false;
      state.currentTrackIndex = trackIndex;
      state.playbackTime = 0;
      state.isPlaying = true;
      state.guestActive = true;
      if (state.playlist[state.currentTrackIndex]) {
        state.playlist[state.currentTrackIndex].played = true;
      }
      break;
  }

  // On quitte un morceau Soulseek : sa copie locale n'a plus de raison d'être
  if (state.currentTrackIndex !== previousIndex) {
    discardPlayedTrack(previousTrack);

    // Le morceau suivant doit être prêt : on relance son téléchargement
    // s'il avait été supprimé lors d'un passage précédent.
    const upcoming = state.playlist[state.currentTrackIndex];
    if (upcoming && isDownloadSource(upcoming.source) && downloadStatus(upcoming.id) === 'deleted') {
      downloads.delete(upcoming.id);
      queueDownload(upcoming);
    }

    state.trackStartedAt = Date.now();
  }

  // Le silence appelle la musique d'attente ; une chanson la renvoie.
  majAttente();

  return {
    isPlaying: state.isPlaying,
    currentIndex: state.currentTrackIndex,
    playbackTime: state.playbackTime,
    seekSeq: state.seekSeq
  };
}

// Commandes de lecture : reservees a l'admin
app.post('/api/admin/playback', (req, res) => {
  const { action, trackIndex, time } = req.body;
  res.json({ success: true, state: applyPlaybackAction(action, trackIndex, time) });
});

// L'ecran de lecture ne commande rien : il rend compte. Fin de morceau,
// echec de lecture et position courante, pour la piste qu'il joue vraiment.
app.post('/api/player/event', (req, res) => {
  const { type, index, time, fallback } = req.body || {};

  // Evenements de la musique d'attente : elle n'a pas de place dans la
  // file, elle ne se repere donc pas par un index.
  if (fallback) {
    if (!state.fallback.playing) {
      return res.json({ ignored: true, currentIndex: state.currentTrackIndex });
    }

    if (type === 'position') {
      if (typeof time === 'number' && time >= 0) state.playbackTime = time;
      return res.json({ success: true });
    }

    if (type === 'ended' || type === 'failed') {
      const piste = state.fallback.track;
      console.log(`Attente : ${type === 'ended' ? 'fin' : 'échec'} de « `
        + `${(piste || {}).title || '?'} »`);

      // Une piste illisible ne doit pas boucler : on passe a la suivante.
      attenteTerminee();
      return res.json({ success: true, fallback: attenteView() });
    }

    return res.status(400).json({ error: 'Évènement inconnu' });
  }

  // Un evenement qui ne concerne pas la piste en cours est perime
  if (typeof index !== 'number' || index !== state.currentTrackIndex
      || state.fallback.playing) {
    return res.json({ ignored: true, currentIndex: state.currentTrackIndex });
  }

  if (type === 'position') {
    if (typeof time === 'number' && time >= 0) state.playbackTime = time;
    return res.json({ success: true });
  }

  if (type === 'ended' || type === 'failed') {
    // Garde-fou : personne ne fait defiler la playlist en enchainant les
    // requetes, un morceau doit avoir eu au moins quelques secondes.
    if (state.trackStartedAt && Date.now() - state.trackStartedAt < 3000) {
      return res.json({ ignored: true, currentIndex: state.currentTrackIndex });
    }

    console.log(`Lecture : ${type === 'ended' ? 'fin' : 'échec'} de « `
      + `${(state.playlist[index] || {}).title || '?'} » → piste suivante`);
    return res.json({ success: true, state: applyPlaybackAction('next') });
  }

  res.status(400).json({ error: 'Évènement inconnu' });
});

// Recherche (admin) : mêmes sources que côté invité, sans code ni quota
app.get('/api/admin/search', async (req, res) => {
  const { q } = req.query;

  // Le client peut relancer ou annuler : on coupe alors sockseek au lieu de
  // laisser tourner une recherche dont plus personne n'attend le resultat.
  const abort = new AbortController();
  let finished = false;
  req.on('close', () => {
    if (!finished) abort.abort();
  });

  if (!q || q.length < 2) {
    return res.status(400).json({ error: 'Query trop court' });
  }

  try {
    const { results, searchedSoulseek, searchedYoutube } = await runSearch(q, abort.signal);

    if (abort.signal.aborted) return;   // client parti : plus rien a renvoyer

    finished = true;
    res.json({
      results: results.map(searchResultView),
      searchedSoulseek,
      searchedYoutube
    });
  } catch (error) {
    if (abort.signal.aborted) return;   // recherche annulee par le client
    finished = true;
    res.status(500).json({ error: error.message });
  }
});

// Ajout à la playlist (admin) : autant de chansons que voulu, aucun quota,
// aucun délai d'attente. Le doublon reste refusé — deux entrées partageraient
// le même téléchargement, que la suppression de l'une effacerait sous l'autre.
app.post('/api/admin/playlist/add', (req, res) => {
  const song = req.body && req.body.song;

  if (!song) {
    return res.status(400).json({ error: 'Song requis' });
  }

  const doublon = duplicateError(song);
  if (doublon) return res.status(409).json({ duplicate: true, error: doublon });

  try {
    const entry = addToPlaylist(song);
    res.json({
      success: true,
      playlistLength: state.playlist.length,
      title: entry.title
    });
  } catch (error) {
    res.status(error.status || 500).json({ error: error.message });
  }
});

// Déplacer une piste dans la file (admin)
app.post('/api/admin/playlist/move', (req, res) => {
  const from = parseInt(req.body && req.body.from, 10);
  let to = parseInt(req.body && req.body.to, 10);

  if (!Number.isInteger(from) || from < 0 || from >= state.playlist.length) {
    return res.status(400).json({ error: 'Position de départ invalide' });
  }
  if (!Number.isInteger(to)) {
    return res.status(400).json({ error: 'Position d\'arrivée invalide' });
  }

  to = Math.max(0, Math.min(to, state.playlist.length - 1));
  if (from === to) {
    return res.json({ success: true, currentIndex: state.currentTrackIndex });
  }

  const [moved] = state.playlist.splice(from, 1);
  state.playlist.splice(to, 0, moved);

  // Le morceau en cours doit rester le morceau en cours, où qu'il atterrisse
  const current = state.currentTrackIndex;
  if (from === current) {
    state.currentTrackIndex = to;
  } else if (from < current && to >= current) {
    state.currentTrackIndex = current - 1;
  } else if (from > current && to <= current) {
    state.currentTrackIndex = current + 1;
  }

  res.json({ success: true, currentIndex: state.currentTrackIndex });
});

// Remove song from playlist (admin)
// Une chanson retiree avant d'avoir ete jouee n'a rien coute a la soiree :
// l'invite qui l'avait ajoutee recupere sa place dans le quota et son delai
// d'ajout. Une chanson deja passee (ou en cours) a eu son tour, elle reste
// comptee.
app.delete('/api/admin/playlist/:index', (req, res) => {
  const index = parseInt(req.params.index);
  if (index >= 0 && index < state.playlist.length) {
    const enLecture = index === state.currentTrackIndex;
    const removed = removePlaylistIndex(index);

    if (removed && removed.addedById && !removed.played && !enLecture) {
      const user = refundUserCredit(removed,
        `« ${removed.title} » a été retirée de la playlist par l'organisateur. `
        + 'Votre crédit vous a été rendu, vous pouvez ajouter une autre chanson.');
      if (user) {
        console.log(`Playlist : "${removed.title}" retirée par l'organisateur`
          + ` — crédit rendu à ${user.name}`);
      }
    }

    res.json({ success: true });
  } else {
    res.status(404).json({ error: 'Song not found' });
  }
});

// Clear playlist (admin) - conserve la liste des utilisateurs, remet les quotas à zéro
app.post('/api/admin/playlist/clear', (req, res) => {
  for (const track of state.playlist) {
    if (isDownloadSource(track.source)) discardDownload(track.id, true);
  }
  state.playlist = [];
  state.currentTrackIndex = 0;
  state.isPlaying = false;
  state.playbackTime = 0;
  state.guestActive = false;
  state.adminPaused = false;   // la soirée repart : l'attente reprend la main
  majAttente();
  for (const user of state.users.values()) {
    user.resetAt = 0;
    user.totalAdded = 0;
    user.lastAddTime = 0;
  }
  res.json({ success: true });
});

// ============= STREAMING =============
// Relais d'un flux distant. Le navigateur ne voit que le jukebox : même
// origine (le visualiseur de l'écran de lecture couperait le son d'une
// source distante), et une seule adresse à joindre pour les téléphones.
async function relayerFlux(url, req, res, etiquette) {
  // Le lecteur demande une plage d'octets (recherche dans le morceau,
  // reprise après une coupure) : on la relaie telle quelle.
  const headers = {};
  if (req.headers.range) headers.Range = req.headers.range;

  const proxyRes = await axios.get(url, {
    responseType: 'stream',
    headers,
    // Surtout pas de timeout ici : le navigateur cesse de lire dès que son
    // tampon est plein, parfois plusieurs minutes. Un timeout de socket
    // coupait alors le flux en plein morceau, et la lecture s'arrêtait
    // brutalement au milieu de la chanson.
    timeout: 0,
    maxRedirects: 5,
    validateStatus: status => status >= 200 && status < 400
  });

  res.status(proxyRes.status);
  for (const name of ['content-type', 'content-length', 'content-range',
                      'accept-ranges', 'etag', 'last-modified']) {
    const value = proxyRes.headers[name];
    if (value !== undefined) res.set(name, value);
  }
  if (proxyRes.headers['accept-ranges'] === undefined) res.set('Accept-Ranges', 'bytes');

  const upstream = proxyRes.data;

  // Onglet fermé ou changement de piste : on libère la connexion distante
  res.on('close', () => upstream.destroy());

  upstream.on('error', error => {
    console.error(`${etiquette} : flux interrompu —`, error.message);
    if (!res.headersSent) res.status(502).json({ error: 'Flux interrompu' });
    else res.destroy();
  });

  return upstream.pipe(res);
}

// ---- HLS (.m3u8) ----
// Un flux HLS n'est pas du son : c'est une liste de segments, renouvelée en
// continu. On la relaie en réécrivant chaque adresse pour qu'elle repasse
// par le jukebox — le navigateur ne joint ainsi qu'une seule origine, et le
// visualiseur de l'écran de lecture garde le droit d'écouter le son.

const HLS_TYPES = /mpegurl|m3u8/i;
const HLS_TTL_MS = 30 * 60 * 1000;

// Seules les adresses vues dans une liste qu'on a servie sont relayables :
// sans cette liste, la route deviendrait un relais ouvert vers n'importe quoi.
const hlsAutorisees = new Map();   // id -> { url, expire }

function hlsInscrire(url) {
  const id = crypto.createHash('sha1').update(url).digest('hex').slice(0, 16);

  if (hlsAutorisees.size > 5000) {
    const maintenant = Date.now();
    for (const [cle, v] of hlsAutorisees) {
      if (v.expire < maintenant) hlsAutorisees.delete(cle);
    }
  }

  hlsAutorisees.set(id, { url, expire: Date.now() + HLS_TTL_MS });
  return `/api/stream/hls/${id}`;
}

function estHls(contentType, url) {
  if (contentType && HLS_TYPES.test(contentType)) return true;
  return /\.m3u8(\?|$)/i.test(String(url || ''));
}

// Sans hls.js, un flux .m3u8 ne sort que sur Safari, qui le lit nativement.
function hlsInstalle() {
  try {
    require.resolve('hls.js/dist/hls.light.min.js');
    return true;
  } catch (error) {
    return false;
  }
}

// Réécrit les adresses d'une liste HLS : segments, sous-listes, clés.
function reecrireHls(texte, base) {
  const absolue = cible => {
    try { return hlsInscrire(new URL(cible, base).toString()); }
    catch (error) { return cible; }
  };

  return texte.split('\n').map(ligne => {
    const nette = ligne.trim();
    if (!nette) return ligne;

    // Les attributs URI="..." des balises (clé de chiffrement, init, pistes)
    if (nette.startsWith('#')) {
      return ligne.replace(/URI="([^"]+)"/g, (tout, cible) => `URI="${absolue(cible)}"`);
    }

    return absolue(nette);   // segment ou sous-liste
  }).join('\n');
}

async function servirListeHls(url, res) {
  const reponse = await axios.get(url, {
    responseType: 'text',
    timeout: 15000,
    maxRedirects: 5,
    headers: { 'User-Agent': 'Jukebox' },
    validateStatus: status => status >= 200 && status < 400
  });

  // L'adresse finale après redirections : c'est elle qui sert de base
  // aux adresses relatives de la liste.
  const base = (reponse.request && reponse.request.res && reponse.request.res.responseUrl) || url;

  res.set('Content-Type', 'application/vnd.apple.mpegurl');
  res.set('Cache-Control', 'no-store');
  res.send(reecrireHls(String(reponse.data), base));
}

// Segment, sous-liste ou clé d'un flux HLS déjà servi
app.get('/api/stream/hls/:id', async (req, res) => {
  const entree = hlsAutorisees.get(req.params.id);
  if (!entree || entree.expire < Date.now()) {
    hlsAutorisees.delete(req.params.id);
    return res.status(404).json({ error: 'Segment inconnu ou expiré' });
  }

  entree.expire = Date.now() + HLS_TTL_MS;   // flux encore écouté

  try {
    // Une sous-liste doit être réécrite à son tour, comme la liste maître
    if (/\.m3u8(\?|$)/i.test(entree.url)) return await servirListeHls(entree.url, res);

    await relayerFlux(entree.url, req, res, 'HLS');
  } catch (error) {
    console.error('HLS : segment injoignable —', error.message);
    if (!res.headersSent) res.status(502).json({ error: error.message });
  }
});

// hls.js, servi depuis les dépendances du projet : l'écran de lecture
// tourne souvent sur un réseau local sans accès à Internet.
app.get('/vendor/hls.js', (req, res) => {
  let fichier;
  try {
    fichier = require.resolve('hls.js/dist/hls.light.min.js');
  } catch (error) {
    return res.status(404).json({
      error: 'hls.js absent — lancez « npm install » pour lire les flux .m3u8'
    });
  }
  res.set('Cache-Control', 'public, max-age=86400');
  res.sendFile(fichier);
});

// Webradio d'attente. Un flux sans fin : ni plage d'octets, ni cache.
app.get('/api/stream/radio', async (req, res) => {
  const url = CONFIG.fallback.radioUrl;
  if (!url) return res.status(404).json({ error: 'Aucune webradio configurée' });

  try {
    // Flux HLS : on sert la liste des segments, réécrite
    if (CONFIG.fallback.radioHls) return await servirListeHls(url, res);

    const proxyRes = await axios.get(url, {
      responseType: 'stream',
      timeout: 0,
      maxRedirects: 5,
      // On demande les métadonnées ICY (titre en cours) : elles arrivent
      // mêlées au son, filtreIcy les retire avant l'envoi au lecteur.
      headers: { 'User-Agent': 'Jukebox', 'Icy-MetaData': '1' },
      validateStatus: status => status >= 200 && status < 400
    });

    // Adresse changée de nature depuis son enregistrement (redirection vers
    // un .m3u8) : on bascule plutôt que de servir une liste comme du son.
    if (estHls(proxyRes.headers['content-type'], url)) {
      proxyRes.data.destroy();
      CONFIG.fallback.radioHls = true;
      return await servirListeHls(url, res);
    }

    res.status(200);
    res.set('Content-Type', proxyRes.headers['content-type'] || 'audio/mpeg');
    res.set('Cache-Control', 'no-store');

    const upstream = proxyRes.data;
    res.on('close', () => upstream.destroy());
    upstream.on('error', error => {
      console.error('Webradio : flux interrompu —', error.message);
      if (!res.headersSent) res.status(502).json({ error: 'Flux interrompu' });
      else res.destroy();
    });

    // icy-metaint absent : la radio n'envoie pas de métadonnées, le son passe tel quel
    const metaint = parseInt(proxyRes.headers['icy-metaint'], 10);
    if (metaint > 0) {
      upstream.pipe(filtreIcy(metaint, brut => noterTitreRadio(url, brut))).pipe(res);
    } else {
      upstream.pipe(res);
    }
  } catch (error) {
    console.error('Webradio : injoignable —', error.message);
    state.fallback.error = `Webradio injoignable (${error.message})`;
    if (!res.headersSent) res.status(502).json({ error: state.fallback.error });
  }
});

// Piste de la playlist d'attente : elle n'est pas dans la file, elle a
// donc sa propre adresse de lecture.
app.get('/api/stream/attente/:id', async (req, res) => {
  const piste = state.fallback.queue.find(t => String(t.id) === String(req.params.id));
  if (!piste) return res.status(404).json({ error: 'Piste introuvable' });

  try {
    await relayerFlux(piste.streamUrl, req, res, 'Attente');
  } catch (error) {
    console.error('Attente : lecture impossible —', error.message);
    if (!res.headersSent) res.status(502).json({ error: error.message });
  }
});

app.get('/api/stream/:source/:id', async (req, res) => {
  const { source, id } = req.params;

  try {
    if (source === 'navidrome') {
      const song = state.playlist.find(s => s.source === 'navidrome' && s.id === id);
      if (!song) return res.status(404).json({ error: 'Piste introuvable' });

      return await relayerFlux(song.streamUrl, req, res, 'Navidrome');
    }

    if (isDownloadSource(source)) {
      const entry = downloads.get(id);

      if (!entry) {
        return res.status(404).json({ error: 'Piste inconnue', status: 'absent' });
      }

      // Morceau rejoué après suppression : on le récupère à nouveau
      if (entry.status === 'deleted') {
        const track = state.playlist.find(t => t.source === source && t.id === id);
        if (track) {
          downloads.delete(id);
          queueDownload(track);
          return res.status(425).json({ error: 'Nouveau téléchargement', status: 'pending' });
        }
      }

      if (entry.status === 'pending' || entry.status === 'downloading') {
        // 425 Too Early : le lecteur réessaiera quand le fichier sera là
        return res.status(425).json({
          error: 'Téléchargement en cours',
          status: entry.status
        });
      }

      if (entry.status !== 'ready' || !entry.file) {
        return res.status(404).json({
          error: entry.error || 'Fichier indisponible',
          status: entry.status
        });
      }

      // sendFile gère l'en-tête Range : la barre de progression reste utilisable
      return res.sendFile(entry.file, error => {
        if (error && !res.headersSent) {
          res.status(404).json({ error: 'Fichier illisible' });
        }
      });
    }

    res.status(400).json({ error: 'Source inconnue' });
  } catch (error) {
    console.error('Stream error:', error.message);
    if (!res.headersSent) res.status(500).json({ error: error.message });
  }
});

// Pochette d'un fichier téléchargé (Soulseek, YouTube Music ou cache)
app.get('/api/cover/soulseek/:id', (req, res) => {
  const entry = downloads.get(req.params.id);

  if (!entry || !entry.cover) {
    return res.status(404).json({ error: 'Pas de pochette' });
  }

  res.sendFile(entry.cover, error => {
    if (error && !res.headersSent) res.status(404).end();
  });
});

// Pochette de secours (Deezer) d'une piste en streaming
app.get('/api/cover/lookup/:key', (req, res) => {
  if (!/^cache-[0-9a-f]{12}$/.test(req.params.key)) return res.status(404).end();
  res.sendFile(path.join(COVER_LOOKUP_DIR, req.params.key + '.jpg'), error => {
    if (error && !res.headersSent) res.status(404).end();
  });
});

// Serve static files
app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});

app.get('/guest', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'guest.html'));
});

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'player.html'));
});

// ============= START SERVER =============
const PORT = process.env.PORT || 3000;
app.listen(PORT, async () => {
  console.log(`🎵 Jukebox server running on port ${PORT}`);
  console.log(`Admin: http://localhost:${PORT}/admin`);
  console.log(`Guest: http://localhost:${PORT}/guest`);
  // Le QR reprend l'adresse par laquelle l'écran de lecture est ouvert ;
  // celle-ci ne sert que si cet écran est ouvert en « localhost ».
  console.log(`Adresse invité sur le réseau local → ${guestUrl()}`);
  console.log(`Player: http://localhost:${PORT}`);
  console.log('\nConfiguration:');
  console.log(`- Max songs per user: ${CONFIG.maxSongsPerUser}`);
  console.log(`- Cooldown: ${CONFIG.cooldownMinutes} minutes`);
  console.log(`- File courte: ${CONFIG.shortQueueSongs > 0 ? 'moins de ' + CONFIG.shortQueueSongs + ' chansons à venir = ajout libre' : 'désactivée'}`);
  console.log(`- Priorité: ${CONFIG.priorityFirstSongs > 0 ? CONFIG.priorityFirstSongs + ' première(s) chanson(s) de chaque invité en tête de tour' : 'aucune'}`);
  console.log(`- Durée max (invités): ${CONFIG.maxSongMinutes > 0 ? CONFIG.maxSongMinutes + ' min' : 'sans limite'}`);
  console.log(`- Fondu entre les chansons: ${CONFIG.fadeSeconds > 0 ? CONFIG.fadeSeconds + ' s' : 'désactivé'}`);
  console.log(`- Ordre des sources: ${CONFIG.sourceOrder.join(' > ')}`);
  console.log(`- Navidrome: ${CONFIG.navidrome.enabled}`);

  // Musique d'attente : réglages du fichier, sinon ceux du .env
  chargerReglagesAttente();
  const attente = CONFIG.fallback;
  console.log(`- Musique d'attente: ${attente.mode === 'off' ? 'désactivée'
    : attente.mode === 'radio' ? `webradio ${attente.radioUrl || '(adresse manquante)'}`
    : `playlist Navidrome ${attente.playlistName || attente.playlistId || '(non choisie)'}`}`);
  if (attente.mode !== 'off' && !attenteConfiguree()) {
    console.log('  ⚠ Incomplète : à régler depuis le panneau admin.');
  }
  majAttente();

  // Dossier temporaire et cache servent à Soulseek comme à YouTube Music
  if (CONFIG.soulseek.enabled || CONFIG.youtube.enabled) {
    resetDownloadDir();
    chargerCache();
    console.log(cacheActif
      ? `- Cache Soulseek / YouTube Music: ${Object.keys(cacheIndex).length} morceau(x), ${enMo(tailleCache())} / ${enMo(CONFIG.soulseek.cacheMaxBytes)} (${CACHE_DIR})`
      : '- Cache Soulseek / YouTube Music: désactivé');
  }

  if (CONFIG.soulseek.enabled) {
    CONFIG.soulseek.version = await detectSockseek();

    if (CONFIG.soulseek.version) {
      console.log(`- Soulseek: ${CONFIG.soulseek.version}`);
      console.log(`  Téléchargements: ${SOULSEEK_DIR}`);
      console.log(`  Suppression après lecture: ${CONFIG.soulseek.deleteAfterPlay ? 'oui' : 'non'}`);

      const demon = await startSockseekDaemon();
      const explications = {
        'lancé': `démarré par le jukebox sur ${CONFIG.soulseek.remote}`,
        'déjà lancé': `déjà en écoute sur ${CONFIG.soulseek.remote}`,
        'distant': `sur une autre machine (${CONFIG.soulseek.remote})`,
        'désactivé': `non démarré (SOCKSEEK_AUTOSTART=false) — attendu sur ${CONFIG.soulseek.remote}`,
        'autonome': null,
        'adresse invalide': `SOCKSEEK_REMOTE illisible : ${CONFIG.soulseek.remote}`
      };

      if (!CONFIG.soulseek.remote) {
        console.log('  Mode autonome (plus lent : reconnexion à chaque recherche)');
      } else if (demon && explications[demon]) {
        console.log(`  Démon: ${explications[demon]}`);
      } else {
        console.log(`  ⚠ Démon injoignable sur ${CONFIG.soulseek.remote}.`);
        console.log('  ⚠ Vérifiez les identifiants Soulseek dans ~/.config/sockseek/sockseek.conf.');
        console.log('  ⚠ Les recherches fonctionneront en mode autonome, plus lent.');
      }
    } else {
      console.log('- Soulseek: DÉSACTIVÉ, sockseek introuvable');
      console.log(`  ⚠ Commande testée: ${CONFIG.soulseek.sockseekPath} --version`);
      console.log('  ⚠ Indiquez son chemin via SOCKSEEK_PATH dans le .env.');
      console.log('  ⚠ Sans sockseek, seule la bibliothèque Navidrome est disponible.');
    }
  } else {
    console.log('- Soulseek: désactivé dans .env');
  }

  if (CONFIG.youtube.enabled) {
    CONFIG.youtube.version = await detectYtDlp();
    if (CONFIG.youtube.version) {
      console.log(`- YouTube Music: yt-dlp ${CONFIG.youtube.version}`);
      console.log(`  Moteur JavaScript: ${CONFIG.youtube.jsRuntime || 'réglage de yt-dlp'}`);
    } else {
      console.log('- YouTube Music: DÉSACTIVÉ, yt-dlp introuvable');
      console.log(`  ⚠ Commande testée: ${CONFIG.youtube.ytdlpPath} --version`);
      console.log('  ⚠ Indiquez son chemin via YTDLP_PATH dans le .env.');
    }
  } else {
    console.log('- YouTube Music: désactivé (YOUTUBE_ENABLED=true pour l\'activer)');
  }

  console.log(`- Accès invité: ${CONFIG.openParty
    ? 'open party (pseudo libre), ou code donné par l\'admin'
    : 'liste d\'utilisateurs gérée depuis /admin'}`);
  const effets = [['Ajoutée par', 'addedBy'], ['annonce des ajouts', 'addToast'],
    ['réactions', 'reactions'], ['message de veille', 'standby']]
    .filter(([, cle]) => CONFIG.display[cle]).map(([nom]) => nom);
  console.log(`- Écran de lecture: ${effets.length ? effets.join(', ') : 'effets optionnels désactivés'}`);
});

// Ne rien laisser traîner en quittant
function cleanupOnExit() {
  if (CONFIG.soulseek.enabled || CONFIG.youtube.enabled) {
    console.log('\nNettoyage des téléchargements...');
    try { fs.rmSync(SOULSEEK_DIR, { recursive: true, force: true }); } catch (e) { /* rien à faire */ }
  }
  // Le démon lancé par le jukebox s'arrête avec lui ; celui qu'on a trouvé
  // déjà en route ne nous appartient pas, on n'y touche pas.
  stopSockseekDaemon();
  process.exit(0);
}

process.on('SIGINT', cleanupOnExit);
process.on('SIGTERM', cleanupOnExit);
process.on('exit', stopSockseekDaemon);

module.exports = app;