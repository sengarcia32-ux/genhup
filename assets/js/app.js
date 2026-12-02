/*
 * GenHup UI wiring.
 *
 * Holds no post logic of its own: it collects the form, calls the generator
 * (or the AI path), paints the result, and remembers the settings in this
 * browser so a normal post is pick-type -> Generate -> Copy.
 */
(function () {
  "use strict";

  var G = window.GenHup.generator;
  var AI = window.GenHup.ai;
  var POSTER = window.GenHup.poster;

  var STORE_KEY = "genhup.settings.v1";
  var DIVIDER = "━━━━━━━━━━━━━━━";

  var state = {
    type: "feedback",
    length: "short",
    tone: "chill",
    lang: "taglish",
    postertext: "headline",
    image: null,
    imageName: "",
    lastResult: null,
    busy: false
  };

  var el = {};
  [
    "f-brand", "f-item", "f-client", "f-window", "f-reason", "f-whatsnew",
    "f-hours", "f-slots", "f-mentions", "f-contact", "f-reseller", "f-payment",
    "f-openhours", "f-apikey", "opt-hashtags", "opt-ai", "output", "status",
    "char-count", "engine-badge", "mention-preview", "dropzone", "file-input",
    "photo-preview", "dropzone-empty", "photo-actions", "photo-name", "poster",
    "btn-generate", "btn-regenerate", "btn-copy", "btn-render", "btn-download",
    "btn-remove-photo", "tabs", "seg-length", "seg-tone", "seg-lang",
    "seg-postertext", "ai-drawer"
  ].forEach(function (id) {
    el[id] = document.getElementById(id);
  });

  /* ------------------------------------------------------------- store */

  var SAVED_INPUTS = [
    "f-brand", "f-contact", "f-reseller", "f-payment", "f-openhours", "f-apikey"
  ];

  function saveSettings() {
    var data = {
      length: state.length,
      tone: state.tone,
      lang: state.lang,
      postertext: state.postertext
    };
    SAVED_INPUTS.forEach(function (id) { data[id] = el[id].value; });
    data.hashtags = el["opt-hashtags"].checked;
    data.ai = el["opt-ai"].checked;
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(data));
    } catch (err) {
      /* private mode or blocked storage: the app still works, just forgets */
    }
  }

  function loadSettings() {
    var data;
    try {
      data = JSON.parse(localStorage.getItem(STORE_KEY) || "{}");
    } catch (err) {
      data = {};
    }
    SAVED_INPUTS.forEach(function (id) {
      if (typeof data[id] === "string") el[id].value = data[id];
    });
    if (typeof data.hashtags === "boolean") el["opt-hashtags"].checked = data.hashtags;
    if (typeof data.ai === "boolean") el["opt-ai"].checked = data.ai;
    if (data.length) setSegment(el["seg-length"], "length", data.length);
    if (data.tone) setSegment(el["seg-tone"], "tone", data.tone);
    if (data.lang) setSegment(el["seg-lang"], "lang", data.lang);
    if (data.postertext) setSegment(el["seg-postertext"], "postertext", data.postertext);
    if (el["f-apikey"].value || el["opt-ai"].checked) el["ai-drawer"].open = true;
  }

  /* ------------------------------------------------------------- form */

  function setSegment(group, key, value) {
    var found = false;
    Array.prototype.forEach.call(group.querySelectorAll("button"), function (button) {
      var match = button.getAttribute("data-value") === value;
      button.classList.toggle("is-active", match);
      if (match) found = true;
    });
    if (found) state[key] = value;
  }

  function showFieldsForType() {
    Array.prototype.forEach.call(document.querySelectorAll(".field[data-types]"), function (field) {
      var types = field.getAttribute("data-types").split(/\s+/);
      field.hidden = types.indexOf(state.type) === -1;
    });
  }

  function setType(type) {
    state.type = type;
    Array.prototype.forEach.call(el.tabs.querySelectorAll(".tab"), function (tab) {
      var match = tab.getAttribute("data-type") === type;
      tab.classList.toggle("is-active", match);
      tab.setAttribute("aria-selected", match ? "true" : "false");
    });
    showFieldsForType();
  }

  function updateMentionPreview() {
    var preview = G.formatMentions(el["f-mentions"].value, state.lang);
    el["mention-preview"].textContent = preview
      ? "Ipapasok sa post: " + preview
      : "Walang i-mention.";
  }

  function collectOptions() {
    return {
      type: state.type,
      lang: state.lang,
      tone: state.tone,
      length: state.length,
      fields: {
        brand: el["f-brand"].value,
        item: el["f-item"].value,
        client: el["f-client"].value,
        window: el["f-window"].value,
        reason: el["f-reason"].value,
        whatsnew: el["f-whatsnew"].value,
        hours: el["f-hours"].value,
        slots: el["f-slots"].value
      },
      mentions: el["f-mentions"].value,
      footer: {
        contact: el["f-contact"].value,
        reseller: el["f-reseller"].value,
        payment: el["f-payment"].value,
        hours: el["f-openhours"].value
      },
      hashtags: el["opt-hashtags"].checked
    };
  }

  /* ------------------------------------------------------------- status */

  function setStatus(message, isWarning) {
    el.status.textContent = message || "";
    el.status.classList.toggle("is-warn", !!isWarning);
  }

  function setEngineBadge(source) {
    var live = source === "ai";
    el["engine-badge"].textContent = live ? "AI (Claude)" : "offline engine";
    el["engine-badge"].classList.toggle("pill-live", live);
    el["engine-badge"].classList.toggle("pill-muted", !live);
  }

  function updateCharCount() {
    el["char-count"].textContent = el.output.value.length + " characters";
  }

  /* ------------------------------------------------------------- generate */

  function paintResult(result) {
    state.lastResult = result;
    el.output.value = result.caption;
    updateCharCount();
    setEngineBadge(result.source);
    if (result.error) setStatus(result.error, true);
    else setStatus(result.source === "ai" ? "Bagong sulat galing sa Claude." : "Bagong caption — pindutin ulit para sa iba.");
    renderPoster();
  }

  /*
   * Changing the language, tone, length or post type should show that change
   * straight away, not wait for another press of Generate. Two things hold it
   * back: an edited caption (the user's own words are not thrown away) and AI
   * mode (every regenerate there costs money, so that stays a deliberate press).
   */
  function autoRefresh() {
    if (!state.lastResult) return;
    if (el.output.value !== state.lastResult.caption) {
      setStatus("May sarili kang edit — pindutin ang Generate kung gusto mong palitan.");
      return;
    }
    // Only AI mode that can actually bill holds the refresh back; with no key
    // saved it would just fall back to the offline engine anyway.
    if (el["opt-ai"].checked && el["f-apikey"].value.trim()) {
      setStatus("Pindutin ang Generate para sa bagong sulat ng AI.");
      return;
    }
    paintResult(G.generatePost(collectOptions()));
  }

  function missingRequired(opts) {
    if (opts.type === "maintenance" && !opts.fields.window.trim()) {
      return "Tip: ilagay ang oras ng maintenance para mas tiyak ang post.";
    }
    if (opts.type === "update" && !opts.fields.whatsnew.trim()) {
      return "Tip: isulat ang bago sa update para hindi generic ang post.";
    }
    if (opts.type === "feedback" && !opts.fields.item.trim() && !opts.fields.client.trim()) {
      return "Tip: ilagay ang product o pangalan ng customer para mas personal.";
    }
    return "";
  }

  function generate() {
    if (state.busy) return;
    var opts = collectOptions();
    var tip = missingRequired(opts);
    var useAI = el["opt-ai"].checked;
    var key = el["f-apikey"].value;

    saveSettings();

    if (!useAI) {
      var result = G.generatePost(opts);
      paintResult(result);
      if (tip) setStatus(tip);
      return;
    }

    state.busy = true;
    el["btn-generate"].disabled = true;
    el["btn-regenerate"].disabled = true;
    setStatus("Iniisip pa ng Claude...");

    AI.generateWithAI(opts, key)
      .then(paintResult)
      .catch(function (err) {
        var fallback = G.generatePost(opts);
        paintResult(fallback);
        setStatus(String(err && err.message ? err.message : err), true);
      })
      .then(function () {
        state.busy = false;
        el["btn-generate"].disabled = false;
        el["btn-regenerate"].disabled = false;
      });
  }

  /* ------------------------------------------------------------- copy */

  function copyCaption() {
    var text = el.output.value;
    if (!text.trim()) {
      setStatus("Wala pang caption — pindutin muna ang Generate.", true);
      return;
    }

    function fallbackCopy() {
      el.output.focus();
      el.output.select();
      var ok = false;
      try {
        ok = document.execCommand("copy");
      } catch (err) {
        ok = false;
      }
      el.output.setSelectionRange(text.length, text.length);
      setStatus(
        ok ? "Nakopya na — pwede ka nang mag-paste." : "Hindi makopya automatically — pindutin Ctrl+C, naka-select na ang text.",
        !ok
      );
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text)
        .then(function () { setStatus("Nakopya na — pwede ka nang mag-paste."); })
        .catch(fallbackCopy);
    } else {
      fallbackCopy();
    }
  }

  /* ------------------------------------------------------------- photo */

  function loadImageFile(file) {
    if (!file) return;
    if (!/^image\//.test(file.type)) {
      setStatus("Larawan lang po ang pwede dito.", true);
      return;
    }
    var reader = new FileReader();
    reader.onload = function () {
      var img = new Image();
      img.onload = function () {
        state.image = img;
        state.imageName = file.name;
        el["photo-preview"].src = reader.result;
        el["photo-preview"].hidden = false;
        el["dropzone-empty"].hidden = true;
        el["photo-actions"].hidden = false;
        el["photo-name"].textContent = file.name;
        setStatus("Nailagay na ang photo — nasa PC mo lang ito.");
        renderPoster();
      };
      img.onerror = function () {
        setStatus("Hindi mabuksan ang larawan — subukan ang ibang file.", true);
      };
      img.src = reader.result;
    };
    reader.onerror = function () {
      setStatus("Hindi mabasa ang file.", true);
    };
    reader.readAsDataURL(file);
  }

  function removePhoto() {
    state.image = null;
    state.imageName = "";
    el["file-input"].value = "";
    el["photo-preview"].hidden = true;
    el["photo-preview"].removeAttribute("src");
    el["dropzone-empty"].hidden = false;
    el["photo-actions"].hidden = true;
    el["photo-name"].textContent = "";
    renderPoster();
  }

  /* ------------------------------------------------------------- poster */

  /* Split whatever is in the output box into poster caption and footer,
     leaving hashtags out of the image. */
  function splitForPoster(text) {
    var parts = String(text || "").split(DIVIDER);
    var body = parts[0] || "";
    var footer = parts.length > 1 ? parts.slice(1).join(DIVIDER) : "";

    function withoutHashtagLines(block) {
      return block
        .split("\n")
        .filter(function (line) { return !/^\s*#\S/.test(line); })
        .join("\n")
        .replace(/\n{3,}/g, "\n\n")
        .trim();
    }

    return {
      caption: withoutHashtagLines(body),
      footer: withoutHashtagLines(footer)
    };
  }

  /* The caption goes in the post text anyway, so the poster shows only as much
     of it as the user wants over the photo. */
  function posterCaption(fullCaption) {
    if (state.postertext === "none") return "";
    if (state.postertext === "full") return fullCaption;
    var paragraphs = fullCaption.split(/\n\s*\n/).map(function (p) { return p.trim(); });
    var first = paragraphs.filter(Boolean)[0] || "";
    return first.split("\n").slice(0, 2).join("\n");
  }

  function renderPoster() {
    var split = splitForPoster(el.output.value);
    var showText = state.postertext !== "none";
    var caption = posterCaption(split.caption);
    var footer = showText ? split.footer : "";
    var badge = showText && state.lastResult ? state.lastResult.badge : "";

    if (!caption && !footer && !state.image) {
      var ctx = el.poster.getContext("2d");
      ctx.clearRect(0, 0, el.poster.width, el.poster.height);
      return;
    }
    POSTER.drawPoster(el.poster, {
      image: state.image,
      badge: badge,
      caption: caption,
      footer: footer,
      accent: "#22c55e"
    });
  }

  function downloadPoster() {
    renderPoster();
    var stamp = new Date().toISOString().slice(0, 10);
    var name = "genhup-" + state.type + "-" + stamp + ".png";
    var link = document.createElement("a");
    try {
      link.href = el.poster.toDataURL("image/png");
    } catch (err) {
      setStatus("Hindi ma-export ang poster sa browser na ito.", true);
      return;
    }
    link.download = name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setStatus("Na-download: " + name);
  }

  /* ------------------------------------------------------------- events */

  el.tabs.addEventListener("click", function (event) {
    var tab = event.target.closest(".tab");
    if (!tab || tab.getAttribute("data-type") === state.type) return;
    setType(tab.getAttribute("data-type"));
    autoRefresh();
  });

  [
    ["seg-length", "length"],
    ["seg-tone", "tone"],
    ["seg-lang", "lang"],
    ["seg-postertext", "postertext"]
  ].forEach(function (pair) {
    el[pair[0]].addEventListener("click", function (event) {
      var button = event.target.closest("button");
      if (!button) return;
      setSegment(el[pair[0]], pair[1], button.getAttribute("data-value"));
      if (pair[1] === "lang") updateMentionPreview();
      if (pair[1] === "postertext") renderPoster();
      else autoRefresh();
      saveSettings();
    });
  });

  el["f-mentions"].addEventListener("input", updateMentionPreview);

  SAVED_INPUTS.concat(["opt-hashtags", "opt-ai"]).forEach(function (id) {
    el[id].addEventListener("change", saveSettings);
    el[id].addEventListener("input", saveSettings);
  });

  el["btn-generate"].addEventListener("click", generate);
  el["btn-regenerate"].addEventListener("click", generate);
  el["btn-copy"].addEventListener("click", copyCaption);
  el["btn-render"].addEventListener("click", function () {
    renderPoster();
    setStatus("Na-render ang poster.");
  });
  el["btn-download"].addEventListener("click", downloadPoster);
  el["btn-remove-photo"].addEventListener("click", function (event) {
    event.stopPropagation();
    removePhoto();
  });

  el.output.addEventListener("input", updateCharCount);

  el.dropzone.addEventListener("click", function () { el["file-input"].click(); });
  el.dropzone.addEventListener("keydown", function (event) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      el["file-input"].click();
    }
  });
  el["file-input"].addEventListener("change", function (event) {
    loadImageFile(event.target.files && event.target.files[0]);
  });

  ["dragenter", "dragover"].forEach(function (name) {
    el.dropzone.addEventListener(name, function (event) {
      event.preventDefault();
      el.dropzone.classList.add("is-over");
    });
  });
  ["dragleave", "drop"].forEach(function (name) {
    el.dropzone.addEventListener(name, function (event) {
      event.preventDefault();
      el.dropzone.classList.remove("is-over");
    });
  });
  el.dropzone.addEventListener("drop", function (event) {
    var files = event.dataTransfer && event.dataTransfer.files;
    loadImageFile(files && files[0]);
  });

  document.addEventListener("keydown", function (event) {
    if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
      event.preventDefault();
      generate();
    }
  });

  /* ------------------------------------------------------------- boot */

  loadSettings();
  setType("feedback");
  updateMentionPreview();
  updateCharCount();
  setEngineBadge("offline");
})();
