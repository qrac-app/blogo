"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";

import { createFileRoute, redirect } from "@tanstack/react-router";
import { api } from "convex/_generated/api";
import { useMutation, useQuery } from "convex/react";
import { Image as ImageIcon, Loader2, Sparkles } from "lucide-react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import Link from "@tiptap/extension-link";
import { createServerFn } from "@tanstack/react-start";
import { marked } from "marked";
import TurndownService from "turndown";
import DOMPurify from "dompurify";

import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "~/components/ui/card";
import { Input } from "~/components/ui/input";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "~/components/ui/dialog";

const apiAny = api as any;

type ViewMode = "edit" | "preview" | "split";

const writeContentFile = createServerFn({ method: "POST" }).handler(
  (async (...args: any[]) => {
    const payload = args[1] as {
      slug: string;
      content: string;
      frontmatter: {
        title: string;
        description: string;
        date: string;
        tags: string[];
        image: string;
        seoScore: number;
      };
    };
    const path = await import("node:path");
    const fs = await import("node:fs/promises");
    const dir = path.join(process.cwd(), "content", "posts");
    await fs.mkdir(dir, { recursive: true });
    const fmLines = [
      "---",
      `title: "${payload.frontmatter.title}"`,
      `description: "${payload.frontmatter.description}"`,
      `date: "${payload.frontmatter.date}"`,
      `image: "${payload.frontmatter.image}"`,
      `seoScore: ${payload.frontmatter.seoScore}`,
      `tags:${payload.frontmatter.tags.map((t) => `\n  - "${t}"`).join("") || ""}`,
      "---",
      "",
    ].join("\n");
    const fileContent = `${fmLines}${payload.content}`;
    const filePath = path.join(dir, `${payload.slug || "blog"}.mdx`);
    await fs.writeFile(filePath, fileContent, "utf-8");
    return { filePath };
  }) as any,
);

function convertMdxToHtml(mdx: string): string {
  if (!mdx) return "";
  const html = marked.parse(mdx);
  const safeHtml = typeof html === "string" ? html : "";
  return DOMPurify.sanitize(safeHtml);
}

const seoBadgeTone = (seoScore?: number) => {
  if (seoScore === undefined || seoScore === null) return "secondary" as const;
  if (seoScore >= 90) return "success" as const;
  if (seoScore >= 80) return "warning" as const;
  return "destructive" as const;
};

export const Route = createFileRoute("/dashboard/blogs_/$blogId")({
  beforeLoad: ({ context }) => {
    if (!context.userId) {
      throw redirect({ to: "/login" });
    }
  },
  component: BlogEditorPage,
});

