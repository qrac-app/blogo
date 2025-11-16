import { useCallback, useEffect, useMemo, useState } from "react";

import { api } from "convex/_generated/api";
import type { FunctionReference } from "convex/server";
import { useAction, useConvexAuth, useMutation } from "convex/react";
import { formatDistanceToNow } from "date-fns";
import { AlertCircle, GitBranch, Loader2, RefreshCw, Search } from "lucide-react";
import { toast } from "sonner";

import { authClient } from "~/lib/auth-client";
import { Button } from "~/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "~/components/ui/dialog";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "~/components/ui/select";

interface RepositorySelectionModalProps {
  open: boolean;
  onComplete: () => void;
}

interface RepositorySummary {
  id: number;
  owner: string;
  name: string;
  fullName: string;
  description: string;
  updatedAt: string;
  isPrivate: boolean;
  defaultBranch: string;
  visibility: string;
}

interface BranchInfo {
  name: string;
  sha: string;
  protected: boolean;
}

export function RepositorySelectionModal({ open, onComplete }: RepositorySelectionModalProps) {
  // Actions exposed via generated Convex API
  const githubActions = (api as any)["actions/github"] as {
    listRepositories: FunctionReference<"action">;
    listBranches: FunctionReference<"action">;
    detectFramework: FunctionReference<"action">;
    tokenStatus: FunctionReference<"action">;
  };
  const listRepositories = useAction(githubActions.listRepositories);
  const listBranches = useAction(githubActions.listBranches);
  const detectFramework = useAction(githubActions.detectFramework);
  const checkToken = useAction(githubActions.tokenStatus);
  const updateConnection = useMutation(api.mutations.github.updateConnection);
  const { isAuthenticated, isLoading } = useConvexAuth();

  const [repositories, setRepositories] = useState<RepositorySummary[]>([]);
  const [branches, setBranches] = useState<BranchInfo[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRepo, setSelectedRepo] = useState<string | null>(null);
  const [selectedBranch, setSelectedBranch] = useState<string>("main");
  const [loadingRepos, setLoadingRepos] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadingBranches, setLoadingBranches] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tokenOk, setTokenOk] = useState<boolean | null>(null);
  const [tokenMessage, setTokenMessage] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);

  const filteredRepos = useMemo(() => {
    if (!searchQuery) return repositories;
    const q = searchQuery.toLowerCase();
    return repositories.filter((repo) =>
      repo.fullName.toLowerCase().includes(q) || repo.description.toLowerCase().includes(q),
    );
  }, [repositories, searchQuery]);

  const fetchRepositories = useCallback(
    async (targetPage: number, append: boolean) => {
      if (isLoading || !isAuthenticated) {
        return;
      }

      setError(null);
      if (targetPage === 1) {
        setLoadingRepos(true);
      } else {
        setLoadingMore(true);
      }

      try {
        const result = await listRepositories({ page: targetPage });
        setHasMore(result.hasMore ?? false);
        setPage(targetPage);
        setRepositories((prev) =>
          append ? [...prev, ...result.repositories] : result.repositories,
        );
      } catch (err) {
        const message = err instanceof Error ? err.message : "Failed to load repositories.";
        setError(message);
        toast.error(message);
      } finally {
        if (targetPage === 1) {
          setLoadingRepos(false);
        } else {
          setLoadingMore(false);
        }
      }
    },
    [isAuthenticated, isLoading, listRepositories],
  );

  useEffect(() => {
    if (!open || isLoading || !isAuthenticated) return;

    setTokenOk(null);
    setTokenMessage(null);
    setRepositories([]);
    setBranches([]);
    setSelectedRepo(null);
    setSelectedBranch("main");
    setSearchQuery("");
    setPage(1);
    setHasMore(false);
    setError(null);
    void (async () => {
      try {
        const status = await checkToken({});
        if (!status?.hasToken) {
          setTokenOk(false);
          setTokenMessage(
            status?.reason ?? "GitHub account not linked. Please reconnect your GitHub account.",
          );
          return;
        }
        setTokenOk(true);
        setTokenMessage(null);
        void fetchRepositories(1, false);
      } catch (err) {
        setTokenOk(false);
        const message = err instanceof Error ? err.message : "Unable to verify GitHub token.";
        setTokenMessage(message);
      }
    })();
  }, [open, fetchRepositories, isAuthenticated, isLoading, checkToken]);

  useEffect(() => {
    if (!open || !selectedRepo || isLoading || !isAuthenticated || tokenOk === false) {
      setBranches([]);
      return;
    }

    const repo = repositories.find((item) => item.fullName === selectedRepo);
    if (!repo) return;

    setLoadingBranches(true);
    setBranches([]);

    void (async () => {
      try {
        const branchList = await listBranches({ repoOwner: repo.owner, repoName: repo.name });
        setBranches(branchList);

        const preferredBranch =
          branchList.find((branch: BranchInfo) => branch.name === repo.defaultBranch)?.name ??
          branchList[0]?.name ??
          repo.defaultBranch ??
          "main";

        setSelectedBranch(preferredBranch);
      } catch (err) {
        const message = err instanceof Error ? err.message : "Failed to load branches.";
        toast.error(message);
      } finally {
        setLoadingBranches(false);
      }
    })();
  }, [open, selectedRepo, repositories, listBranches, isAuthenticated, isLoading]);

  const handleRetry = () => {
    void fetchRepositories(1, false);
  };

  const handleLoadMore = () => {
    if (loadingMore || !hasMore) return;
    void fetchRepositories(page + 1, true);
  };

  const handleRepoChange = (value: string) => {
    setSelectedRepo(value);
  };

  const handleSave = async () => {
    if (!selectedRepo) {
      toast.error("Please select a repository.");
      return;
    }

    const repo = repositories.find((item) => item.fullName === selectedRepo);
    if (!repo) {
      toast.error("Repository not found in list.");
      return;
    }

    const branch = selectedBranch || repo.defaultBranch || "main";

    try {
      setSaving(true);
      const detection = await detectFramework({
        repoOwner: repo.owner,
        repoName: repo.name,
      });

      if (detection?.error) {
        toast.warning(detection.error);
      }

      const framework = detection?.framework ?? "tanstack-start";

      await updateConnection({
        repoOwner: repo.owner,
        repoName: repo.name,
        branch,
        framework,
      });

      toast.success(`Repository connected: ${repo.fullName}`);
      onComplete();
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to save repository.";
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  const repositoriesEmpty = !loadingRepos && repositories.length === 0;
  const filteredEmpty = !loadingRepos && filteredRepos.length === 0;

  if (!isAuthenticated || isLoading) {
    return null;
  }

  return (
    <Dialog open={open} onOpenChange={() => {}}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Select GitHub Repository</DialogTitle>
          <DialogDescription>
            Choose which repository blogo should use for publishing your blogs.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {tokenOk === false && (
            <div className="rounded-lg border border-destructive bg-destructive/5 p-4 text-sm text-destructive">
              <div className="flex items-center gap-2">
                <AlertCircle className="h-4 w-4" />
                <span>{tokenMessage ?? "GitHub token missing. Please reconnect GitHub."}</span>
              </div>
              <div className="mt-3">
                <ReconnectGitHub />
              </div>
            </div>
          )}

          <div className="space-y-2">
            <Label>Search Repositories</Label>
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by name or description..."
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {error && (
            <div className="rounded-lg border border-destructive bg-destructive/5 p-4 text-sm text-destructive">
              <div className="flex items-center gap-2">
                <AlertCircle className="h-4 w-4" />
                <span>{error}</span>
              </div>
              <Button variant="outline" size="sm" className="mt-3" onClick={handleRetry}>
                Retry
              </Button>
            </div>
          )}

          <div className="space-y-2">
            <Label>Repository</Label>
            {loadingRepos ? (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                Loading repositories...
              </div>
            ) : repositoriesEmpty ? (
              <div className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
                No repositories found. Create a blog repository on GitHub first.
              </div>
            ) : filteredEmpty ? (
              <div className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
                No repositories match your search.
              </div>
            ) : (
              <>
                <Select value={selectedRepo ?? ""} onValueChange={handleRepoChange}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a repository..." />
                  </SelectTrigger>
                  <SelectContent className="max-h-72">
                    {filteredRepos.map((repo) => (
                      <SelectItem key={repo.fullName} value={repo.fullName}>
                        <div className="flex flex-col text-left">
                          <span className="font-medium">{repo.fullName}</span>
                          <span className="text-xs text-muted-foreground line-clamp-1">
                            {repo.description || "No description"}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            Updated {formatDistanceToNow(new Date(repo.updatedAt))} ago - {repo.visibility}
                          </span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {hasMore && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="mt-2"
                    onClick={handleLoadMore}
                    disabled={loadingMore}
                  >
                    {loadingMore ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Loading more...
                      </>
                    ) : (
                      <>
                        <RefreshCw className="mr-2 h-4 w-4" /> Load more
                      </>
                    )}
                  </Button>
                )}
              </>
            )}
          </div>

          {selectedRepo && (
            <div className="space-y-2">
              <Label>Branch</Label>
              {loadingBranches ? (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Loading branches...
                </div>
              ) : branches.length === 0 ? (
                <div className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">
                  No branches detected. Ensure the repository has at least one commit.
                </div>
              ) : (
                <Select value={selectedBranch} onValueChange={setSelectedBranch}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {branches.map((branch: BranchInfo) => (
                      <SelectItem key={branch.name} value={branch.name}>
                        <div className="flex items-center gap-2">
                          <GitBranch className="h-4 w-4" />
                          <span>{branch.name}</span>
                          {branch.protected && (
                            <span className="text-xs text-muted-foreground">Protected</span>
                          )}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>
          )}
        </div>

        <DialogFooter>
          <Button onClick={handleSave} disabled={!selectedRepo || saving || loadingBranches}>
            {saving ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving selection...
              </>
            ) : (
              "Save Selection"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function ReconnectGitHub() {
  const [reconnecting, setReconnecting] = useState(false);

  const handleReconnect = async () => {
    setReconnecting(true);
    try {
      await authClient.signIn.social({
        provider: "github",
        callbackURL: "/dashboard?github-connected=true",
      });
    } catch (error) {
      console.error("GitHub reconnect error:", error);
      toast.error("Failed to start GitHub reconnect. Please try again.");
      setReconnecting(false);
    }
  };

  return (
    <Button onClick={handleReconnect} disabled={reconnecting} className="gap-2">
      {reconnecting ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin" />
          Reconnecting...
        </>
      ) : (
        "Reconnect GitHub"
      )}
    </Button>
  );
}
