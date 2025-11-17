"use client";

import { useState } from "react";

import { Copy, Share2, Twitter, Linkedin } from "lucide-react";
import { toast } from "sonner";

import { Button } from "~/components/ui/button";

type Props = {
  url?: string | null;
  title?: string;
  size?: "sm" | "default";
};

export function ShareButtons({ url, title, size = "sm" }: Props) {
  const [copying, setCopying] = useState(false);

  if (!url) return null;

  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title ?? "Check out this blog post");

  const links = {
    twitter: `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`,
    linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
  };

  const openShare = (targetUrl: string) => {
    window.open(targetUrl, "_blank", "noopener,noreferrer");
  };

  const copyToClipboard = async () => {
    if (!navigator?.clipboard) {
      toast.error("Clipboard not available");
      return;
    }
    try {
      setCopying(true);
      await navigator.clipboard.writeText(url);
      toast.success("Link copied");
    } catch {
      toast.error("Copy failed");
    } finally {
      setCopying(false);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button type="button" size={size} variant="outline" onClick={() => openShare(links.twitter)}>
        <Twitter className="mr-2 h-4 w-4" />
        Twitter
      </Button>
      <Button type="button" size={size} variant="outline" onClick={() => openShare(links.linkedin)}>
        <Linkedin className="mr-2 h-4 w-4" />
        LinkedIn
      </Button>
      <Button type="button" size={size} variant="secondary" onClick={copyToClipboard} disabled={copying}>
        <Copy className="mr-2 h-4 w-4" />
        {copying ? "Copying..." : "Copy Link"}
      </Button>
      <Button type="button" size={size} variant="ghost" onClick={() => openShare(url)}>
        <Share2 className="mr-2 h-4 w-4" />
        Open
      </Button>
    </div>
  );
}
