"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { X, Send, Heart } from "lucide-react";
import { supabase } from "../../lib/supabase";

export default function Guestbook({ wishId, birthdayName, onClose }) {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [authorName, setAuthorName] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    if (!wishId || wishId === "fallback") {
      setLoading(false);
      return;
    }
    supabase
      .from("guestbook")
      .select("*")
      .eq("wish_id", wishId)
      .order("created_at", { ascending: true })
      .then(({ data }) => {
        setEntries(data || []);
        setLoading(false);
      });
  }, [wishId]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!authorName.trim() || !message.trim()) return;
    setSending(true);

    try {
      if (wishId !== "fallback") {
        const { data } = await supabase
          .from("guestbook")
          .insert([{ wish_id: wishId, author_name: authorName.trim(), message: message.trim() }])
          .select()
          .single();
        if (data) setEntries((prev) => [...prev, data]);
      } else {
        // Local-only preview
        setEntries((prev) => [
          ...prev,
          { id: Date.now(), author_name: authorName.trim(), message: message.trim(), created_at: new Date().toISOString() },
        ]);
      }
      setSent(true);
      setAuthorName("");
      setMessage("");
      setTimeout(() => setSent(false), 3000);
    } finally {
      setSending(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        initial={{ y: 80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 80, opacity: 0 }}
        transition={{ type: "spring", bounce: 0.25 }}
        className="glass w-full max-w-md max-h-[85vh] flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-white/10">
          <div>
            <h2 className="text-xl font-display text-white">Birthday Guestbook 💌</h2>
            <p className="text-white/50 text-sm">Leave a message for {birthdayName}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-white/10 text-white/60 hover:text-white transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Entries */}
        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {loading ? (
            <p className="text-white/40 text-sm text-center py-8">Loading messages…</p>
          ) : entries.length === 0 ? (
            <div className="text-center py-10 space-y-2">
              <Heart className="mx-auto text-white/20" size={32} />
              <p className="text-white/40 text-sm">No messages yet — be the first! 🎉</p>
            </div>
          ) : (
            entries.map((entry) => (
              <div key={entry.id} className="bg-white/5 border border-white/10 rounded-xl p-4">
                <p className="text-white/90 font-semibold text-sm mb-1">{entry.author_name}</p>
                <p className="text-white/70 text-sm leading-relaxed">{entry.message}</p>
                <p className="text-white/30 text-xs mt-2">
                  {new Date(entry.created_at).toLocaleDateString("en-US", {
                    month: "short", day: "numeric",
                  })}
                </p>
              </div>
            ))
          )}
        </div>

        {/* Form */}
        <form onSubmit={handleSend} className="p-5 border-t border-white/10 space-y-3">
          {sent && (
            <p className="text-green-400 text-sm text-center font-medium">
              Message sent! 🎉
            </p>
          )}
          <input
            type="text"
            required
            className="input-field"
            placeholder="Your name"
            value={authorName}
            onChange={(e) => setAuthorName(e.target.value)}
          />
          <div className="flex gap-2">
            <textarea
              required
              className="input-field resize-none h-16 flex-1"
              placeholder="Happy birthday message…"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
            <button
              type="submit"
              disabled={sending}
              className="btn-primary px-4 self-stretch flex-shrink-0"
            >
              <Send size={16} />
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}
