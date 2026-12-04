"use strict";
(() => {
  // node_modules/@devvit/protos/json/devvit/ui/effects/v1alpha/effect.js
  var EffectType;
  (function(EffectType2) {
    EffectType2[EffectType2["EFFECT_REALTIME_SUB"] = 0] = "EFFECT_REALTIME_SUB";
    EffectType2[EffectType2["EFFECT_RERENDER_UI"] = 1] = "EFFECT_RERENDER_UI";
    EffectType2[EffectType2["EFFECT_RELOAD_PART"] = 2] = "EFFECT_RELOAD_PART";
    EffectType2[EffectType2["EFFECT_SHOW_FORM"] = 3] = "EFFECT_SHOW_FORM";
    EffectType2[EffectType2["EFFECT_SHOW_TOAST"] = 4] = "EFFECT_SHOW_TOAST";
    EffectType2[EffectType2["EFFECT_NAVIGATE_TO_URL"] = 5] = "EFFECT_NAVIGATE_TO_URL";
    EffectType2[EffectType2["EFFECT_SET_INTERVALS"] = 7] = "EFFECT_SET_INTERVALS";
    EffectType2[EffectType2["EFFECT_CREATE_ORDER"] = 8] = "EFFECT_CREATE_ORDER";
    EffectType2[EffectType2["EFFECT_WEB_VIEW"] = 9] = "EFFECT_WEB_VIEW";
    EffectType2[EffectType2["EFFECT_CAN_RUN_AS_USER"] = 11] = "EFFECT_CAN_RUN_AS_USER";
    EffectType2[EffectType2["EFFECT_TELEMETRY"] = 12] = "EFFECT_TELEMETRY";
    EffectType2[EffectType2["EFFECT_UPDATE_REQUEST_CONTEXT"] = 13] = "EFFECT_UPDATE_REQUEST_CONTEXT";
    EffectType2[EffectType2["EFFECT_SCREENSHOT_RESPONSE"] = 14] = "EFFECT_SCREENSHOT_RESPONSE";
    EffectType2[EffectType2["EFFECT_LOGIN_PROMPT"] = 15] = "EFFECT_LOGIN_PROMPT";
    EffectType2[EffectType2["EFFECT_PROMOTED_TELEMETRY"] = 16] = "EFFECT_PROMOTED_TELEMETRY";
    EffectType2[EffectType2["EFFECT_EXPOSE_EXPERIMENT"] = 17] = "EFFECT_EXPOSE_EXPERIMENT";
    EffectType2[EffectType2["EFFECT_SHOW_WEB_VIEW"] = 18] = "EFFECT_SHOW_WEB_VIEW";
    EffectType2[EffectType2["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
  })(EffectType || (EffectType = {}));

  // node_modules/@devvit/protos/json/devvit/ui/effects/web_view/v1alpha/user_progress.js
  var WebViewUserProgressEffect_State;
  (function(WebViewUserProgressEffect_State2) {
    WebViewUserProgressEffect_State2[WebViewUserProgressEffect_State2["UNSPECIFIED"] = 0] = "UNSPECIFIED";
    WebViewUserProgressEffect_State2[WebViewUserProgressEffect_State2["STARTED"] = 1] = "STARTED";
    WebViewUserProgressEffect_State2[WebViewUserProgressEffect_State2["COMPLETED"] = 2] = "COMPLETED";
    WebViewUserProgressEffect_State2[WebViewUserProgressEffect_State2["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
  })(WebViewUserProgressEffect_State || (WebViewUserProgressEffect_State = {}));

  // node_modules/@devvit/protos/json/devvit/ui/effects/web_view/v1alpha/post_message.js
  var WebViewInternalMessageScope;
  (function(WebViewInternalMessageScope2) {
    WebViewInternalMessageScope2[WebViewInternalMessageScope2["CLIENT"] = 0] = "CLIENT";
    WebViewInternalMessageScope2[WebViewInternalMessageScope2["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
  })(WebViewInternalMessageScope || (WebViewInternalMessageScope = {}));

  // node_modules/@devvit/shared-types/client/emit-effect.js
  var webViewInternalMessageType = "devvit-internal";
  var emitEffect = (effect, requestId) => {
    const message = {
      ...effect,
      realtimeEffect: effect.realtime,
      // to-do: remove deprecated field.
      id: requestId,
      scope: WebViewInternalMessageScope.CLIENT,
      type: webViewInternalMessageType
    };
    if (effect.showToast || effect.navigateToUrl) {
      message.effect = effect;
    }
    parent.postMessage(message, "*");
  };

  // node_modules/@devvit/shared-types/user-progress.js
  var userProgressStateHeader = "x-devvit-user-progress";

  // node_modules/@devvit/client/effects/user-progress.js
  var userProgressFetch = /* @__PURE__ */ Symbol.for("@devvit/client/user-progress");
  function initUserProgress() {
    const fetch2 = globalThis.fetch;
    if (fetch2[userProgressFetch])
      return;
    const wrappedFetch = async (input, init2) => {
      const response = await fetch2(input, init2);
      const url = new URL(input instanceof Request ? input.url : input, location.href);
      if (url.origin === location.origin && url.pathname.startsWith("/api/") && !response.redirected) {
        try {
          notifyUserProgress(response);
        } catch (error) {
          console.error("Failed to deliver user progress notification", error);
        }
      }
      return response;
    };
    wrappedFetch[userProgressFetch] = true;
    globalThis.fetch = wrappedFetch;
  }
  function notifyUserProgress(response) {
    const progress = response.headers.get(userProgressStateHeader);
    const state = progress === "STARTED" ? WebViewUserProgressEffect_State.STARTED : progress === "COMPLETED" ? WebViewUserProgressEffect_State.COMPLETED : void 0;
    if (state !== void 0) {
      emitEffect({ type: EffectType.EFFECT_WEB_VIEW, userProgress: { state } });
    }
  }

  // node_modules/@devvit/protos/json/devvit/ui/effects/web_view/v1alpha/immersive_mode.js
  var WebViewImmersiveMode;
  (function(WebViewImmersiveMode2) {
    WebViewImmersiveMode2[WebViewImmersiveMode2["UNSPECIFIED"] = 0] = "UNSPECIFIED";
    WebViewImmersiveMode2[WebViewImmersiveMode2["INLINE_MODE"] = 1] = "INLINE_MODE";
    WebViewImmersiveMode2[WebViewImmersiveMode2["IMMERSIVE_MODE"] = 2] = "IMMERSIVE_MODE";
    WebViewImmersiveMode2[WebViewImmersiveMode2["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
  })(WebViewImmersiveMode || (WebViewImmersiveMode = {}));

  // node_modules/@devvit/client/effects/web-view-mode.js
  var modeListeners = /* @__PURE__ */ new Set();
  function getWebViewMode() {
    return webViewMode(devvit.webViewMode);
  }
  function initWebViewMode() {
    addEventListener("message", onWebViewMessage);
  }
  function onWebViewMessage(ev) {
    if (ev.data?.type !== "devvit-message")
      return;
    if (!ev.data?.data?.immersiveModeEvent)
      return;
    const mode = getWebViewMode();
    for (const listener of modeListeners)
      listener(mode);
  }
  function webViewMode(mode) {
    switch (mode) {
      case WebViewImmersiveMode.IMMERSIVE_MODE:
        return "expanded";
      case WebViewImmersiveMode.INLINE_MODE:
      case WebViewImmersiveMode.UNRECOGNIZED:
      case WebViewImmersiveMode.UNSPECIFIED:
      case void 0:
        return "inline";
      default:
        mode;
        throw Error(`${mode} not a WebViewImmersiveMode`);
    }
  }

  // node_modules/@devvit/client/clientContext.js
  var context = globalThis.devvit?.context;

  // node_modules/@devvit/shared-types/web-view-scripts-constants.js
  var devvitScriptFileName = "devvit.v1.min.js";
  var devvitScriptUrl = `https://webview.devvit.net/scripts/${devvitScriptFileName}`;

  // node_modules/@devvit/protos/json/reddit/devvit/app_permission/v1/app_permission.js
  var ConsentStatus;
  (function(ConsentStatus2) {
    ConsentStatus2[ConsentStatus2["CONSENT_STATUS_UNKNOWN"] = 0] = "CONSENT_STATUS_UNKNOWN";
    ConsentStatus2[ConsentStatus2["REVOKED"] = 1] = "REVOKED";
    ConsentStatus2[ConsentStatus2["GRANTED"] = 2] = "GRANTED";
    ConsentStatus2[ConsentStatus2["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
  })(ConsentStatus || (ConsentStatus = {}));
  var Scope;
  (function(Scope2) {
    Scope2[Scope2["SCOPE_UNKNOWN"] = 0] = "SCOPE_UNKNOWN";
    Scope2[Scope2["SUBMIT_POST"] = 1] = "SUBMIT_POST";
    Scope2[Scope2["SUBMIT_COMMENT"] = 2] = "SUBMIT_COMMENT";
    Scope2[Scope2["SUBSCRIBE_TO_SUBREDDIT"] = 3] = "SUBSCRIBE_TO_SUBREDDIT";
    Scope2[Scope2["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
  })(Scope || (Scope = {}));

  // node_modules/@devvit/protos/json/devvit/ui/effects/web_view/v1alpha/context.js
  var Client;
  (function(Client2) {
    Client2[Client2["CLIENT_UNSPECIFIED"] = 0] = "CLIENT_UNSPECIFIED";
    Client2[Client2["ANDROID"] = 1] = "ANDROID";
    Client2[Client2["IOS"] = 2] = "IOS";
    Client2[Client2["SHREDDIT"] = 3] = "SHREDDIT";
    Client2[Client2["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
  })(Client || (Client = {}));
  var Height;
  (function(Height2) {
    Height2[Height2["HEIGHT_UNSPECIFIED"] = 0] = "HEIGHT_UNSPECIFIED";
    Height2[Height2["REGULAR"] = 1] = "REGULAR";
    Height2[Height2["TALL"] = 2] = "TALL";
    Height2[Height2["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
  })(Height || (Height = {}));
  var ShareParam_Presentation;
  (function(ShareParam_Presentation2) {
    ShareParam_Presentation2[ShareParam_Presentation2["PRESENTATION_UNSPECIFIED"] = 0] = "PRESENTATION_UNSPECIFIED";
    ShareParam_Presentation2[ShareParam_Presentation2["EXPANDED"] = 1] = "EXPANDED";
    ShareParam_Presentation2[ShareParam_Presentation2["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
  })(ShareParam_Presentation || (ShareParam_Presentation = {}));

  // node_modules/@devvit/shared-types/tid.js
  var T_PREFIX;
  (function(T_PREFIX2) {
    T_PREFIX2["COMMENT"] = "t1_";
    T_PREFIX2["ACCOUNT"] = "t2_";
    T_PREFIX2["LINK"] = "t3_";
    T_PREFIX2["MESSAGE"] = "t4_";
    T_PREFIX2["SUBREDDIT"] = "t5_";
    T_PREFIX2["AWARD"] = "t6_";
  })(T_PREFIX || (T_PREFIX = {}));

  // node_modules/jwt-decode/build/esm/index.js
  var InvalidTokenError = class extends Error {
  };
  InvalidTokenError.prototype.name = "InvalidTokenError";

  // node_modules/@devvit/protos/json/devvit/ui/form_builder/v1alpha/type.js
  var FormFieldType;
  (function(FormFieldType2) {
    FormFieldType2[FormFieldType2["STRING"] = 0] = "STRING";
    FormFieldType2[FormFieldType2["PARAGRAPH"] = 1] = "PARAGRAPH";
    FormFieldType2[FormFieldType2["NUMBER"] = 2] = "NUMBER";
    FormFieldType2[FormFieldType2["BOOLEAN"] = 3] = "BOOLEAN";
    FormFieldType2[FormFieldType2["LIST"] = 4] = "LIST";
    FormFieldType2[FormFieldType2["SELECTION"] = 5] = "SELECTION";
    FormFieldType2[FormFieldType2["GROUP"] = 6] = "GROUP";
    FormFieldType2[FormFieldType2["IMAGE"] = 7] = "IMAGE";
    FormFieldType2[FormFieldType2["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
  })(FormFieldType || (FormFieldType = {}));

  // node_modules/@devvit/protos/json/devvit/events/v1alpha/events.js
  var EventSource;
  (function(EventSource2) {
    EventSource2[EventSource2["UNKNOWN_EVENT_SOURCE"] = 0] = "UNKNOWN_EVENT_SOURCE";
    EventSource2[EventSource2["USER"] = 1] = "USER";
    EventSource2[EventSource2["ADMIN"] = 2] = "ADMIN";
    EventSource2[EventSource2["MODERATOR"] = 3] = "MODERATOR";
    EventSource2[EventSource2["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
  })(EventSource || (EventSource = {}));
  var DeletionReason;
  (function(DeletionReason2) {
    DeletionReason2[DeletionReason2["UNSPECIFIED_DELETION_REASON"] = 0] = "UNSPECIFIED_DELETION_REASON";
    DeletionReason2[DeletionReason2["SPAM"] = 1] = "SPAM";
    DeletionReason2[DeletionReason2["LEGAL"] = 2] = "LEGAL";
    DeletionReason2[DeletionReason2["OTHER"] = 3] = "OTHER";
    DeletionReason2[DeletionReason2["UNKNOWN"] = 4] = "UNKNOWN";
    DeletionReason2[DeletionReason2["EXPLICIT_CONTENT"] = 5] = "EXPLICIT_CONTENT";
    DeletionReason2[DeletionReason2["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
  })(DeletionReason || (DeletionReason = {}));

  // node_modules/@devvit/protos/json/devvit/reddit/v2alpha/postv2.js
  var CrowdControlLevel;
  (function(CrowdControlLevel2) {
    CrowdControlLevel2[CrowdControlLevel2["OFF"] = 0] = "OFF";
    CrowdControlLevel2[CrowdControlLevel2["LENIENT"] = 1] = "LENIENT";
    CrowdControlLevel2[CrowdControlLevel2["MEDIUM"] = 2] = "MEDIUM";
    CrowdControlLevel2[CrowdControlLevel2["STRICT"] = 3] = "STRICT";
    CrowdControlLevel2[CrowdControlLevel2["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
  })(CrowdControlLevel || (CrowdControlLevel = {}));
  var DistinguishType;
  (function(DistinguishType2) {
    DistinguishType2[DistinguishType2["NULL_VALUE"] = 0] = "NULL_VALUE";
    DistinguishType2[DistinguishType2["ADMIN"] = 1] = "ADMIN";
    DistinguishType2[DistinguishType2["GOLD"] = 2] = "GOLD";
    DistinguishType2[DistinguishType2["GOLD_AUTO"] = 3] = "GOLD_AUTO";
    DistinguishType2[DistinguishType2["YES"] = 4] = "YES";
    DistinguishType2[DistinguishType2["SPECIAL"] = 5] = "SPECIAL";
    DistinguishType2[DistinguishType2["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
  })(DistinguishType || (DistinguishType = {}));

  // node_modules/@devvit/protos/json/devvit/reddit/v2alpha/subredditv2.js
  var SubredditType;
  (function(SubredditType2) {
    SubredditType2[SubredditType2["ARCHIVED"] = 0] = "ARCHIVED";
    SubredditType2[SubredditType2["EMPLOYEES_ONLY"] = 1] = "EMPLOYEES_ONLY";
    SubredditType2[SubredditType2["GOLD_ONLY"] = 2] = "GOLD_ONLY";
    SubredditType2[SubredditType2["GOLD_RESTRICTED"] = 3] = "GOLD_RESTRICTED";
    SubredditType2[SubredditType2["PRIVATE"] = 4] = "PRIVATE";
    SubredditType2[SubredditType2["PUBLIC"] = 5] = "PUBLIC";
    SubredditType2[SubredditType2["RESTRICTED"] = 6] = "RESTRICTED";
    SubredditType2[SubredditType2["USER"] = 7] = "USER";
    SubredditType2[SubredditType2["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
  })(SubredditType || (SubredditType = {}));
  var SubredditRating;
  (function(SubredditRating2) {
    SubredditRating2[SubredditRating2["UNKNOWN_SUBREDDIT_RATING"] = 0] = "UNKNOWN_SUBREDDIT_RATING";
    SubredditRating2[SubredditRating2["E"] = 1] = "E";
    SubredditRating2[SubredditRating2["M1"] = 2] = "M1";
    SubredditRating2[SubredditRating2["M2"] = 3] = "M2";
    SubredditRating2[SubredditRating2["D"] = 4] = "D";
    SubredditRating2[SubredditRating2["V"] = 5] = "V";
    SubredditRating2[SubredditRating2["X"] = 6] = "X";
    SubredditRating2[SubredditRating2["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
  })(SubredditRating || (SubredditRating = {}));
  var SubredditTypeV2;
  (function(SubredditTypeV22) {
    SubredditTypeV22[SubredditTypeV22["SUBREDDIT_TYPE_UNSPECIFIED"] = 0] = "SUBREDDIT_TYPE_UNSPECIFIED";
    SubredditTypeV22[SubredditTypeV22["SUBREDDIT_TYPE_UNKNOWN"] = 1] = "SUBREDDIT_TYPE_UNKNOWN";
    SubredditTypeV22[SubredditTypeV22["SUBREDDIT_TYPE_ARCHIVED"] = 2] = "SUBREDDIT_TYPE_ARCHIVED";
    SubredditTypeV22[SubredditTypeV22["SUBREDDIT_TYPE_EMPLOYEES_ONLY"] = 3] = "SUBREDDIT_TYPE_EMPLOYEES_ONLY";
    SubredditTypeV22[SubredditTypeV22["SUBREDDIT_TYPE_GOLD_ONLY"] = 4] = "SUBREDDIT_TYPE_GOLD_ONLY";
    SubredditTypeV22[SubredditTypeV22["SUBREDDIT_TYPE_GOLD_RESTRICTED"] = 5] = "SUBREDDIT_TYPE_GOLD_RESTRICTED";
    SubredditTypeV22[SubredditTypeV22["SUBREDDIT_TYPE_PRIVATE"] = 6] = "SUBREDDIT_TYPE_PRIVATE";
    SubredditTypeV22[SubredditTypeV22["SUBREDDIT_TYPE_PUBLIC"] = 7] = "SUBREDDIT_TYPE_PUBLIC";
    SubredditTypeV22[SubredditTypeV22["SUBREDDIT_TYPE_RESTRICTED"] = 8] = "SUBREDDIT_TYPE_RESTRICTED";
    SubredditTypeV22[SubredditTypeV22["SUBREDDIT_TYPE_USER"] = 9] = "SUBREDDIT_TYPE_USER";
    SubredditTypeV22[SubredditTypeV22["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
  })(SubredditTypeV2 || (SubredditTypeV2 = {}));
  var SubredditRatingV2;
  (function(SubredditRatingV22) {
    SubredditRatingV22[SubredditRatingV22["SUBREDDIT_RATING_UNSPECIFIED"] = 0] = "SUBREDDIT_RATING_UNSPECIFIED";
    SubredditRatingV22[SubredditRatingV22["SUBREDDIT_RATING_UNKNOWN"] = 1] = "SUBREDDIT_RATING_UNKNOWN";
    SubredditRatingV22[SubredditRatingV22["SUBREDDIT_RATING_E"] = 2] = "SUBREDDIT_RATING_E";
    SubredditRatingV22[SubredditRatingV22["SUBREDDIT_RATING_M1"] = 3] = "SUBREDDIT_RATING_M1";
    SubredditRatingV22[SubredditRatingV22["SUBREDDIT_RATING_M2"] = 4] = "SUBREDDIT_RATING_M2";
    SubredditRatingV22[SubredditRatingV22["SUBREDDIT_RATING_D"] = 5] = "SUBREDDIT_RATING_D";
    SubredditRatingV22[SubredditRatingV22["SUBREDDIT_RATING_V"] = 6] = "SUBREDDIT_RATING_V";
    SubredditRatingV22[SubredditRatingV22["SUBREDDIT_RATING_X"] = 7] = "SUBREDDIT_RATING_X";
    SubredditRatingV22[SubredditRatingV22["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
  })(SubredditRatingV2 || (SubredditRatingV2 = {}));

  // node_modules/@devvit/shared-types/shared/form.js
  var SettingScope;
  (function(SettingScope2) {
    SettingScope2["Installation"] = "installation";
    SettingScope2["App"] = "app";
  })(SettingScope || (SettingScope = {}));

  // node_modules/@devvit/client/index.js
  initWebViewMode();
  initUserProgress();

  // node_modules/@devvit/protos/json/devvit/ui/effect_types/v1alpha/create_order.js
  var OrderResultStatus;
  (function(OrderResultStatus2) {
    OrderResultStatus2[OrderResultStatus2["STATUS_CANCELLED"] = 0] = "STATUS_CANCELLED";
    OrderResultStatus2[OrderResultStatus2["STATUS_SUCCESS"] = 1] = "STATUS_SUCCESS";
    OrderResultStatus2[OrderResultStatus2["STATUS_ERROR"] = 2] = "STATUS_ERROR";
    OrderResultStatus2[OrderResultStatus2["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
  })(OrderResultStatus || (OrderResultStatus = {}));

  // node_modules/@devvit/protos/json/devvit/ui/effects/v1alpha/realtime_subscriptions.js
  var RealtimeSubscriptionStatus;
  (function(RealtimeSubscriptionStatus2) {
    RealtimeSubscriptionStatus2[RealtimeSubscriptionStatus2["REALTIME_SUBSCRIBED"] = 0] = "REALTIME_SUBSCRIBED";
    RealtimeSubscriptionStatus2[RealtimeSubscriptionStatus2["REALTIME_UNSUBSCRIBED"] = 1] = "REALTIME_UNSUBSCRIBED";
    RealtimeSubscriptionStatus2[RealtimeSubscriptionStatus2["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
  })(RealtimeSubscriptionStatus || (RealtimeSubscriptionStatus = {}));

  // src/client/main.ts
  var $ = (id) => document.getElementById(id);
  var seed = 0;
  var day = "";
  var board = [];
  var score = 0;
  var best = 0;
  var submitted = false;
  function mulberry32(a) {
    return () => {
      a |= 0;
      a = a + 1831565813 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function emptyBoard() {
    return Array.from({ length: 4 }, () => [0, 0, 0, 0]);
  }
  function emptyCells(b) {
    const cells = [];
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) if (b[r][c] === 0) cells.push([r, c]);
    return cells;
  }
  function spawn(b, rng) {
    const cells = emptyCells(b);
    if (!cells.length) return;
    const [r, c] = cells[Math.floor(rng() * cells.length)];
    b[r][c] = rng() < 0.9 ? 2 : 4;
  }
  function slideRow(row) {
    const vals = row.filter((v) => v !== 0);
    const out = [];
    let gained = 0;
    for (let i = 0; i < vals.length; i++) {
      if (i + 1 < vals.length && vals[i] === vals[i + 1]) {
        out.push(vals[i] * 2);
        gained += vals[i] * 2;
        i++;
      } else out.push(vals[i]);
    }
    while (out.length < 4) out.push(0);
    return { row: out, gained };
  }
  function rotate(b) {
    const n = b.length;
    const r = emptyBoard();
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) r[j][n - 1 - i] = b[i][j];
    return r;
  }
  var ROT_FOR_DIR = { 0: 3, 1: 2, 2: 1, 3: 0 };
  function move(b, dir) {
    const rot = ROT_FOR_DIR[dir];
    let cur = b.map((r) => [...r]);
    for (let i = 0; i < rot; i++) cur = rotate(cur);
    let gained = 0;
    const next = cur.map((row) => {
      const s = slideRow(row);
      gained += s.gained;
      return s.row;
    });
    let out = next;
    for (let i = 0; i < (4 - rot) % 4; i++) out = rotate(out);
    const moved = JSON.stringify(out) !== JSON.stringify(b);
    return { board: out, gained, moved };
  }
  function canMove(b) {
    return [0, 1, 2, 3].some((dir) => move(b, dir).moved);
  }
  var TILE_COLORS = {
    2: "#eee4da",
    4: "#ede0c8",
    8: "#f2b179",
    16: "#f59563",
    32: "#f67c5f",
    64: "#f65e3b",
    128: "#edcf72",
    256: "#edcc61",
    512: "#edc850",
    1024: "#edc53f",
    2048: "#edc22e"
  };
  function render() {
    const grid = $("grid");
    grid.innerHTML = "";
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const v = board[r][c];
        const t = document.createElement("div");
        t.className = "tile" + (v ? " filled" : "");
        if (v) {
          t.textContent = String(v);
          t.style.background = TILE_COLORS[v] ?? "#3c3a32";
          t.style.color = v <= 4 ? "#776e65" : "#f9f6f2";
        }
        grid.appendChild(t);
      }
    }
    $("score").textContent = String(score);
    $("best").textContent = String(best);
    $("day").textContent = day;
  }
  function gameOver() {
    if (canMove(board)) return;
    $("status").textContent = "No moves left! Score saved.";
    if (!submitted) void submitScore();
  }
  async function submitScore() {
    submitted = true;
    try {
      const res = await fetch("/api/score", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ score })
      });
      const data = await res.json();
      if (data.ok && typeof data.rank === "number") {
        $("status").textContent = `Score ${score} saved \u2014 rank #${data.rank} today!`;
      } else if (data.ok) {
        $("status").textContent = `Score ${score} saved!`;
      } else {
        $("status").textContent = data.error === "not signed in" ? "Sign in to Reddit to save your score." : "Could not save score.";
      }
    } catch {
      $("status").textContent = "Could not save score (network).";
    }
    void refreshLeaderboard();
  }
  async function refreshLeaderboard() {
    try {
      const res = await fetch("/api/leaderboard");
      const data = await res.json();
      const list = $("leaderboard");
      list.innerHTML = "";
      if (!data.entries.length) {
        list.innerHTML = "<li>No scores yet \u2014 be first!</li>";
        return;
      }
      for (const [i, e] of data.entries.entries()) {
        const li = document.createElement("li");
        li.textContent = `${i + 1}. ${e.username} \u2014 ${e.score}`;
        if (e.username === context.username) li.className = "me";
        list.appendChild(li);
      }
    } catch {
      $("leaderboard").innerHTML = "<li>Leaderboard unavailable.</li>";
    }
  }
  function onMove(dir) {
    const result = move(board, dir);
    if (!result.moved) return;
    board = result.board;
    score += result.gained;
    if (score > best) best = score;
    spawn(board, mulberry32(seed + score * 7919 + board.flat().reduce((a, b) => a + b, 0)));
    render();
    if (score >= 2048 && board.flat().includes(2048) && !submitted) {
      $("status").textContent = "2048 reached! \u{1F389}";
      void submitScore();
    }
    gameOver();
  }
  window.addEventListener("keydown", (ev) => {
    const map = {
      ArrowUp: 0,
      ArrowRight: 1,
      ArrowDown: 2,
      ArrowLeft: 3,
      w: 0,
      d: 1,
      s: 2,
      a: 3
    };
    const dir = map[ev.key] ?? map[ev.key.toLowerCase()];
    if (dir !== void 0) {
      ev.preventDefault();
      onMove(dir);
    }
  });
  var touchStart = null;
  document.addEventListener("touchstart", (ev) => {
    const t = ev.touches[0];
    touchStart = [t.clientX, t.clientY];
  });
  document.addEventListener("touchend", (ev) => {
    if (!touchStart) return;
    const t = ev.changedTouches[0];
    const dx = t.clientX - touchStart[0];
    const dy = t.clientY - touchStart[1];
    touchStart = null;
    if (Math.abs(dx) < 24 && Math.abs(dy) < 24) return;
    const dir = Math.abs(dx) > Math.abs(dy) ? dx > 0 ? 1 : 3 : dy > 0 ? 2 : 0;
    onMove(dir);
  });
  $("new-game").addEventListener("click", () => void init(false));
  async function init(reload = true) {
    board = emptyBoard();
    score = 0;
    submitted = false;
    $("status").textContent = reload ? "New game \u2014 same daily seed!" : "";
    try {
      const res = await fetch("/api/seed");
      const data = await res.json();
      day = data.day;
      seed = data.seed;
    } catch {
      day = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
      seed = 12345;
    }
    const rng = mulberry32(seed);
    spawn(board, rng);
    spawn(board, rng);
    render();
    void refreshLeaderboard();
  }
  void init();
})();
