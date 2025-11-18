import { formatDistanceToNow } from "date-fns";
import { Github, GitBranch, ExternalLink, AlertTriangle, Check, RefreshCw } from "lucide-react";
import { useQuery } from "convex/react";
import { api } from "convex/_generated/api";

import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "~/components/ui/card";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";

const FRAMEWORK_LABELS: Record<string, string> = {
  nextjs: "Next.js",
  astro: "Astro",
  nuxt: "Nuxt",
  "tanstack-start": "TanStack Start",
};

export function GitHubConnectionStatus({
  onDisconnect,
  onChangeRepo,
}: {
  onDisconnect?: () => void;
  onChangeRepo?: () => void;
}) {
  const connection = useQuery(api.queries.github.getConnection) as any;

  if (connection === undefined) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="animate-pulse space-y-3">
            <div className="h-4 w-3/4 rounded bg-gray-200" />
            <div className="h-4 w-1/2 rounded bg-gray-200" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!connection || !connection.repoName) {
    return (
      <Card className="border-dashed">
        <CardContent className="space-y-4 pt-6 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-gray-100">
            <Github className="h-6 w-6 text-gray-400" />
          </div>
          <div>
            <h3 className="text-lg font-semibold">No GitHub Repository Connected</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Connect your repository to start publishing blogs.
            </p>
          </div>
          <Button onClick={onChangeRepo}>
            <Github className="mr-2 h-4 w-4" />
            Connect GitHub
          </Button>
        </CardContent>
      </Card>
    );
  }

  const repoFullName = `${connection.repoOwner}/${connection.repoName}`;
  const repoUrl = `https://github.com/${repoFullName}`;
  const frameworkLabel = FRAMEWORK_LABELS[connection.framework] ?? "Unknown";
  const connectedAgo = formatDistanceToNow(connection.connectedAt * 1000, { addSuffix: true });

  const contentCollectionsStatus = connection.contentCollectionsStatus;
  const contentCollectionsMessage =
    connection.contentCollectionsMessage ??
    (contentCollectionsStatus === "configured"
      ? "Content collections detected."
      : contentCollectionsStatus === "missing"
        ? "Content collections not found."
        : "Not validated yet.");

  return (
    <Card>
      <CardHeader className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-center gap-2">
          <Github className="h-5 w-5 text-muted-foreground" />
          <CardTitle className="text-base">GitHub Connection</CardTitle>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Button variant="outline" size="sm" onClick={onChangeRepo}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Change Repository
          </Button>
          <Button variant="destructive" size="sm" onClick={onDisconnect}>
            Disconnect
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <a
            className="flex items-center gap-1 text-sm font-semibold text-blue-700 underline"
            href={repoUrl}
            target="_blank"
            rel="noreferrer"
          >
            {repoFullName}
            <ExternalLink className="h-4 w-4" />
          </a>
          <Badge variant="secondary" className="text-xs">
            {frameworkLabel}
          </Badge>
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <GitBranch className="h-4 w-4" />
            Branch: {connection.branch}
          </div>
        </div>
        <div className="text-xs text-muted-foreground">Connected {connectedAgo}</div>
        <div className="rounded-md border border-gray-200 p-3">
          <div className="flex items-center gap-2 text-sm">
            {contentCollectionsStatus === "configured" ? (
              <Check className="h-4 w-4 text-green-600" />
            ) : contentCollectionsStatus === "missing" ? (
              <AlertTriangle className="h-4 w-4 text-amber-600" />
            ) : (
              <AlertTriangle className="h-4 w-4 text-gray-500" />
            )}
            <span className="font-medium">Content Collections</span>
          </div>
          <p className="text-xs text-muted-foreground">
            {contentCollectionsMessage} (Advisory only; publish not blocked)
          </p>
        </div>
      </CardContent>
      <CardFooter className="text-xs text-muted-foreground">
        Updates in real-time. Use Change Repository to switch, or Disconnect to remove the link.
      </CardFooter>
    </Card>
  );
}