function BlogEditorPage() {
  const { blogId } = Route.useParams();
  const blog = useQuery(apiAny.queries.blogs.getBlog, { blogId });
  const saveContent = useMutation(apiAny.mutations.blogs.updateContent);
  const setHeroImageUrl = useMutation(apiAny.mutations.blogs.setHeroImageUrl);
  const uploadImageAction = useMutation(apiAny.actions.uploads.uploadImageAction);
  const regenerateHero = useMutation(apiAny.actions.ai.generateHeroImageAi.generateHeroImageAi);
  const recordHero = useMutation(apiAny.mutations.blogs.recordHeroRegeneration);
  const [viewMode, setViewMode] = useState<ViewMode>("edit");
  const [htmlPreview, setHtmlPreview] = useState<string>("");
  const [titleDraft, setTitleDraft] = useState<string>("");
  const autoSaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const saving = useRef(false);
  const turndown = useMemo(
    () => new TurndownService({ headingStyle: "atx", codeBlockStyle: "fenced" }),
    [],
  );
  const [uploadingInline, setUploadingInline] = useState(false);
  const [uploadingHero, setUploadingHero] = useState(false);
  const [regeneratingHero, setRegeneratingHero] = useState(false);
  const [inlineProgress, setInlineProgress] = useState(0);
  const [heroProgress, setHeroProgress] = useState(0);
  const fileInputInline = useRef<HTMLInputElement | null>(null);
  const fileInputHero = useRef<HTMLInputElement | null>(null);
  const [saveState, setSaveState] = useState<{
    status: "idle" | "saving" | "saved" | "error";
    message?: string;
    lastSaved?: number;
  }>({ status: "idle" });
  const [seoScoreState, setSeoScoreState] = useState<number | null>(null);
  const [prevSeoScore, setPrevSeoScore] = useState<number | null>(null);
  const [seoStatus, setSeoStatus] = useState<"idle" | "calculating" | "error">("idle");
  const calculateSeo = useMutation(apiAny.actions.ai.calculateSeoScore.calculateSeoScore);
  const [heroPromptOpen, setHeroPromptOpen] = useState(false);
  const [heroPrompt, setHeroPrompt] = useState<string>("");
  const [inlineError, setInlineError] = useState<string | null>(null);
  const [heroError, setHeroError] = useState<string | null>(null);

  async function handleSave(_reason: "manual" | "auto") {
    if (!editor || !blog || saving.current) return;
    saving.current = true;
    try {
      const markdown = turndown.turndown(editor.getHTML());
      const frontmatter = {
        title: titleDraft || blog.title || "Untitled",
        description: blog.frontmatter?.description ?? "",
        date: blog.frontmatter?.date ?? new Date().toISOString(),
        tags: blog.frontmatter?.tags ?? [],
        image: blog.frontmatter?.image ?? "",
        seoScore: seoScoreState ?? blog.frontmatter?.seoScore ?? blog.seoScore ?? 0,
      };
      const slug = (blog.slug || "").trim() || blog._id;
      setSaveState({ status: "saving" });
      let attempt = 0;
      let lastError: any = null;
      while (attempt < 3) {
        try {
          await saveContent({
            blogId,
            title: frontmatter.title,
            content: markdown,
            frontmatter,
            seoScore: frontmatter.seoScore,
          });
          await writeContentFile({
            slug,
            content: markdown,
            frontmatter,
          } as any);
          setSaveState({ status: "saved", lastSaved: Date.now() });
          localStorage.removeItem(`blog-draft-${blogId}`);

          // Calculate SEO after successful save
          if (_reason === "manual") {
            await calculateSeoScore();
          }
          break;
        } catch (err) {
          lastError = err;
          attempt += 1;
          await new Promise((r) => setTimeout(r, attempt * 300));
        }
      }
      if (attempt >= 3 && lastError) {
        setSaveState({ status: "error", message: "Save failed" });
        localStorage.setItem(
          `blog-draft-${blogId}`,
          JSON.stringify({ content: markdown, title: frontmatter.title, ts: Date.now() }),
        );
      }
    } finally {
      saving.current = false;
    }
  }

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        codeBlock: {
          HTMLAttributes: { class: "tiptap-code" },
        },
      }),
      Underline.extend({
        addKeyboardShortcuts() {
          return {
            "Mod-u": () => this.editor.commands.toggleUnderline(),
          };
        },
      }),
      Link.configure({
        openOnClick: false,
        autolink: true,
        linkOnPaste: true,
      }).extend({
        addKeyboardShortcuts() {
          return {
            "Mod-k": () => this.editor.commands.toggleLink({ href: "#" }),
          };
        },
      }),
    ],
    content: "",
    editorProps: {
      attributes: {
        class:
          "min-h-[300px] rounded-md border border-slate-200 bg-white p-4 prose max-w-none focus:outline-none",
      },
      handleDOMEvents: {
        blur: () => {
          void handleSave("auto");
          return false;
        },
      },
    },
    onUpdate({ editor }) {
      const html = editor.getHTML();
      setHtmlPreview(html);
      if (autoSaveTimer.current) {
        clearTimeout(autoSaveTimer.current);
      }
      autoSaveTimer.current = setTimeout(() => {
        void handleSave("auto");
      }, 10000);
    },
    onCreate({ editor }) {
      setHtmlPreview(editor.getHTML());
    },
  });

  useEffect(() => {
    if (blog && editor) {
      setTitleDraft(blog.title ?? "");
      const html = convertMdxToHtml(blog.content || "");
      editor.commands.setContent(html);
      setHtmlPreview(html);
      const cached = localStorage.getItem(`blog-draft-${blogId}`);
      if (cached) {
        try {
          const parsed = JSON.parse(cached);
          if (parsed?.content) {
            editor.commands.setContent(convertMdxToHtml(parsed.content));
            setHtmlPreview(convertMdxToHtml(parsed.content));
          }
        } catch {}
      }
    }
  }, [blog, editor]);

  // Only calculate SEO when user manually saves, not on every keystroke
  const calculateSeoScore = async () => {
    if (!editor || !blog) return;
    setSeoStatus("calculating");
    try {
      const markdown = turndown.turndown(editor.getHTML());
      const score = await calculateSeo({
        content: markdown,
        title: titleDraft || blog.title || "",
        description: blog.frontmatter?.description ?? "",
        tags: blog.frontmatter?.tags ?? [],
      });
      setPrevSeoScore(seoScoreState ?? blog.seoScore ?? null);
      setSeoScoreState(score);
      setSeoStatus("idle");
    } catch (err) {
      console.error(err);
      setSeoStatus("error");
    }
  };

  useEffect(() => {
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (saveState.status === "saving") {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [saveState.status]);

  const statusBadge = useMemo(() => {
    if (!blog) return null;
    const status = blog.status || "draft";
    const tone =
      status === "published"
        ? "text-green-700 bg-green-50"
        : status === "scheduled"
          ? "text-blue-700 bg-blue-50"
          : status === "failed"
            ? "text-red-700 bg-red-50"
            : "text-slate-700 bg-slate-100";
    return <span className={`rounded-full px-3 py-1 text-xs font-medium ${tone}`}>{status}</span>;
  }, [blog]);

  if (blog === undefined) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12">
        <p className="text-sm text-muted-foreground">Loading editor…</p>
      </div>
    );
  }

  if (!blog) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12">
        <p className="text-sm text-red-600">Blog not found.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-3xl font-bold text-gray-900">Edit Blog</h1>
            {statusBadge}
          </div>
          <p className="text-sm text-gray-600">
            TipTap editor with MDX-friendly formatting, split preview, and keyboard shortcuts.
          </p>
        </div>

        <Dialog open={heroPromptOpen} onOpenChange={setHeroPromptOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Regenerate Hero Image</DialogTitle>
            </DialogHeader>
            <div className="space-y-2">
              <label className="text-sm text-gray-700">Prompt (optional)</label>
              <Input
                value={heroPrompt}
                onChange={(e) => setHeroPrompt(e.target.value)}
                placeholder={titleDraft || blog.title || "Describe your hero image"}
              />
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setHeroPromptOpen(false)}>
                Cancel
              </Button>
              {inlineError && <p className="text-xs text-red-600">{inlineError}</p>}
              <Button
                disabled={regeneratingHero}
                onClick={async () => {
                  setRegeneratingHero(true);
                  try {
                    const result = await regenerateHero({
                      blogId,
                      topic: blog.title,
                      title: blog.title,
                      userId: blog.userId,
                      customPrompt: heroPrompt || undefined,
                    });
                    if (result?.imageUrl) {
                      await setHeroImageUrl({ blogId, heroImageUrl: result.imageUrl });
                      await recordHero({ blogId, type: "ai", imageUrl: result.imageUrl });
                    }
                    setHeroPromptOpen(false);
                  } finally {
                    setRegeneratingHero(false);
                  }
                }}
              >
                {regeneratingHero ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Regenerating...
                  </>
                ) : (
                  "Regenerate"
                )}
              </Button>
              {heroError && <p className="text-xs text-red-600">{heroError}</p>}
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Card className={saveState.status === "error" ? "border-red-300 bg-red-50" : saveState.status === "saved" ? "border-green-300 bg-green-50" : ""}>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-lg">Metadata & Save</CardTitle>
                <CardDescription>Title is editable; save to calculate SEO score.</CardDescription>
              </div>
              {saveState.lastSaved && (
                <div className="text-right">
                  <p className="text-xs font-medium text-green-700">
                    ✓ Saved
                  </p>
                  <p className="text-xs text-green-600">
                    {new Date(saveState.lastSaved).toLocaleTimeString()}
                  </p>
                </div>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <label className="text-sm font-medium text-gray-700">Title</label>
              <Input
                value={titleDraft}
                onChange={(e) => setTitleDraft(e.target.value)}
                placeholder="Blog title"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Current SEO Score</label>
              <Input value={blog.seoScore ?? "—"} readOnly className="bg-slate-100" />
            </div>
            <Button
              size="lg"
              onClick={() => void handleSave("manual")}
              disabled={saveState.status === "saving"}
              className={saveState.status === "error" ? "bg-red-600 hover:bg-red-700" : ""}
            >
              {saveState.status === "saving" ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : saveState.status === "error" ? (
                "Retry Save"
              ) : saveState.status === "saved" ? (
                "Save & Recalculate SEO"
              ) : (
                "Save & Calculate SEO"
              )}
            </Button>
            {saveState.status === "error" && (
              <p className="text-sm text-red-700 font-medium">
                ⚠ Save failed. Please try again.
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">SEO Score</CardTitle>
            <CardDescription>Calculated when you save your changes</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="flex items-center gap-3">
              <Badge variant={seoBadgeTone(seoScoreState ?? blog.seoScore)}>
                SEO {seoScoreState ?? blog.seoScore ?? "—"}
              </Badge>
              {seoStatus === "calculating" && (
                <span className="text-xs text-slate-500">Calculating...</span>
              )}
              {prevSeoScore !== null && seoScoreState !== null && (
                <span
                  className={`text-xs ${
                    seoScoreState > prevSeoScore
                      ? "text-green-600"
                      : seoScoreState < prevSeoScore
                        ? "text-red-600"
                        : "text-slate-500"
                  }`}
                >
                  Δ {seoScoreState - prevSeoScore}
                </span>
              )}
            </div>
            {seoScoreState !== null && seoScoreState < 80 && (
              <ul className="list-disc pl-4 text-xs text-slate-600">
                <li>Add more headings or subheadings.</li>
                <li>Increase keyword usage naturally.</li>
                <li>Check readability; shorten long sentences.</li>
              </ul>
            )}
            {seoStatus === "error" && (
              <p className="text-xs text-red-600">SEO scoring failed. Try saving again.</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
              <CardTitle className="text-lg">Images</CardTitle>
              <CardDescription>Upload inline images or replace/regenerate hero</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap gap-3">
              <input
                type="file"
                accept=".jpg,.jpeg,.png,.webp,.gif"
                className="hidden"
                ref={fileInputInline}
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  if (file.size > 5 * 1024 * 1024) {
                    setInlineError("File too large (max 5MB)");
                    return;
                  }
                  setInlineError(null);
                  setUploadingInline(true);
                  setInlineProgress(5);
                  const timer = setInterval(() => {
                    setInlineProgress((p) => Math.min(95, p + 10));
                  }, 200);
                  try {
                    const base64 = await fileToDataUrl(file);
                    const { url } = await uploadImageAction({
                      file: base64,
                      fileName: file.name,
                      contentType: file.type || "image/png",
                    });
                    setInlineProgress(100);
                    const alt = window.prompt("Alt text for image", "");
                    editor
                      ?.chain()
                      .focus()
                      .insertContent(`<img src="${url}" alt="${alt ?? ""}" loading="lazy" />`)
                      .run();
                  } finally {
                    setUploadingInline(false);
                    clearInterval(timer);
                    if (fileInputInline.current) fileInputInline.current.value = "";
                  }
                }}
              />
              <Button
                variant="outline"
                size="sm"
                onClick={() => fileInputInline.current?.click()}
                disabled={uploadingInline}
              >
                {uploadingInline ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Uploading... {inlineProgress}%
                  </>
                ) : (
                  <>
                    <ImageIcon className="mr-2 h-4 w-4" />
                    Upload Inline Image
                  </>
                )}
              </Button>

              <input
                type="file"
                accept=".jpg,.jpeg,.png,.webp,.gif"
                className="hidden"
                ref={fileInputHero}
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  if (file.size > 5 * 1024 * 1024) {
                    alert("File too large (max 5MB)");
                    return;
                  }
                  setUploadingHero(true);
                  setHeroProgress(5);
                  const timer = setInterval(() => {
                    setHeroProgress((p) => Math.min(95, p + 10));
                  }, 200);
                  try {
                    const base64 = await fileToDataUrl(file);
                    const { url } = await uploadImageAction({
                      file: base64,
                      fileName: file.name,
                      contentType: file.type || "image/png",
                    });
                    setHeroProgress(100);
                    await setHeroImageUrl({ blogId, heroImageUrl: url });
                  } catch (err) {
                    setHeroError("Upload failed, please try again.");
                  } finally {
                    setUploadingHero(false);
                    clearInterval(timer);
                    if (fileInputHero.current) fileInputHero.current.value = "";
                  }
                }}
              />
              <Button
                variant="outline"
                size="sm"
                onClick={() => fileInputHero.current?.click()}
                disabled={uploadingHero}
              >
                {uploadingHero ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Uploading hero... {heroProgress}%
                  </>
                ) : (
                  <>
                    <ImageIcon className="mr-2 h-4 w-4" />
                    Replace Hero
                  </>
                )}
              </Button>

              <Button
                variant="secondary"
                size="sm"
                disabled={regeneratingHero}
                onClick={() => setHeroPromptOpen(true)}
              >
                {regeneratingHero ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Regenerating...
                  </>
                ) : (
                  <>
                    <Sparkles className="mr-2 h-4 w-4" />
                    Regenerate Hero
                  </>
                )}
              </Button>
            </div>
            {blog.heroImageUrl && (
              <div className="rounded border border-slate-200 bg-white p-2">
                <p className="text-xs text-slate-600 mb-2">Current hero</p>
                <img
                  src={blog.heroImageUrl}
                  alt={blog.title}
                  className="w-full max-h-48 object-cover rounded"
                />
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="text-lg">Editor</CardTitle>
              <CardDescription>Use toolbar buttons or keyboard shortcuts (Cmd/Ctrl + B/I/U/K).</CardDescription>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                variant={viewMode === "edit" ? "default" : "outline"}
                onClick={() => setViewMode("edit")}
              >
                Edit
              </Button>
              <Button
                size="sm"
                variant={viewMode === "preview" ? "default" : "outline"}
                onClick={() => setViewMode("preview")}
              >
                Preview
              </Button>
              <Button
                size="sm"
                variant={viewMode === "split" ? "default" : "outline"}
                onClick={() => setViewMode("split")}
              >
                Split
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setViewMode("preview")}
              >
                Full Preview
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <EditorToolbar editor={editor} />

            {viewMode === "edit" && <EditorContent editor={editor} />}

            {viewMode === "preview" && (
              <PreviewPane html={htmlPreview} raw={editor?.getText() ?? ""} />
            )}

            {viewMode === "split" && (
              <div className="grid gap-4 lg:grid-cols-2">
                <div className="rounded-md border border-slate-200 bg-white p-2">
                  <EditorContent editor={editor} />
                </div>
                <PreviewPane html={htmlPreview} raw={editor?.getText() ?? ""} />
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

type ToolbarProps = {
  editor: ReturnType<typeof useEditor> | null;
};

function EditorToolbar({ editor }: ToolbarProps) {
  if (!editor) return null;

  const actionButton = (
    label: string,
    onClick: () => void,
    active = false,
    icon?: React.ReactNode,
  ) => (
    <Button
      type="button"
      size="sm"
      variant={active ? "secondary" : "outline"}
      onClick={onClick}
      className="gap-1"
    >
      {icon}
      {label}
    </Button>
  );

  return (
    <div className="flex flex-wrap gap-2 bg-slate-50 p-3 rounded-md border border-slate-200">
      <div className="flex flex-wrap gap-1">
        {actionButton("B", () => editor.chain().focus().toggleBold().run(), editor.isActive("bold"))}
        {actionButton("I", () => editor.chain().focus().toggleItalic().run(), editor.isActive("italic"))}
        {actionButton("U", () => editor.chain().focus().toggleUnderline().run(), editor.isActive("underline"))}
        {actionButton("S", () => editor.chain().focus().toggleStrike().run(), editor.isActive("strike"))}
      </div>
      <div className="h-6 w-px bg-slate-300" />
      <div className="flex flex-wrap gap-1">
        {actionButton(
          "H1",
          () => editor.chain().focus().toggleHeading({ level: 1 }).run(),
          editor.isActive("heading", { level: 1 }),
        )}
        {actionButton(
          "H2",
          () => editor.chain().focus().toggleHeading({ level: 2 }).run(),
          editor.isActive("heading", { level: 2 }),
        )}
        {actionButton(
          "H3",
          () => editor.chain().focus().toggleHeading({ level: 3 }).run(),
          editor.isActive("heading", { level: 3 }),
        )}
      </div>
      <div className="h-6 w-px bg-slate-300" />
      <div className="flex flex-wrap gap-1">
        {actionButton(
          "Bullet",
          () => editor.chain().focus().toggleBulletList().run(),
          editor.isActive("bulletList"),
        )}
        {actionButton(
          "Numbered",
          () => editor.chain().focus().toggleOrderedList().run(),
          editor.isActive("orderedList"),
        )}
      </div>
      <div className="h-6 w-px bg-slate-300" />
      <div className="flex flex-wrap gap-1">
        {actionButton(
          "Image",
          () => {
            const url = window.prompt("Image URL");
            if (url) {
              editor
                .chain()
                .focus()
                .insertContent(`<img src="${url}" alt="" loading="lazy" />`)
                .run();
            }
          },
          false,
        )}
        {actionButton("Clear", () => editor.chain().focus().unsetAllMarks().clearNodes().run())}
      </div>
    </div>
  );
}

type PreviewProps = {
  html: string;
  raw: string;
};

function PreviewPane({ html, raw }: PreviewProps) {
  return (
    <div className="space-y-2 rounded-md border border-slate-200 bg-white p-3 overflow-x-auto">
      <p className="text-xs font-medium text-slate-600">Live preview</p>
      <div
        className="prose max-w-none"
        dangerouslySetInnerHTML={{ __html: html || DOMPurify.sanitize(`<p>${raw}</p>`) }}
      />
    </div>
  );
}

async function fileToDataUrl(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  let binary = "";
  bytes.forEach((b) => {
    binary += String.fromCharCode(b);
  });
  const base64 = btoa(binary);
  return `data:${file.type};base64,${base64}`;
}

