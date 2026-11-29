"use client";

import { useRef, useState } from "react";
import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import Placeholder from "@tiptap/extension-placeholder";
import {
  Bold, Code, Code2, Heading2, Heading3, ImagePlus, Italic, Link2, List,
  ListOrdered, Quote, Redo2, Undo2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { uploadFile } from "./file-upload";

/**
 * Rich-text editor (Tiptap, built on ProseMirror).
 * The HTML lives in a hidden input so it is submitted with the form.
 * The server sanitizes it again before saving: never trust the client.
 */
export function RichEditor({
  name,
  defaultValue = "",
  placeholder = "Start writing…",
}: {
  name: string;
  defaultValue?: string;
  placeholder?: string;
}) {
  const [html, setHtml] = useState(defaultValue);
  const [error, setError] = useState("");
  const fileInput = useRef<HTMLInputElement>(null);

  const editor = useEditor({
    extensions: [
      // StarterKit v3 already bundles headings, lists, code blocks, link, etc.
      StarterKit.configure({ heading: { levels: [2, 3, 4] }, link: { openOnClick: false } }),
      Image,
      Placeholder.configure({ placeholder }),
    ],
    content: defaultValue,
    // Required with SSR frameworks: render only in the browser to avoid hydration mismatch.
    immediatelyRender: false,
    onUpdate: ({ editor }) => setHtml(editor.isEmpty ? "" : editor.getHTML()),
    editorProps: {
      attributes: {
        class: "rich min-h-64 rounded-b-md border border-t-0 border-border bg-background p-4 focus:outline-none",
        "aria-label": "Content editor",
      },
    },
  });

  // Re-render the toolbar only when these booleans change.
  const active = useEditorState({
    editor,
    selector: ({ editor }) => ({
      bold: editor?.isActive("bold") ?? false,
      italic: editor?.isActive("italic") ?? false,
      code: editor?.isActive("code") ?? false,
      h2: editor?.isActive("heading", { level: 2 }) ?? false,
      h3: editor?.isActive("heading", { level: 3 }) ?? false,
      bullet: editor?.isActive("bulletList") ?? false,
      ordered: editor?.isActive("orderedList") ?? false,
      quote: editor?.isActive("blockquote") ?? false,
      codeBlock: editor?.isActive("codeBlock") ?? false,
      link: editor?.isActive("link") ?? false,
    }),
  });

  if (!editor || !active) return <div className="h-64 rounded-md border border-border bg-background" aria-busy />;

  function setLink() {
    if (!editor) return;
    const previous = editor.getAttributes("link").href as string | undefined;
    const url = window.prompt("Link URL (leave empty to remove)", previous ?? "https://");
    if (url === null) return;
    if (url === "") editor.chain().focus().extendMarkRange("link").unsetLink().run();
    else editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
  }

  function openImagePicker() {
    fileInput.current?.click();
  }

  async function onImage(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !editor) return;
    setError("");
    try {
      const src = await uploadFile(file, "content");
      editor.chain().focus().setImage({ src, alt: "" }).run();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      if (fileInput.current) fileInput.current.value = "";
    }
  }

  const tools: { label: string; icon: React.ReactNode; on: boolean; run: () => void }[] = [
    { label: "Bold", icon: <Bold size={15} />, on: active.bold, run: () => editor.chain().focus().toggleBold().run() },
    { label: "Italic", icon: <Italic size={15} />, on: active.italic, run: () => editor.chain().focus().toggleItalic().run() },
    { label: "Inline code", icon: <Code size={15} />, on: active.code, run: () => editor.chain().focus().toggleCode().run() },
    { label: "Heading 2", icon: <Heading2 size={15} />, on: active.h2, run: () => editor.chain().focus().toggleHeading({ level: 2 }).run() },
    { label: "Heading 3", icon: <Heading3 size={15} />, on: active.h3, run: () => editor.chain().focus().toggleHeading({ level: 3 }).run() },
    { label: "Bullet list", icon: <List size={15} />, on: active.bullet, run: () => editor.chain().focus().toggleBulletList().run() },
    { label: "Numbered list", icon: <ListOrdered size={15} />, on: active.ordered, run: () => editor.chain().focus().toggleOrderedList().run() },
    { label: "Quote", icon: <Quote size={15} />, on: active.quote, run: () => editor.chain().focus().toggleBlockquote().run() },
    { label: "Code block", icon: <Code2 size={15} />, on: active.codeBlock, run: () => editor.chain().focus().toggleCodeBlock().run() },
    { label: "Link", icon: <Link2 size={15} />, on: active.link, run: setLink },
    { label: "Undo", icon: <Undo2 size={15} />, on: false, run: () => editor.chain().focus().undo().run() },
    { label: "Redo", icon: <Redo2 size={15} />, on: false, run: () => editor.chain().focus().redo().run() },
  ];

  return (
    <div>
      <input type="hidden" name={name} value={html} />
      <div role="toolbar" aria-label="Formatting" className="flex flex-wrap gap-1 rounded-t-md border border-border bg-surface p-1.5">
        {tools.map((t) => (
          <button
            key={t.label}
            type="button"
            title={t.label}
            aria-label={t.label}
            aria-pressed={t.on}
            onClick={t.run}
            className={cn("rounded p-1.5 text-muted hover:bg-background hover:text-foreground", t.on && "bg-background text-accent-glow")}
          >
            {t.icon}
          </button>
        ))}
        <button
          type="button"
          title="Insert image"
          aria-label="Insert image"
          onClick={openImagePicker}
          className="rounded p-1.5 text-muted hover:bg-background hover:text-foreground"
        >
          <ImagePlus size={15} />
        </button>
      </div>
      <input ref={fileInput} type="file" accept="image/png,image/jpeg,image/gif,image/webp" className="sr-only" onChange={onImage} />
      <EditorContent editor={editor} />
      {error ? <p role="alert" className="mt-1 text-xs text-red-300">{error}</p> : null}
    </div>
  );
}
