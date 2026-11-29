/* Live Chat screen (wp-admin). History comes from WordPress; new chats and messages arrive in real time
   over one open connection to the site. Text is always written with textContent, never as HTML. */
(function () {
  "use strict";
  var cfg = window.NDM_CHAT;
  if (!cfg) return;

  var $ = function (id) { return document.getElementById(id); };
  var items = $("ndm-chat-items"), none = $("ndm-chat-none"), log = $("ndm-chat-log"), head = $("ndm-chat-head");
  var form = $("ndm-chat-form"), box = $("ndm-chat-text"), state = $("ndm-chat-state");
  var chats = {}, order = [], unread = {}, active = 0, shown = {}, token = cfg.token, title = document.title;

  var uid = function () {
    return window.crypto && crypto.randomUUID ? crypto.randomUUID() : "m" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 12);
  };
  var clock = function (ms) { return new Date(ms).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }); };
  var day = function (ms) {
    var d = new Date(ms), now = new Date();
    return d.toDateString() === now.toDateString() ? clock(ms) : d.toLocaleDateString([], { month: "short", day: "numeric" }) + ", " + clock(ms);
  };
  var el = function (tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  };
  var wp = function (path) {
    return fetch(cfg.rest + path, { headers: { "X-WP-Nonce": cfg.nonce }, credentials: "same-origin", cache: "no-store" }).then(function (r) {
      if (!r.ok) throw new Error("wp " + r.status);
      return r.json();
    });
  };
  var site = function (path, body) {
    return fetch(cfg.site + path, { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + token }, body: JSON.stringify(body) }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) { j.status = r.status; return j; });
    });
  };

  /* a short two-tone sound; browsers allow it after the first click on the page */
  var audio = null;
  document.addEventListener("click", function () {
    if (!audio && (window.AudioContext || window.webkitAudioContext)) audio = new (window.AudioContext || window.webkitAudioContext)();
  });
  var beep = function () {
    if (!audio) return;
    [880, 1175].forEach(function (f, i) {
      var o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + i * 0.16;
      o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.18, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.15);
      o.connect(g); g.connect(audio.destination);
      o.start(t); o.stop(t + 0.16);
    });
  };
  var waiting = function () {
    var n = Object.keys(unread).filter(function (k) { return unread[k] > 0; }).length;
    document.title = n ? "(" + n + ") " + title : title;
  };

  var sort = function () {
    order = Object.keys(chats).map(Number).sort(function (a, b) {
      var x = chats[a], y = chats[b];
      if ((x.status === "open") !== (y.status === "open")) return x.status === "open" ? -1 : 1;
      return y.lastAt - x.lastAt;
    });
  };
  var drawList = function () {
    sort();
    items.textContent = "";
    none.hidden = order.length > 0;
    order.forEach(function (id) {
      var c = chats[id], li = el("li"), b = el("button", "ndm-chat-item" + (id === active ? " is-on" : "") + (c.status === "open" ? "" : " is-closed"));
      b.type = "button";
      var top = el("span", "ndm-chat-item-top");
      top.appendChild(el("strong", "", c.name || "Visitor"));
      top.appendChild(el("time", "", day(c.lastAt || c.created)));
      b.appendChild(top);
      b.appendChild(el("span", "ndm-chat-item-text", c.lastText ? (c.lastFrom === "operator" ? "You: " : "") + c.lastText : c.status === "open" ? "Waiting for a first message" : "Ended"));
      if (unread[id]) b.appendChild(el("span", "ndm-chat-dot", String(unread[id])));
      if (c.status !== "open") b.appendChild(el("span", "ndm-chat-tag", "Ended"));
      b.addEventListener("click", function () { open(id); });
      li.appendChild(b);
      items.appendChild(li);
    });
    waiting();
  };

  var bubble = function (m) {
    if (shown[m.id]) return;
    shown[m.id] = true;
    var row = el("div", "ndm-chat-row is-" + m.from);
    row.appendChild(el("p", "ndm-chat-bubble", m.text));
    row.appendChild(el("time", "", clock(m.at)));
    log.appendChild(row);
    log.scrollTop = log.scrollHeight;
  };
  var note = function (text) { log.appendChild(el("p", "ndm-chat-note", text)); log.scrollTop = log.scrollHeight; };
  var drawHead = function () {
    var c = chats[active];
    if (!c) return;
    head.hidden = false;
    $("ndm-chat-name").textContent = c.name || "Visitor";
    $("ndm-chat-meta").textContent = [c.concerns, c.page ? "from " + c.page : ""].filter(Boolean).join(" · ");
    $("ndm-chat-end").hidden = c.status !== "open";
    form.hidden = c.status !== "open";
  };
  var open = function (id) {
    active = id;
    unread[id] = 0;
    shown = {};
    log.textContent = "";
    drawList();
    drawHead();
    wp("chats/" + id).then(function (data) {
      if (active !== id) return;
      chats[id] = data.chat;
      var link = $("ndm-chat-request");
      link.hidden = !data.chat.request;
      if (data.chat.request) link.href = data.chat.request;
      log.textContent = "";
      shown = {};
      note("Chat started " + day(data.chat.created));
      data.messages.forEach(bubble);
      if (data.chat.status !== "open") note("This chat has ended.");
      drawHead();
      if (data.chat.status === "open") box.focus();
    }).catch(function () { note("The conversation could not be loaded. Reload the page."); });
  };

  var load = function () {
    return wp("chats").then(function (data) {
      var next = {};
      data.chats.forEach(function (c) { next[c.id] = c; });
      chats = next;
      drawList();
      if (active && chats[active]) drawHead();
    });
  };

  var on = function (e) {
    if (e.type === "chat") {
      chats[e.chat.id] = e.chat;
      unread[e.chat.id] = (unread[e.chat.id] || 0) + 1;
      beep();
      drawList();
    } else if (e.type === "message") {
      var c = chats[e.chat];
      if (!c) { load(); return; }
      c.lastAt = e.message.at; c.lastText = e.message.text; c.lastFrom = e.message.from;
      if (e.chat === active) bubble(e.message);
      else if (e.message.from === "visitor") unread[e.chat] = (unread[e.chat] || 0) + 1;
      if (e.message.from === "visitor") beep();
      drawList();
    } else if (e.type === "closed") {
      if (chats[e.chat]) chats[e.chat].status = "closed";
      if (e.chat === active) { note("This chat has ended."); drawHead(); }
      drawList();
    } else if (e.type === "hello" || e.type === "operators") {
      state.textContent = "Connected. Visitors can start a chat." + (e.online > 1 ? " " + e.online + " screens open." : "");
      state.className = "ndm-chat-state is-on";
    }
  };

  /* the open connection, read with fetch so the pass stays in a header; it connects again by itself */
  var wait = 1000;
  var connect = function () {
    var again = function () {
      state.textContent = "Reconnecting…";
      state.className = "ndm-chat-state is-off";
      setTimeout(connect, wait);
      wait = Math.min(wait * 2, 8000);
    };
    fetch(cfg.site + "/api/chat/operator/stream", { headers: { Authorization: "Bearer " + token }, cache: "no-store" }).then(function (r) {
      if (r.status === 401) {
        return wp("token").then(function (t) { token = t.token; again(); });
      }
      if (!r.ok || !r.body) { again(); return; }
      wait = 1000;
      load().catch(function () {});
      var reader = r.body.getReader(), decoder = new TextDecoder(), buffer = "";
      var pump = function () {
        return reader.read().then(function (step) {
          if (step.done) { again(); return; }
          buffer += decoder.decode(step.value, { stream: true });
          var parts = buffer.split("\n\n");
          buffer = parts.pop();
          parts.forEach(function (part) {
            part.split("\n").forEach(function (line) {
              if (line.indexOf("data: ") !== 0) return;
              try { on(JSON.parse(line.slice(6))); } catch (err) { /* not an event */ }
            });
          });
          return pump();
        });
      };
      return pump();
    }).catch(again);
  };

  var send = function () {
    var text = box.value.trim();
    if (!text || !active || !chats[active] || chats[active].status !== "open") return;
    var message = { id: uid(), from: "operator", text: text.slice(0, cfg.max), at: Date.now() }, chat = active;
    box.value = "";
    bubble(message);
    site("/api/chat/operator/send", { chat: chat, id: message.id, text: message.text }).then(function (j) {
      if (j.status === 401) return wp("token").then(function (t) { token = t.token; return site("/api/chat/operator/send", { chat: chat, id: message.id, text: message.text }); });
      return j;
    }).then(function (j) {
      if (!j || !j.ok) note("Your last message was not sent. Check the connection and send it again.");
    }).catch(function () { note("Your last message was not sent. Check the connection and send it again."); });
  };
  form.addEventListener("submit", function (e) { e.preventDefault(); send(); });
  box.addEventListener("keydown", function (e) {
    if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); send(); }
  });
  $("ndm-chat-end").addEventListener("click", function () {
    if (!active || !window.confirm("End this chat? The visitor can no longer write in it.")) return;
    site("/api/chat/operator/close", { chat: active }).then(function (j) {
      if (!j.ok) note("The chat could not be ended. Try again.");
    });
  });

  load().catch(function () { state.textContent = "The chats could not be loaded. Reload the page."; });
  connect();
})();
