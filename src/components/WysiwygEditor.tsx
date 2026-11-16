"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Quote,
  Link as LinkIcon,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Undo,
  Redo,
  Code,
  FileCode2,
  Eye,
  Minus,
  RemoveFormatting,
} from "lucide-react";
import { markdownToHtml } from "@/lib/markdown";

export { markdownToHtml };

interface WysiwygEditorProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  minHeight?: string;
}

export function WysiwygEditor({
  value,
  onChange,
  placeholder = "Tulis isi artikel lengkap di sini...",
  minHeight = "280px",
}: WysiwygEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<"visual" | "html">("visual");
  const [internalHtml, setInternalHtml] = useState("");
  const isUpdatingRef = useRef(false);

  // Initialize or update editor content from prop
  useEffect(() => {
    const formatted = markdownToHtml(value || "");
    setInternalHtml(formatted);
    if (editorRef.current && !isUpdatingRef.current) {
      if (editorRef.current.innerHTML !== formatted) {
        editorRef.current.innerHTML = formatted;
      }
    }
  }, [value]);

  const handleInput = useCallback(() => {
    if (!editorRef.current) return;
    isUpdatingRef.current = true;
    const html = editorRef.current.innerHTML;
    setInternalHtml(html);
    onChange(html);
    setTimeout(() => {
      isUpdatingRef.current = false;
    }, 50);
  }, [onChange]);

  const execCommand = useCallback(
    (command: string, val: string | undefined = undefined) => {
      if (typeof document === "undefined") return;
      if (editorRef.current) {
        editorRef.current.focus();
      }
      document.execCommand(command, false, val);
      handleInput();
    },
    [handleInput]
  );

  const handleFormatBlock = (tag: string) => {
    execCommand("formatBlock", tag);
  };

  const handleInsertLink = () => {
    const url = window.prompt("Masukkan tautan URL (contoh: https://google.com atau /menu):");
    if (url) {
      execCommand("createLink", url);
    }
  };

  // Word count & estimated reading time calculation
  const textContent = internalHtml.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  const wordCount = textContent ? textContent.split(" ").length : 0;
  const readingTime = Math.max(1, Math.ceil(wordCount / 200));

  return (
    <div className="border border-zinc-300 rounded-2xl overflow-hidden focus-within:border-mene-orange focus-within:ring-2 focus-within:ring-mene-orange/10 bg-white transition-all shadow-xs">
      {/* Editor Toolbar */}
      <div className="bg-zinc-50 border-b border-zinc-200/90 p-2 flex flex-wrap items-center justify-between gap-1 text-zinc-700 select-none">
        {/* Left Toolbar Controls */}
        <div className="flex flex-wrap items-center gap-0.5">
          {/* Headings */}
          <button
            type="button"
            title="Heading 2 (Sub-judul Besar)"
            onClick={() => handleFormatBlock("<h2>")}
            className="p-1.5 hover:bg-zinc-200/80 rounded-lg text-zinc-700 hover:text-zinc-900 transition-colors"
          >
            <Heading2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            title="Heading 3 (Sub-judul Sedang)"
            onClick={() => handleFormatBlock("<h3>")}
            className="p-1.5 hover:bg-zinc-200/80 rounded-lg text-zinc-700 hover:text-zinc-900 transition-colors"
          >
            <Heading3 className="w-4 h-4" />
          </button>

          <span className="w-px h-4 bg-zinc-300 mx-1" />

          {/* Inline Styles */}
          <button
            type="button"
            title="Tebal / Bold (Ctrl+B)"
            onClick={() => execCommand("bold")}
            className="p-1.5 hover:bg-zinc-200/80 rounded-lg text-zinc-700 hover:text-zinc-900 transition-colors"
          >
            <Bold className="w-4 h-4" />
          </button>
          <button
            type="button"
            title="Miring / Italic (Ctrl+I)"
            onClick={() => execCommand("italic")}
            className="p-1.5 hover:bg-zinc-200/80 rounded-lg text-zinc-700 hover:text-zinc-900 transition-colors"
          >
            <Italic className="w-4 h-4" />
          </button>
          <button
            type="button"
            title="Garis Bawah / Underline (Ctrl+U)"
            onClick={() => execCommand("underline")}
            className="p-1.5 hover:bg-zinc-200/80 rounded-lg text-zinc-700 hover:text-zinc-900 transition-colors"
          >
            <Underline className="w-4 h-4" />
          </button>
          <button
            type="button"
            title="Coret / Strikethrough"
            onClick={() => execCommand("strikeThrough")}
            className="p-1.5 hover:bg-zinc-200/80 rounded-lg text-zinc-700 hover:text-zinc-900 transition-colors"
          >
            <Strikethrough className="w-4 h-4" />
          </button>

          <span className="w-px h-4 bg-zinc-300 mx-1" />

          {/* Alignment */}
          <button
            type="button"
            title="Rata Kiri"
            onClick={() => execCommand("justifyLeft")}
            className="p-1.5 hover:bg-zinc-200/80 rounded-lg text-zinc-700 hover:text-zinc-900 transition-colors"
          >
            <AlignLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            title="Rata Tengah"
            onClick={() => execCommand("justifyCenter")}
            className="p-1.5 hover:bg-zinc-200/80 rounded-lg text-zinc-700 hover:text-zinc-900 transition-colors"
          >
            <AlignCenter className="w-4 h-4" />
          </button>
          <button
            type="button"
            title="Rata Kanan"
            onClick={() => execCommand("justifyRight")}
            className="p-1.5 hover:bg-zinc-200/80 rounded-lg text-zinc-700 hover:text-zinc-900 transition-colors"
          >
            <AlignRight className="w-4 h-4" />
          </button>

          <span className="w-px h-4 bg-zinc-300 mx-1" />

          {/* Lists & Blockquote */}
          <button
            type="button"
            title="Daftar Bullet List"
            onClick={() => execCommand("insertUnorderedList")}
            className="p-1.5 hover:bg-zinc-200/80 rounded-lg text-zinc-700 hover:text-zinc-900 transition-colors"
          >
            <List className="w-4 h-4" />
          </button>
          <button
            type="button"
            title="Daftar Angka / Numbered List"
            onClick={() => execCommand("insertOrderedList")}
            className="p-1.5 hover:bg-zinc-200/80 rounded-lg text-zinc-700 hover:text-zinc-900 transition-colors"
          >
            <ListOrdered className="w-4 h-4" />
          </button>
          <button
            type="button"
            title="Kutipan / Blockquote"
            onClick={() => handleFormatBlock("<blockquote>")}
            className="p-1.5 hover:bg-zinc-200/80 rounded-lg text-zinc-700 hover:text-zinc-900 transition-colors"
          >
            <Quote className="w-4 h-4" />
          </button>

          <span className="w-px h-4 bg-zinc-300 mx-1" />

          {/* Links & Divider */}
          <button
            type="button"
            title="Sisipkan Tautan Link"
            onClick={handleInsertLink}
            className="p-1.5 hover:bg-zinc-200/80 rounded-lg text-zinc-700 hover:text-zinc-900 transition-colors"
          >
            <LinkIcon className="w-4 h-4" />
          </button>
          <button
            type="button"
            title="Garis Pembatas Horizontal"
            onClick={() => execCommand("insertHorizontalRule")}
            className="p-1.5 hover:bg-zinc-200/80 rounded-lg text-zinc-700 hover:text-zinc-900 transition-colors"
          >
            <Minus className="w-4 h-4" />
          </button>
          <button
            type="button"
            title="Hapus Format / Clear Formatting"
            onClick={() => execCommand("removeFormat")}
            className="p-1.5 hover:bg-zinc-200/80 rounded-lg text-zinc-700 hover:text-zinc-900 transition-colors"
          >
            <RemoveFormatting className="w-4 h-4" />
          </button>

          <span className="w-px h-4 bg-zinc-300 mx-1" />

          {/* Undo / Redo */}
          <button
            type="button"
            title="Undo"
            onClick={() => execCommand("undo")}
            className="p-1.5 hover:bg-zinc-200/80 rounded-lg text-zinc-700 hover:text-zinc-900 transition-colors"
          >
            <Undo className="w-4 h-4" />
          </button>
          <button
            type="button"
            title="Redo"
            onClick={() => execCommand("redo")}
            className="p-1.5 hover:bg-zinc-200/80 rounded-lg text-zinc-700 hover:text-zinc-900 transition-colors"
          >
            <Redo className="w-4 h-4" />
          </button>
        </div>

        {/* Right: Visual vs HTML Switcher */}
        <div className="flex items-center gap-1 border-l border-zinc-200 pl-2">
          <button
            type="button"
            onClick={() => setMode("visual")}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors ${
              mode === "visual"
                ? "bg-white text-mene-orange shadow-xs font-bold"
                : "text-zinc-500 hover:text-zinc-800"
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Visual</span>
          </button>
          <button
            type="button"
            onClick={() => {
              if (editorRef.current && mode === "visual") {
                setInternalHtml(editorRef.current.innerHTML);
              }
              setMode("html");
            }}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors ${
              mode === "html"
                ? "bg-white text-mene-orange shadow-xs font-bold"
                : "text-zinc-500 hover:text-zinc-800"
            }`}
          >
            <FileCode2 className="w-3.5 h-3.5" />
            <span>HTML Source</span>
          </button>
        </div>
      </div>

      {/* Editor Content Area */}
      {mode === "visual" ? (
        <div
          ref={editorRef}
          contentEditable
          onInput={handleInput}
          onBlur={handleInput}
          style={{ minHeight }}
          className="p-4 sm:p-5 wysiwyg-content prose prose-zinc max-w-none text-zinc-800 text-sm leading-relaxed focus:outline-none
            prose-headings:font-display prose-headings:font-bold prose-headings:text-zinc-900
            prose-h2:text-xl prose-h2:mt-4 prose-h2:mb-2
            prose-h3:text-lg prose-h3:mt-3 prose-h3:mb-1.5
            prose-p:mb-3 prose-p:leading-relaxed
            prose-ul:list-disc prose-ul:pl-5 prose-ul:my-2
            prose-ol:list-decimal prose-ol:pl-5 prose-ol:my-2
            prose-blockquote:border-l-4 prose-blockquote:border-mene-orange prose-blockquote:bg-orange-50/50 prose-blockquote:py-1.5 prose-blockquote:px-3 prose-blockquote:rounded-r-xl prose-blockquote:italic
            prose-a:text-mene-orange prose-a:underline
            prose-hr:my-4 prose-hr:border-zinc-200"
          data-placeholder={placeholder}
        />
      ) : (
        <textarea
          value={internalHtml}
          onChange={(e) => {
            setInternalHtml(e.target.value);
            onChange(e.target.value);
          }}
          style={{ minHeight }}
          placeholder="<html>...</html>"
          className="w-full p-4 font-mono text-xs text-zinc-800 bg-zinc-900 text-zinc-100 focus:outline-none leading-relaxed"
        />
      )}

      {/* Footer Info Bar */}
      <div className="bg-zinc-50/90 border-t border-zinc-200 px-4 py-1.5 flex items-center justify-between text-[11px] text-zinc-400">
        <div className="flex items-center gap-3">
          <span>{wordCount} kata</span>
          <span>•</span>
          <span>~{readingTime} menit membaca</span>
        </div>
        <div>
          <span className="text-[10px] text-zinc-400">
            {mode === "visual" ? "Mode WYSIWYG Visual" : "Mode Kode HTML"}
          </span>
        </div>
      </div>
    </div>
  );
}
