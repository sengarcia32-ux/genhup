"""GenHup desktop app — the Tkinter UI.

Run it with:  python -m genhup
"""

from __future__ import annotations

import datetime as _dt
import threading
import tkinter as tk
from pathlib import Path
from tkinter import filedialog, font as tkfont, messagebox, ttk
from typing import Any, Callable, Dict, List

from . import settings as settings_store
from .ai import generate_with_ai
from .generator import DIVIDER, Generator, Post, PostOptions, format_mentions
from .templates import TemplateBankError, get_bank

# ---------------------------------------------------------------- palette

BG = "#0b0b0f"
PANEL = "#16161f"
PANEL2 = "#1d1d28"
LINE = "#2a2a38"
TEXT = "#f2f2f5"
DIM = "#a2a2b4"
ACCENT = "#22c55e"
ACCENT_INK = "#06120a"
ACCENT_SOFT = "#16301f"
DANGER = "#f87171"

FONT = "Segoe UI"

TYPE_TABS = [
    ("feedback", "💬  Feedback"),
    ("maintenance", "🛠️  Maintenance"),
    ("update", "🚀  Update"),
    ("online", "🟢  Online"),
]

# field key -> (label, post types it belongs to, placeholder hint)
FIELDS = [
    ("brand", "Shop / page name", None, "hal. SemGarcia Shop"),
    ("item", "Product o service", {"feedback", "update", "online"}, "hal. Netflix premium slot"),
    ("client", "Pangalan ng customer na nagbigay ng feedback", {"feedback"}, "hal. Ate Jen"),
    ("window", "Oras ng maintenance", {"maintenance"}, "hal. 10PM - 12MN ngayong gabi"),
    ("reason", "Dahilan (optional)", {"maintenance"}, "hal. server upgrade"),
    ("whatsnew", "Ano ang bago?", {"update"}, "hal. mas mabilis na auto-renew"),
    ("hours", "Oras na online ka (optional)", {"online"}, "hal. 8AM - 9PM"),
    ("slots", "Natitirang slots (optional)", {"online"}, "hal. 3"),
]


class Segmented(ttk.Frame):
    """A row of buttons where exactly one is active."""

    def __init__(self, parent, values: List[tuple], command: Callable[[str], None],
                 initial: str = "") -> None:
        super().__init__(parent, style="Panel.TFrame")
        self._command = command
        self._buttons: Dict[str, tk.Button] = {}
        self.value = initial or (values[0][0] if values else "")

        for index, (value, label) in enumerate(values):
            button = tk.Button(
                self, text=label, font=(FONT, 9, "bold"), bd=0, relief="flat",
                padx=10, pady=6, cursor="hand2", highlightthickness=1,
                command=lambda v=value: self.set(v, notify=True),
            )
            button.grid(row=0, column=index, padx=(0, 6), sticky="ew")
            self.columnconfigure(index, weight=1)
            self._buttons[value] = button

        self.set(self.value, notify=False)

    def set(self, value: str, notify: bool = True) -> None:
        if value not in self._buttons:
            return
        self.value = value
        for key, button in self._buttons.items():
            active = key == value
            button.configure(
                bg=ACCENT_SOFT if active else PANEL2,
                fg=ACCENT if active else DIM,
                activebackground=ACCENT_SOFT if active else PANEL2,
                activeforeground=ACCENT if active else TEXT,
                highlightbackground=ACCENT if active else LINE,
                highlightcolor=ACCENT if active else LINE,
            )
        if notify:
            self._command(value)


