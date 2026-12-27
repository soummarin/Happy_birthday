"use client";

import { useState } from "react";
import Link from "next/link";
import { Copy, Check, Upload, Sparkles, User, Cake, MessageSquare, Music, Palette } from "lucide-react";
import { v4 as uuidv4 } from "uuid";
import { supabase } from "../../lib/supabase";

const THEMES = [
  { id: "fun",          label: "🎉 Fun & Wild",      primary: "#f43f5e", secondary: "#a855f7", accent: "#fbbf24" },
  { id: "elegant",      label: "✨ Elegant",          primary: "#6366f1", secondary: "#8b5cf6", accent: "#c4b5fd" },
  { id: "cute",         label: "🌸 Cute & Sweet",     primary: "#ec4899", secondary: "#f472b6", accent: "#fbcfe8" },
  { id: "adventurous",  label: "🚀 Adventurous",      primary: "#f97316", secondary: "#eab308", accent: "#fde68a" },
];

const STEPS = ["info", "theme", "music", "done"];

export default function CreateWishPage() {
  const [step, setStep] = useState(0);
  const [formData, setFormData] = useState({
    creatorName: "",
    receiverName: "",
    age: 18,
    message: "",
    themeId: "fun",
    musicType: "preset",
    presetMusic: "happy_birthday_classic",
  });

  const [musicFile, setMusicFile] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGeneratingMessage, setIsGeneratingMessage] = useState(false);
  const [link, setLink] = useState("");
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState(null);

  const selectedTheme = THEMES.find((t) => t.id === formData.themeId) || THEMES[0];

  const handleGenerateMessage = async () => {
    setIsGeneratingMessage(true);
    try {
      const res = await fetch("/api/generate-message", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.receiverName || "friend",
          age: formData.age,
          theme: formData.themeId,
        }),
      });
      const data = await res.json();
      setFormData((prev) => ({ ...prev, message: data.message || prev.message }));
    } catch {
      /* silently keep existing message */
    } finally {
      setIsGeneratingMessage(false);
    }
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setError(null);
    try {
      let finalMusicUrl =
        formData.musicType === "preset" ? `/audio/${formData.presetMusic}.mp3` : null;

      // Handle music upload
      if (formData.musicType === "upload" && musicFile) {
        const fileExt = musicFile.name.split(".").pop();
        const fileName = `${uuidv4()}.${fileExt}`;
        const { error: uploadError } = await supabase.storage
          .from("blowwish")
          .upload(`music/${fileName}`, musicFile);

        if (uploadError) throw new Error("Music upload failed — check Supabase Storage.");

        const {
          data: { publicUrl },
        } = supabase.storage.from("blowwish").getPublicUrl(`music/${fileName}`);
        finalMusicUrl = publicUrl;
      }

      // Build theme JSON
      const theme = {
        preset: selectedTheme.id,
        primary: selectedTheme.primary,
        secondary: selectedTheme.secondary,
        accent: selectedTheme.accent,
      };

      const { data: wishData, error: dbError } = await supabase
        .from("wishes")
        .insert([
          {
            creator_name: formData.creatorName || "Anonymous",
            birthday_name: formData.receiverName,
            age: formData.age,
            ai_message: formData.message,
            music_url: finalMusicUrl,
            theme,
          },
        ])
        .select()
        .single();

      if (dbError) {
        const fallbackUrl = `${window.location.origin}/wish/fallback?name=${encodeURIComponent(
          formData.receiverName
        )}&age=${formData.age}&msg=${encodeURIComponent(formData.message)}`;
        setLink(fallbackUrl);
      } else {
        setLink(`${window.location.origin}/wish/${wishData.id}`);
      }
      setStep(3);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  /* ─── Step 0: Basic Info ─── */
  const renderInfoStep = () => (
    <div className="space-y-5">
      <div>
        <label className="block text-white/80 font-semibold mb-2 flex items-center gap-2">
          <User size={16} /> Your Name (optional)
        </label>
        <input
          type="text"
          className="input-field"
          placeholder="e.g. Alex"
          value={formData.creatorName}
          onChange={(e) => setFormData({ ...formData, creatorName: e.target.value })}
        />
      </div>

      <div>
        <label className="block text-white/80 font-semibold mb-2 flex items-center gap-2">
          <Cake size={16} /> Birthday Person's Name <span className="text-rose-400">*</span>
        </label>
        <input
          type="text"
          required
          className="input-field"
          placeholder="e.g. Sarah"
          value={formData.receiverName}
          onChange={(e) => setFormData({ ...formData, receiverName: e.target.value })}
        />
      </div>

      <div>
        <label className="block text-white/80 font-semibold mb-2">
          Number of Candles (Age)
        </label>
        <div className="flex items-center gap-4">
          <input
            type="range"
            min="1"
            max="100"
            value={formData.age}
            onChange={(e) => setFormData({ ...formData, age: Number(e.target.value) })}
            className="flex-1"
          />
          <span className="w-10 text-center text-white font-bold text-xl">{formData.age}</span>
        </div>
      </div>

      <div>
        <label className="block text-white/80 font-semibold mb-2 flex items-center gap-2">
          <MessageSquare size={16} /> Personal Message
        </label>
        <textarea
          className="input-field resize-none h-24"
          placeholder="Type a nice message or generate one with AI…"
          value={formData.message}
          onChange={(e) => setFormData({ ...formData, message: e.target.value })}
        />
        <button
          type="button"
          onClick={handleGenerateMessage}
          disabled={isGeneratingMessage}
          className="mt-2 flex items-center gap-2 text-sm text-purple-300 hover:text-purple-200 transition-colors disabled:opacity-50"
        >
          <Sparkles size={14} className={isGeneratingMessage ? "animate-spin" : ""} />
          {isGeneratingMessage ? "Generating…" : "✨ Generate with AI"}
        </button>
      </div>

      <button
        onClick={() => {
          if (!formData.receiverName.trim()) {
            setError("Please enter the birthday person's name.");
            return;
          }
          setError(null);
          setStep(1);
        }}
        className="btn-primary w-full mt-2"
      >
        Next: Pick a Theme →
      </button>
    </div>
  );

  /* ─── Step 1: Theme ─── */
  const renderThemeStep = () => (
    <div className="space-y-5">
      <p className="text-white/60 text-sm">Choose the vibe for {formData.receiverName}'s page:</p>
      <div className="grid grid-cols-2 gap-3">
        {THEMES.map((t) => (
          <button
            key={t.id}
            onClick={() => setFormData({ ...formData, themeId: t.id })}
            className={`p-4 rounded-xl border text-left transition-all ${
              formData.themeId === t.id
                ? "border-white/60 bg-white/15 shadow-lg"
                : "border-white/10 bg-white/5 hover:bg-white/10"
            }`}
          >
            <span className="text-white font-semibold text-sm">{t.label}</span>
            <div className="flex gap-1 mt-2">
              {[t.primary, t.secondary, t.accent].map((c) => (
                <span
                  key={c}
                  className="w-4 h-4 rounded-full border border-white/20"
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </button>
        ))}
      </div>
      <div className="flex gap-3 pt-2">
        <button onClick={() => setStep(0)} className="btn-secondary flex-1">← Back</button>
        <button onClick={() => setStep(2)} className="btn-primary flex-1">Next: Music →</button>
      </div>
    </div>
  );

  /* ─── Step 2: Music ─── */
  const renderMusicStep = () => (
    <div className="space-y-5">
      <div className="space-y-3 bg-white/5 p-4 rounded-xl border border-white/10">
        <label className="block text-white/80 font-semibold flex items-center gap-2">
          <Music size={16} /> Background Music
        </label>
        <div className="flex gap-4">
          {["preset", "upload"].map((type) => (
            <label key={type} className="flex items-center gap-2 cursor-pointer text-white/90">
              <input
                type="radio"
                name="musicType"
                checked={formData.musicType === type}
                onChange={() => setFormData({ ...formData, musicType: type })}
              />
              {type === "preset" ? "Preset Track" : "Upload File"}
            </label>
          ))}
        </div>

        {formData.musicType === "preset" ? (
          <select
            className="input-field bg-[#2a2045]"
            value={formData.presetMusic}
            onChange={(e) => setFormData({ ...formData, presetMusic: e.target.value })}
          >
            <option value="happy_birthday_classic">🎹 Classic Happy Birthday</option>
            <option value="lofi_chill">🎧 Lo-Fi Chill Vibes</option>
            <option value="party_up">🎉 Party Up!</option>
          </select>
        ) : (
          <div className="relative">
            <input
              type="file"
              accept="audio/*"
              onChange={(e) => setMusicFile(e.target.files[0])}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
            <div className="flex items-center gap-3 input-field border-dashed border-white/30 text-white/60">
              <Upload size={20} />
              <span className="truncate">
                {musicFile ? musicFile.name : "Choose an audio file (MP3, WAV)…"}
              </span>
            </div>
          </div>
        )}
      </div>

      <div className="flex gap-3 pt-2">
        <button onClick={() => setStep(1)} className="btn-secondary flex-1">← Back</button>
        <button onClick={handleSubmit} disabled={isSubmitting} className="btn-primary flex-1">
          {isSubmitting ? "✨ Creating…" : "🎁 Generate Link"}
        </button>
      </div>
    </div>
  );

  /* ─── Step 3: Done ─── */
  const renderDoneStep = () => (
    <div className="text-center space-y-6 animate-fade-in">
      <div className="w-20 h-20 bg-green-500/20 text-green-400 rounded-full flex items-center justify-center mx-auto">
        <Check size={40} />
      </div>
      <div>
        <h2 className="text-2xl text-white font-bold">Link Ready! 🎉</h2>
        <p className="text-white/60 mt-1">
          Send this magic link to{" "}
          <span className="text-white font-semibold">{formData.receiverName}</span>:
        </p>
      </div>

      <div className="flex items-center gap-2 bg-black/40 p-3 rounded-lg border border-white/10">
        <input
          type="text"
          readOnly
          value={link}
          className="bg-transparent text-white/80 w-full outline-none text-sm"
        />
        <button
          onClick={copyToClipboard}
          className="p-2 hover:bg-white/10 rounded-md transition-colors flex-shrink-0"
          title="Copy link"
        >
          {copied ? <Check size={18} className="text-green-400" /> : <Copy size={18} className="text-white/80" />}
        </button>
      </div>

      <div className="pt-2 flex gap-4">
        <button
          onClick={() => { setLink(""); setMusicFile(null); setStep(0); setFormData({ creatorName: "", receiverName: "", age: 18, message: "", themeId: "fun", musicType: "preset", presetMusic: "happy_birthday_classic" }); }}
          className="btn-secondary flex-1"
        >
          Create Another
        </button>
        <Link
          href={link.replace(typeof window !== "undefined" ? window.location.origin : "", "")}
          className="btn-primary flex-1"
        >
          Preview It! 👀
        </Link>
      </div>
    </div>
  );

  // Called as functions, not rendered as components: a component defined here would
  // remount on every keystroke and the field would lose focus.
  const renderStep = [renderInfoStep, renderThemeStep, renderMusicStep, renderDoneStep][step];
  const stepLabels = ["Info", "Theme", "Music", "Done"];

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="orb orb-purple w-[60vh] h-[60vh] top-[-10%] left-[-10%]" />
      <div className="noise" />

      <main className="z-10 w-full max-w-lg glass p-8">
        <h1 className="text-3xl font-display text-white mb-2 text-center">
          Create a Magic Wish ✨
        </h1>

        {/* Step dots */}
        <div className="flex justify-center gap-2 mb-8">
          {stepLabels.map((label, i) => (
            <div key={i} className="flex flex-col items-center gap-1">
              <div className={`step-dot ${i === step ? "active" : i < step ? "done" : ""}`} />
              <span className="text-xs text-white/40">{label}</span>
            </div>
          ))}
        </div>

        {error && (
          <div className="bg-red-500/20 border border-red-500/50 text-red-200 p-3 rounded-lg text-sm mb-5">
            {error}
          </div>
        )}

        <div key={step}>{renderStep()}</div>
      </main>
    </div>
  );
}