class GenHupApp(tk.Tk):
    def __init__(self) -> None:
        super().__init__()
        self.title("GenHup — Post Generator")
        self.configure(bg=BG)
        self._fit_to_screen(1240, 900)
        self.minsize(900, 620)

        self.bank = get_bank()
        self.generator = Generator(self.bank)
        self.settings = settings_store.load()

        self.post_type = "feedback"
        self.last_post: Post | None = None
        self.photo_path: Path | None = None
        self.photo_image = None          # PIL image, kept for the poster
        self._preview_ref = None         # Tk image, kept so it is not GC'd
        self._thumb_ref = None
        self.busy = False

        self.entries: Dict[str, tk.Entry] = {}
        self.field_rows: Dict[str, ttk.Frame] = {}

        self._build_styles()
        self._build_header()
        self._build_tabs()
        self._build_body()
        self._build_statusbar()

        self._use_dark_titlebar()
        self._apply_saved_settings()
        self._show_fields_for_type()
        self._update_mention_preview()
        self.bind("<Control-Return>", lambda _event: self.generate())
        self.protocol("WM_DELETE_WINDOW", self._on_close)

    def _fit_to_screen(self, want_width: int, want_height: int) -> None:
        """Never open bigger than the display, and start centred."""
        screen_w = self.winfo_screenwidth()
        screen_h = self.winfo_screenheight()
        width = min(want_width, screen_w - 60)
        height = min(want_height, screen_h - 90)
        x = max(0, (screen_w - width) // 2)
        y = max(0, (screen_h - height) // 2 - 20)
        self.geometry(f"{width}x{height}+{x}+{y}")

    def _use_dark_titlebar(self) -> None:
        """Windows 10/11 draws a white title bar unless asked otherwise."""
        try:
            import ctypes

            self.update_idletasks()
            handle = ctypes.windll.user32.GetParent(self.winfo_id())
            ctypes.windll.dwmapi.DwmSetWindowAttribute(
                handle, 20, ctypes.byref(ctypes.c_int(1)), ctypes.sizeof(ctypes.c_int)
            )
        except Exception:  # noqa: BLE001 - cosmetic only, never worth a crash
            pass

    # ------------------------------------------------------------- styling

    def _build_styles(self) -> None:
        style = ttk.Style(self)
        try:
            style.theme_use("clam")
        except tk.TclError:
            pass
        style.configure(".", background=BG, foreground=TEXT, font=(FONT, 10))
        style.configure("Panel.TFrame", background=PANEL)
        style.configure("Bg.TFrame", background=BG)
        style.configure("Panel.TLabel", background=PANEL, foreground=TEXT, font=(FONT, 10))
        style.configure("Field.TLabel", background=PANEL, foreground=TEXT, font=(FONT, 9, "bold"))
        style.configure("Dim.TLabel", background=PANEL, foreground=DIM, font=(FONT, 9))
        style.configure("Title.TLabel", background=PANEL, foreground=TEXT, font=(FONT, 17, "bold"))
        style.configure("Sub.TLabel", background=PANEL, foreground=DIM, font=(FONT, 9))
        style.configure("Section.TLabel", background=PANEL, foreground=DIM, font=(FONT, 9, "bold"))
        style.configure(
            "Vertical.TScrollbar", background=PANEL2, troughcolor=BG,
            bordercolor=BG, arrowcolor=DIM, darkcolor=PANEL2, lightcolor=PANEL2,
        )
        style.configure(
            "Check.TCheckbutton", background=PANEL, foreground=TEXT,
            font=(FONT, 9), focuscolor=PANEL,
        )
        style.map(
            "Check.TCheckbutton",
            background=[("active", PANEL)],
            foreground=[("active", TEXT)],
        )

    def _button(self, parent, text, command, primary=False, small=False):
        return tk.Button(
            parent, text=text, command=command, cursor="hand2",
            font=(FONT, 9 if small else 10, "bold"), bd=0, relief="flat",
            padx=12 if small else 16, pady=6 if small else 9,
            highlightthickness=1,
            bg=ACCENT if primary else PANEL2,
            fg=ACCENT_INK if primary else TEXT,
            activebackground=ACCENT if primary else LINE,
            activeforeground=ACCENT_INK if primary else TEXT,
            highlightbackground=ACCENT if primary else LINE,
            disabledforeground=DIM,
        )

    def _entry(self, parent, width=38) -> tk.Entry:
        entry = tk.Entry(
            parent, font=(FONT, 10), bg=PANEL2, fg=TEXT, insertbackground=ACCENT,
            relief="flat", highlightthickness=1, highlightbackground=LINE,
            highlightcolor=ACCENT, width=width,
        )
        return entry

    # -------------------------------------------------------------- header

    def _build_header(self) -> None:
        header = ttk.Frame(self, style="Panel.TFrame", padding=(18, 14))
        header.pack(fill="x")

        left = ttk.Frame(header, style="Panel.TFrame")
        left.pack(side="left")
        ttk.Label(left, text="📣  GenHup", style="Title.TLabel").pack(anchor="w")
        ttk.Label(
            left,
            text="Feedback & announcement generator — lokal, walang internet na kailangan.",
            style="Sub.TLabel",
        ).pack(anchor="w")

        self.engine_badge = tk.Label(
            header, text=" offline engine ", font=(FONT, 8, "bold"),
            bg=PANEL2, fg=DIM, padx=10, pady=4,
        )
        self.engine_badge.pack(side="right")

    def _build_tabs(self) -> None:
        bar = ttk.Frame(self, style="Bg.TFrame", padding=(18, 10, 18, 0))
        bar.pack(fill="x")
        self.tab_buttons: Dict[str, tk.Button] = {}
        for value, label in TYPE_TABS:
            button = tk.Button(
                bar, text=label, font=(FONT, 10, "bold"), bd=0, relief="flat",
                padx=16, pady=9, cursor="hand2", highlightthickness=1,
                command=lambda v=value: self.set_type(v),
            )
            button.pack(side="left", padx=(0, 8))
            self.tab_buttons[value] = button
        self._paint_tabs()

    def _paint_tabs(self) -> None:
        for value, button in self.tab_buttons.items():
            active = value == self.post_type
            button.configure(
                bg=PANEL if active else PANEL2,
                fg=TEXT if active else DIM,
                activebackground=PANEL if active else PANEL2,
                activeforeground=TEXT,
                highlightbackground=ACCENT if active else LINE,
            )

    # ---------------------------------------------------------------- body

    def _build_body(self) -> None:
        body = ttk.Frame(self, style="Bg.TFrame", padding=(18, 12, 18, 6))
        body.pack(fill="both", expand=True)
        body.columnconfigure(0, weight=1, uniform="col")
        body.columnconfigure(1, weight=1, uniform="col")
        body.rowconfigure(0, weight=1)

        self._build_form(body)
        self._build_output(body)

    def _scrollable(self, parent) -> ttk.Frame:
        shell = ttk.Frame(parent, style="Panel.TFrame")
        canvas = tk.Canvas(shell, bg=PANEL, highlightthickness=0, bd=0)
        scrollbar = ttk.Scrollbar(shell, orient="vertical", command=canvas.yview,
                                  style="Vertical.TScrollbar")
        inner = ttk.Frame(canvas, style="Panel.TFrame", padding=(16, 14))

        window = canvas.create_window((0, 0), window=inner, anchor="nw")
        canvas.configure(yscrollcommand=scrollbar.set)
        canvas.pack(side="left", fill="both", expand=True)
        scrollbar.pack(side="right", fill="y")

        inner.bind("<Configure>", lambda _e: canvas.configure(scrollregion=canvas.bbox("all")))
        canvas.bind("<Configure>", lambda e: canvas.itemconfigure(window, width=e.width))

        def on_wheel(event):
            canvas.yview_scroll(-1 * (event.delta // 120), "units")

        canvas.bind_all("<MouseWheel>", on_wheel)
        shell.grid(row=0, column=0, sticky="nsew", padx=(0, 9))
        return inner

    def _build_form(self, parent) -> None:
        form = self._scrollable(parent)
        ttk.Label(form, text="MGA DETALYE", style="Section.TLabel").pack(anchor="w", pady=(0, 10))

        for key, label, types, hint in FIELDS:
            row = ttk.Frame(form, style="Panel.TFrame")
            row.pack(fill="x", pady=(0, 10))
            ttk.Label(row, text=label, style="Field.TLabel").pack(anchor="w")
            entry = self._entry(row)
            entry.pack(fill="x", pady=(4, 0))
            self._add_placeholder(entry, hint)
            self.entries[key] = entry
            if types is not None:
                self.field_rows[key] = row
                row.types = types  # type: ignore[attr-defined]

        row = ttk.Frame(form, style="Panel.TFrame")
        row.pack(fill="x", pady=(0, 4))
        ttk.Label(row, text="I-mention na tao (paghiwalayin ng comma)",
                  style="Field.TLabel").pack(anchor="w")
        self.mentions_entry = self._entry(row)
        self.mentions_entry.pack(fill="x", pady=(4, 0))
        self._add_placeholder(self.mentions_entry, "hal. ate jen, kuya mark")
        self.mentions_entry.bind("<KeyRelease>", lambda _e: self._update_mention_preview())
        self.mention_preview = ttk.Label(row, text="Walang i-mention.", style="Dim.TLabel")
        self.mention_preview.pack(anchor="w", pady=(4, 0))

        self.seg_length = self._segment_block(
            form, "Haba ng post",
            [("short", "Short sentence"), ("long", "Long sentence")],
            lambda _v: self._on_option_change(),
        )
        self.seg_tone = self._segment_block(
            form, "Tono",
            [("chill", "Chill"), ("hype", "Hype"), ("pro", "Pro")],
            lambda _v: self._on_option_change(),
        )
        self.seg_lang = self._segment_block(
            form, "Lengguwahe",
            [("taglish", "Taglish"), ("tagalog", "Tagalog"), ("english", "English")],
            lambda _v: self._on_language_change(),
        )

        self.hashtags_var = tk.BooleanVar(value=True)
        ttk.Checkbutton(
            form, text="Isama ang hashtags", variable=self.hashtags_var,
            style="Check.TCheckbutton", command=self._on_option_change,
        ).pack(anchor="w", pady=(2, 12))

        self._build_photo_block(form)
        self._build_footer_block(form)
        self._build_ai_block(form)

    def _segment_block(self, parent, title, values, command) -> Segmented:
        row = ttk.Frame(parent, style="Panel.TFrame")
        row.pack(fill="x", pady=(6, 10))
        ttk.Label(row, text=title, style="Field.TLabel").pack(anchor="w", pady=(0, 5))
        segment = Segmented(row, values, command)
        segment.pack(fill="x")
        return segment

    def _build_photo_block(self, parent) -> None:
        block = ttk.Frame(parent, style="Panel.TFrame")
        block.pack(fill="x", pady=(4, 12))
        ttk.Label(block, text="Photo (mula sa PC mo)", style="Field.TLabel").pack(anchor="w")

        buttons = ttk.Frame(block, style="Panel.TFrame")
        buttons.pack(fill="x", pady=(6, 6))
        self._button(buttons, "🖼️  Pumili ng photo", self.choose_photo, small=True).pack(side="left")
        self._button(buttons, "📋  I-paste", self.paste_photo, small=True).pack(side="left", padx=6)
        self._button(buttons, "✕  Alisin", self.remove_photo, small=True).pack(side="left")

        self.photo_label = ttk.Label(
            block, text="Wala pang photo — opsyonal lang ito.", style="Dim.TLabel"
        )
        self.photo_label.pack(anchor="w")

    def _build_footer_block(self, parent) -> None:
        block = ttk.Frame(parent, style="Panel.TFrame")
        block.pack(fill="x", pady=(6, 12))
        ttk.Label(block, text="CONTACT FOOTER (isang beses lang itype)",
                  style="Section.TLabel").pack(anchor="w", pady=(0, 8))

        self.contact_text = tk.Text(
            block, height=3, width=30, font=(FONT, 10), bg=PANEL2, fg=TEXT, insertbackground=ACCENT,
            relief="flat", highlightthickness=1, highlightbackground=LINE,
            highlightcolor=ACCENT, wrap="word",
        )
        ttk.Label(block, text="For inquiries — contact details", style="Field.TLabel").pack(anchor="w")
        self.contact_text.pack(fill="x", pady=(4, 10))

        for key, label, hint in [
            ("reseller", "Resellership line", "Open pa ang reseller slots — DM for pricelist"),
            ("payment", "Payment options", "GCash / Maya / BPI"),
            ("openhours", "Open hours", "Lunes - Sabado, 8AM - 9PM"),
        ]:
            ttk.Label(block, text=label, style="Field.TLabel").pack(anchor="w")
            entry = self._entry(block)
            entry.pack(fill="x", pady=(4, 10))
            self._add_placeholder(entry, hint)
            self.entries[key] = entry

    def _build_ai_block(self, parent) -> None:
        block = ttk.Frame(parent, style="Panel.TFrame")
        block.pack(fill="x", pady=(6, 10))
        ttk.Label(block, text="AI MODE (OPTIONAL)", style="Section.TLabel").pack(anchor="w", pady=(0, 6))
        ttk.Label(
            block,
            text=("Kapag walang key, offline templates ang gamit — mabilis at libre.\n"
                  "Ang key ay naka-save sa PC mo lang, at sa Anthropic API lang ipinapadala."),
            style="Dim.TLabel", justify="left",
        ).pack(anchor="w", pady=(0, 6))

        self.use_ai_var = tk.BooleanVar(value=False)
        ttk.Checkbutton(
            block, text="Gamitin ang AI kapag nag-generate", variable=self.use_ai_var,
            style="Check.TCheckbutton",
        ).pack(anchor="w", pady=(0, 8))

        ttk.Label(block, text="Claude API key", style="Field.TLabel").pack(anchor="w")
        self.api_entry = self._entry(block)
        self.api_entry.configure(show="•")
        self.api_entry.pack(fill="x", pady=(4, 0))

    # -------------------------------------------------------------- output

    def _build_output(self, parent) -> None:
        panel = ttk.Frame(parent, style="Panel.TFrame", padding=(16, 14))
        panel.grid(row=0, column=1, sticky="nsew", padx=(9, 0))
        panel.rowconfigure(3, weight=1)
        panel.columnconfigure(0, weight=1)

        head = ttk.Frame(panel, style="Panel.TFrame")
        head.grid(row=0, column=0, sticky="ew")
        ttk.Label(head, text="RESULTA", style="Section.TLabel").pack(side="left")
        self.char_count = ttk.Label(head, text="0 characters", style="Dim.TLabel")
        self.char_count.pack(side="right")

        actions = ttk.Frame(panel, style="Panel.TFrame")
        actions.grid(row=1, column=0, sticky="ew", pady=(10, 6))
        self.generate_button = self._button(actions, "⚡  Generate", self.generate, primary=True)
        self.generate_button.pack(side="left")
        self.regen_button = self._button(actions, "🎲  Iba naman", self.generate)
        self.regen_button.pack(side="left", padx=8)
        self._button(actions, "📋  Copy", self.copy_caption).pack(side="left")

        self.inline_status = ttk.Label(panel, text="", style="Dim.TLabel")
        self.inline_status.grid(row=2, column=0, sticky="w")

        output_shell = ttk.Frame(panel, style="Panel.TFrame")
        output_shell.grid(row=3, column=0, sticky="nsew", pady=(6, 10))
        self.output = tk.Text(
            output_shell, font=(FONT, 11), bg=PANEL2, fg=TEXT, insertbackground=ACCENT,
            relief="flat", highlightthickness=1, highlightbackground=LINE,
            highlightcolor=ACCENT, wrap="word", padx=12, pady=10,
            height=6, width=44,
        )
        scroll = ttk.Scrollbar(output_shell, orient="vertical", command=self.output.yview,
                               style="Vertical.TScrollbar")
        self.output.configure(yscrollcommand=scroll.set)
        self.output.pack(side="left", fill="both", expand=True)
        scroll.pack(side="right", fill="y")
        self.output.bind("<KeyRelease>", lambda _e: self._update_char_count())

        poster_head = ttk.Frame(panel, style="Panel.TFrame")
        poster_head.grid(row=4, column=0, sticky="ew", pady=(4, 6))
        ttk.Label(poster_head, text="POSTER  ·  1080 × 1350", style="Section.TLabel").pack(side="left")
        self._button(poster_head, "⬇️  I-save ang PNG", self.save_poster, small=True).pack(side="right")

        self.seg_poster = Segmented(
            panel,
            [("headline", "Headline lang"), ("full", "Buong caption"), ("none", "Photo lang")],
            lambda _v: self.render_poster(),
        )
        self.seg_poster.grid(row=5, column=0, sticky="ew", pady=(0, 8))

        holder = tk.Frame(panel, bg=PANEL2, height=210, bd=0,
                          highlightthickness=1, highlightbackground=LINE)
        holder.grid(row=6, column=0, sticky="ew")
        holder.pack_propagate(False)
        self.poster_label = tk.Label(holder, bg=PANEL2, bd=0,
                                     text="Walang preview pa.", fg=DIM, font=(FONT, 9))
        self.poster_label.pack(fill="both", expand=True)

    def _build_statusbar(self) -> None:
        bar = ttk.Frame(self, style="Panel.TFrame", padding=(18, 8))
        bar.pack(fill="x", side="bottom")
        self.status = ttk.Label(bar, text="Handa na.", style="Dim.TLabel")
        self.status.pack(side="left")
        ttk.Label(bar, text="Ctrl+Enter = Generate", style="Dim.TLabel").pack(side="right")

    # --------------------------------------------------------- placeholders

    def _add_placeholder(self, entry: tk.Entry, hint: str) -> None:
        entry._hint = hint  # type: ignore[attr-defined]
        entry.insert(0, hint)
        entry.configure(fg=DIM)

        def on_focus_in(_event):
            if entry.get() == hint:
                entry.delete(0, "end")
                entry.configure(fg=TEXT)

        def on_focus_out(_event):
            if not entry.get().strip():
                entry.delete(0, "end")
                entry.insert(0, hint)
                entry.configure(fg=DIM)

        entry.bind("<FocusIn>", on_focus_in)
        entry.bind("<FocusOut>", on_focus_out)

    def _value(self, entry: tk.Entry) -> str:
        text = entry.get().strip()
        if text == getattr(entry, "_hint", None):
            return ""
        return text

    def _set_value(self, entry: tk.Entry, value: str) -> None:
        entry.delete(0, "end")
        if value:
            entry.insert(0, value)
            entry.configure(fg=TEXT)
        else:
            entry.insert(0, getattr(entry, "_hint", ""))
            entry.configure(fg=DIM)

    # ------------------------------------------------------------ settings

    def _apply_saved_settings(self) -> None:
        saved = self.settings
        self._set_value(self.entries["brand"], saved.get("brand", ""))
        self._set_value(self.entries["reseller"], saved.get("reseller", ""))
        self._set_value(self.entries["payment"], saved.get("payment", ""))
        self._set_value(self.entries["openhours"], saved.get("openhours", ""))
        self.contact_text.delete("1.0", "end")
        self.contact_text.insert("1.0", saved.get("contact", ""))
        if saved.get("api_key"):
            self.api_entry.insert(0, saved["api_key"])
        self.use_ai_var.set(bool(saved.get("use_ai", False)))
        self.hashtags_var.set(bool(saved.get("hashtags", True)))
        self.seg_length.set(saved.get("length", "short"), notify=False)
        self.seg_tone.set(saved.get("tone", "chill"), notify=False)
        self.seg_lang.set(saved.get("lang", "taglish"), notify=False)
        self.seg_poster.set(saved.get("postertext", "headline"), notify=False)

    def _collect_settings(self) -> Dict[str, Any]:
        return {
            "brand": self._value(self.entries["brand"]),
            "contact": self.contact_text.get("1.0", "end").strip(),
            "reseller": self._value(self.entries["reseller"]),
            "payment": self._value(self.entries["payment"]),
            "openhours": self._value(self.entries["openhours"]),
            "api_key": self.api_entry.get().strip(),
            "use_ai": bool(self.use_ai_var.get()),
            "hashtags": bool(self.hashtags_var.get()),
            "length": self.seg_length.value,
            "tone": self.seg_tone.value,
            "lang": self.seg_lang.value,
            "postertext": self.seg_poster.value,
        }

    def _save_settings(self) -> None:
        settings_store.save(self._collect_settings())

    def _on_close(self) -> None:
        self._save_settings()
        self.destroy()

    # ---------------------------------------------------------------- form

    def set_type(self, post_type: str) -> None:
        if post_type == self.post_type:
            return
        self.post_type = post_type
        self._paint_tabs()
        self._show_fields_for_type()
        self._auto_refresh()

    def _show_fields_for_type(self) -> None:
        for key, row in self.field_rows.items():
            if self.post_type in row.types:  # type: ignore[attr-defined]
                row.pack(fill="x", pady=(0, 10))
            else:
                row.pack_forget()

    def _update_mention_preview(self) -> None:
        preview = format_mentions(self._value(self.mentions_entry), self.seg_lang.value, self.bank)
        self.mention_preview.configure(
            text=f"Ipapasok sa post: {preview}" if preview else "Walang i-mention."
        )

    def current_options(self) -> PostOptions:
        return PostOptions(
            type=self.post_type,
            lang=self.seg_lang.value,
            tone=self.seg_tone.value,
            length=self.seg_length.value,
            fields={key: self._value(self.entries[key])
                    for key, _label, _types, _hint in FIELDS},
            mentions=self._value(self.mentions_entry),
            footer={
                "contact": self.contact_text.get("1.0", "end").strip(),
                "reseller": self._value(self.entries["reseller"]),
                "payment": self._value(self.entries["payment"]),
                "hours": self._value(self.entries["openhours"]),
            },
            hashtags=bool(self.hashtags_var.get()),
        )

    # ------------------------------------------------------------ generate

    def _on_language_change(self) -> None:
        self._update_mention_preview()
        self._auto_refresh()

    def _on_option_change(self) -> None:
        self._auto_refresh()

    def _auto_refresh(self) -> None:
        """
        Changing language, tone, length or type should show that change right
        away. Two things hold it back: a caption the user edited by hand, and AI
        mode, where every regenerate costs money.
        """
        if not self.last_post:
            return
        if self.output.get("1.0", "end").strip() != self.last_post.caption.strip():
            self.set_status("May sarili kang edit — pindutin ang Generate kung gusto mong palitan.")
            return
        # Only AI mode that can actually bill holds the refresh back; with no
        # key saved it would just fall back to the offline engine anyway.
        if self.use_ai_var.get() and self.api_entry.get().strip():
            self.set_status("Pindutin ang Generate para sa bagong sulat ng AI.")
            return
        self._paint_post(self.generator.generate(self.current_options()))

    def generate(self) -> None:
        if self.busy:
            return
        options = self.current_options()
        self._save_settings()

        if not self.use_ai_var.get():
            self._paint_post(self.generator.generate(options))
            tip = self._tip_for(options)
            if tip:
                self.set_status(tip)
            return

        self.busy = True
        self.generate_button.configure(state="disabled")
        self.regen_button.configure(state="disabled")
        self.set_status("Iniisip pa ng Claude...")
        api_key = self.api_entry.get().strip()

        def work() -> None:
            post = generate_with_ai(options, api_key, self.generator)
            self.after(0, lambda: self._finish_ai(post))

        threading.Thread(target=work, daemon=True).start()

    def _finish_ai(self, post: Post) -> None:
        self.busy = False
        self.generate_button.configure(state="normal")
        self.regen_button.configure(state="normal")
        self._paint_post(post)

    @staticmethod
    def _tip_for(options: PostOptions) -> str:
        fields = options.fields
        if options.type == "maintenance" and not fields.get("window"):
            return "Tip: ilagay ang oras ng maintenance para mas tiyak ang post."
        if options.type == "update" and not fields.get("whatsnew"):
            return "Tip: isulat ang bago sa update para hindi generic ang post."
        if options.type == "feedback" and not fields.get("item") and not fields.get("client"):
            return "Tip: ilagay ang product o pangalan ng customer para mas personal."
        return ""

    def _paint_post(self, post: Post) -> None:
        self.last_post = post
        self.output.delete("1.0", "end")
        self.output.insert("1.0", post.caption)
        self._update_char_count()
        self._set_engine_badge(post.source)
        if post.error:
            self.set_status(post.error, warn=True)
        elif post.source == "ai":
            self.set_status("Bagong sulat galing sa Claude.")
        else:
            self.set_status("Bagong caption — pindutin ulit para sa iba.")
        self.render_poster()

    def _set_engine_badge(self, source: str) -> None:
        live = source == "ai"
        self.engine_badge.configure(
            text=" AI (Claude) " if live else " offline engine ",
            fg=ACCENT if live else DIM,
            bg=ACCENT_SOFT if live else PANEL2,
        )

    def _update_char_count(self) -> None:
        count = len(self.output.get("1.0", "end-1c"))
        self.char_count.configure(text=f"{count} characters")

    def set_status(self, message: str, warn: bool = False) -> None:
        self.status.configure(text=message, foreground=DANGER if warn else DIM)
        self.inline_status.configure(text=message, foreground=DANGER if warn else ACCENT)

    # --------------------------------------------------------------- photo

    def choose_photo(self) -> None:
        path = filedialog.askopenfilename(
            title="Pumili ng photo",
            filetypes=[("Mga larawan", "*.png *.jpg *.jpeg *.webp *.bmp *.gif"),
                       ("Lahat ng file", "*.*")],
        )
        if not path:
            return
        try:
            from PIL import Image
            with Image.open(path) as opened:
                self.photo_image = opened.copy()
            self.photo_path = Path(path)
            self.photo_label.configure(text=f"Photo: {self.photo_path.name}")
            self.set_status("Nailagay na ang photo — nasa PC mo lang ito.")
            self.render_poster()
        except Exception as err:  # noqa: BLE001
            messagebox.showerror("GenHup", f"Hindi mabuksan ang larawan:\n{err}")

    def paste_photo(self) -> None:
        try:
            from PIL import ImageGrab
            grabbed = ImageGrab.grabclipboard()
        except Exception:  # noqa: BLE001
            grabbed = None

        if isinstance(grabbed, list) and grabbed:
            self._load_photo_path(grabbed[0])
            return
        if grabbed is None or isinstance(grabbed, list):
            self.set_status("Walang larawan sa clipboard — mag-screenshot muna.", warn=True)
            return

        self.photo_image = grabbed
        self.photo_path = None
        self.photo_label.configure(text="Photo: mula sa clipboard")
        self.set_status("Nailagay ang larawan mula sa clipboard.")
        self.render_poster()

    def _load_photo_path(self, path) -> None:
        try:
            from PIL import Image
            with Image.open(path) as opened:
                self.photo_image = opened.copy()
            self.photo_path = Path(path)
            self.photo_label.configure(text=f"Photo: {self.photo_path.name}")
            self.render_poster()
        except Exception as err:  # noqa: BLE001
            self.set_status(f"Hindi mabuksan ang larawan: {err}", warn=True)

    def remove_photo(self) -> None:
        self.photo_image = None
        self.photo_path = None
        self.photo_label.configure(text="Wala pang photo — opsyonal lang ito.")
        self.render_poster()

    # -------------------------------------------------------------- poster

    def _poster_text(self):
        from .poster import PosterText

        raw = self.output.get("1.0", "end-1c")
        parts = raw.split(DIVIDER)
        body = parts[0]
        footer = DIVIDER.join(parts[1:]) if len(parts) > 1 else ""

        def without_hashtags(block: str) -> str:
            kept = [line for line in block.split("\n") if not line.strip().startswith("#")]
            return "\n".join(kept).strip()

        body = without_hashtags(body)
        footer = without_hashtags(footer)

        mode = self.seg_poster.value
        if mode == "none":
            return PosterText(badge="", caption="", footer="")
        if mode == "headline":
            first = next((block.strip() for block in body.split("\n\n") if block.strip()), "")
            body = "\n".join(first.split("\n")[:2])

        return PosterText(
            badge=self.last_post.badge if self.last_post else "",
            caption=body,
            footer=footer,
        )

    def render_poster(self) -> None:
        text = self._poster_text()
        if not text.caption and not text.footer and self.photo_image is None:
            self.poster_label.configure(image="", text="Walang preview pa.")
            self._preview_ref = None
            return
        try:
            from PIL import ImageTk
            from .poster import render

            image = render(text, self.photo_image)
            preview = image.copy()
            preview.thumbnail((190, 190))
            self._preview_ref = ImageTk.PhotoImage(preview)
            self.poster_label.configure(image=self._preview_ref, text="")
        except Exception as err:  # noqa: BLE001
            self.poster_label.configure(image="", text=f"Hindi ma-render: {err}")
            self._preview_ref = None

    def save_poster(self) -> None:
        stamp = _dt.date.today().isoformat()
        path = filedialog.asksaveasfilename(
            title="I-save ang poster",
            defaultextension=".png",
            initialfile=f"genhup-{self.post_type}-{stamp}.png",
            filetypes=[("PNG na larawan", "*.png")],
        )
        if not path:
            return
        try:
            from .poster import render
            render(self._poster_text(), self.photo_image).save(path, "PNG")
            self.set_status(f"Na-save: {Path(path).name}")
        except Exception as err:  # noqa: BLE001
            messagebox.showerror("GenHup", f"Hindi ma-save ang poster:\n{err}")

    # ---------------------------------------------------------------- copy

    def copy_caption(self) -> None:
        text = self.output.get("1.0", "end-1c")
        if not text.strip():
            self.set_status("Wala pang caption — pindutin muna ang Generate.", warn=True)
            return
        self.clipboard_clear()
        self.clipboard_append(text)
        self.update()
        self.set_status("Nakopya na — pwede ka nang mag-paste.")


def _fail(message: str) -> int:
    """
    A packaged build has no console, so a startup problem has to be shown in a
    window — otherwise the app just seems to do nothing when double-clicked.
    """
    print(f"GenHup: {message}")
    try:
        root = tk.Tk()
        root.withdraw()
        messagebox.showerror("GenHup", message)
        root.destroy()
    except Exception:  # noqa: BLE001 - no display at all; the print will do
        pass
    return 1


def main() -> int:
    try:
        get_bank()
    except TemplateBankError as err:
        return _fail(str(err))

    try:
        import PIL  # noqa: F401
    except ImportError:
        return _fail(
            "Kailangan ng Pillow para sa photo at poster.\n\n"
            "pip install -r python/requirements.txt"
        )

    try:
        app = GenHupApp()
    except Exception as err:  # noqa: BLE001
        return _fail(f"Hindi mabuksan ang window:\n\n{err}")

    app.mainloop()
    return 0
