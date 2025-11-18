import { useCallback, useEffect, useMemo, useState } from "react";

import { api } from "convex/_generated/api";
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

type FrameworkOption = "nextjs" | "astro" | "nuxt" | "tanstack-start";
const FRAMEWORK_LABELS: Record<FrameworkOption, string> = {
  nextjs: "Next.js",
  astro: "Astro",
  nuxt: "Nuxt",
  "tanstack-start": "TanStack Start",
};

export function RepositorySelectionModal({ open, onComplete }: RepositorySelectionModalProps) {
  // Actions exposed via generated Convex API
  const listRepositories = useAction(
    (api as any)["actions/github/listRepositories"].listRepositories,
  );
  const listBranches = useAction((api as any)["actions/github/listBranches"].listBranches);
  const detectFramework = useAction((api as any)["actions/github/detectFramework"].detectFramework);
  const validateContentCollections = useAction(
    (api as any)["actions/github/validateContentCollections"].validateContentCollections,
  );
  const checkToken = useAction((api as any)["actions/github/tokenStatus"].tokenStatus);
  const updateConnection = useMutation(api.mutations.github.updateConnection as any);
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
  const [framework, setFramework] = useState<FrameworkOption | null>(null);
  const [frameworkError, setFrameworkError] = useState<string | null>(null);
  const [frameworkLoading, setFrameworkLoading] = useState(false);
  const [validationStatus, setValidationStatus] = useState<"configured" | "missing" | "error" | null>(null);
  const [validationMessage, setValidationMessage] = useState<string | null>(null);
  const [validationGuide, setValidationGuide] = useState<string | null>(null);
  const [validationLoading, setValidationLoading] = useState(false);
  const [validationErrorHint, setValidationErrorHint] = useState<string | null>(null);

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
    setFramework(null);
    setFrameworkError(null);
    setFrameworkLoading(false);
    setValidationStatus(null);
    setValidationMessage(null);
    setValidationGuide(null);
    setValidationLoading(false);
    setValidationErrorHint(null);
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

  useEffect(() => {
    if (!open || !selectedRepo || isLoading || !isAuthenticated || tokenOk === false) {
      setFramework(null);
      setFrameworkError(null);
      setFrameworkLoading(false);
      setValidationStatus(null);
      setValidationMessage(null);
      setValidationGuide(null);
      setValidationLoading(false);
      setValidationErrorHint(null);
      return;
    }

    const repo = repositories.find((item) => item.fullName === selectedRepo);
    if (!repo) return;

    setFrameworkLoading(true);
    setFrameworkError(null);
    void (async () => {
      try {
        const detection = await detectFramework({ repoOwner: repo.owner, repoName: repo.name });
        setFramework((detection?.framework as FrameworkOption | null) ?? null);
        setFrameworkError(detection?.error ?? null);
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Failed to detect framework. Please select manually.";
        setFramework(null);
        setFrameworkError(message);
      } finally {
        setFrameworkLoading(false);
      }
    })();
  }, [
    open,
    selectedRepo,
    repositories,
    detectFramework,
    isAuthenticated,
    isLoading,
    tokenOk,
  ]);

  useEffect(() => {
    const shouldValidate =
      open && selectedRepo && framework && !frameworkLoading && tokenOk !== false && !isLoading;
    if (!shouldValidate) {
      setValidationStatus(null);
      setValidationMessage(null);
      setValidationGuide(null);
      setValidationLoading(false);
      return;
    }

    const repo = repositories.find((item) => item.fullName === selectedRepo);
    if (!repo) return;

    setValidationLoading(true);
    setValidationStatus(null);
    setValidationMessage(null);
    setValidationGuide(null);
    setValidationErrorHint(null);

    void (async () => {
      try {
        const result = await validateContentCollections({
          repoOwner: repo.owner,
          repoName: repo.name,
          framework,
        });
        setValidationStatus(result?.status ?? null);
        setValidationMessage(result?.message ?? null);
        setValidationGuide(result?.setupGuideUrl ?? null);
        setValidationErrorHint(null);
      } catch (err) {
        // Hide technical Convex errors from user
        setValidationStatus("error");
        setValidationMessage("Could not validate content-collections setup. This is optional and you can continue anyway.");
        setValidationErrorHint("Validation is advisory only. You can still continue.");
      } finally {
        setValidationLoading(false);
      }
    })();
  }, [
    open,
    selectedRepo,
    framework,
    frameworkLoading,
    tokenOk,
    isLoading,
    repositories,
    validateContentCollections,
  ]);

  const handleRetry = () => {
    void fetchRepositories(1, false);
  };

  const handleLoadMore = () => {
    if (loadingMore || !hasMore) return;
    void fetchRepositories(page + 1, true);
  };

  const handleRepoChange = (value: string) => {
    setSelectedRepo(value);
    setFramework(null);
    setFrameworkError(null);
    setFrameworkLoading(false);
    setValidationStatus(null);
    setValidationMessage(null);
    setValidationGuide(null);
    setValidationLoading(false);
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

    if (!framework) {
      toast.error("Select a framework (auto-detection failed).");
      return;
    }

    try {
      setSaving(true);
      await updateConnection({
        repoOwner: repo.owner,
        repoName: repo.name,
        branch,
        framework,
        contentCollectionsStatus: validationStatus === "configured" || validationStatus === "missing" ? validationStatus : undefined,
        contentCollectionsMessage: validationMessage ?? undefined,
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
      <DialogContent className="max-w-2xl bg-white shadow-lg">
        <DialogHeader>
          <DialogTitle className="text-gray-900">Select GitHub Repository</DialogTitle>
          <DialogDescription className="text-gray-600">
            Choose which repository bloggarden should use for publishing your blogs.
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
            <Label className="text-gray-900 font-semibold">Search Repositories</Label>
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
            <Label className="text-gray-900 font-semibold">Repository</Label>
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
                  <SelectTrigger className="w-full border-gray-300 focus:border-green-600 focus:ring-green-600">
                    <SelectValue placeholder="Select a repository..." className="truncate text-gray-900" />
                  </SelectTrigger>
                  <SelectContent className="max-h-72 bg-white border-gray-200">
                    {filteredRepos.map((repo) => (
                      <SelectItem key={repo.fullName} value={repo.fullName}>
                        <div className="flex flex-col text-left space-y-0.5 max-w-xs">
                          <span className="font-semibold text-gray-900 truncate">{repo.fullName}</span>
                          <span className="text-xs text-gray-600 line-clamp-1">
                            {repo.description || "No description"}
                          </span>
                          <span className="text-xs text-gray-500">
                            Updated {formatDistanceToNow(new Date(repo.updatedAt))} ago • {repo.visibility}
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
              <Label className="text-gray-900 font-semibold">Branch</Label>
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

          {selectedRepo && (
            <div className="space-y-2">
              <Label className="text-gray-900 font-semibold">Framework</Label>
              {frameworkLoading ? (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Detecting framework...
                </div>
              ) : (
                <>
                  {framework && (
                    <div className="rounded-md border border-green-200 bg-green-50 p-3 text-sm text-green-800">
                      Detected: {FRAMEWORK_LABELS[framework]}
                    </div>
                  )}
                  {frameworkError && (
                    <div className="rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
                      {frameworkError}
                    </div>
                  )}
                  <Select
                    value={framework ?? ""}
                    onValueChange={(value) => setFramework(value as FrameworkOption)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select framework (auto-detected above)" />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(FRAMEWORK_LABELS).map(([value, label]) => (
                        <SelectItem key={value} value={value}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">
                    Auto-detection runs from package.json. Adjust manually if the detected framework
                    looks wrong.
                  </p>
                </>
              )}
            </div>
          )}

          {selectedRepo && framework && (
            <div className="space-y-2">
              <Label className="text-gray-900 font-semibold">Content Collections</Label>
              {validationLoading ? (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Validating repository content-collections...
                </div>
              ) : (
                <>
                  {validationStatus === "configured" && (
                    <div className="rounded-md border border-green-200 bg-green-50 p-3 text-sm text-green-800">
                      ✅ Configured: {validationMessage ?? "Content collections detected."}
                    </div>
                  )}
                  {validationStatus === "missing" && (
                    <div className="rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
                      ⚠️ {validationMessage ?? "Content collections not found. You can continue."}
                      {validationGuide && (
                        <div className="mt-2">
                          <a
                            className="text-amber-900 underline"
                            href={validationGuide}
                            target="_blank"
                            rel="noreferrer"
                          >
                            Learn how to set up content-collections
                          </a>
                        </div>
                      )}
                      <p className="mt-1 text-xs text-muted-foreground">
                        This is advisory only. You can still continue.
                      </p>
                    </div>
                  )}
                  {validationStatus === "error" && (
                    <div className="rounded-md border border-orange-200 bg-orange-50 p-3 text-sm text-orange-800">
                      ⚠️ {validationMessage ??
                        "Could not validate content-collections setup."}
                      {validationErrorHint && (
                        <p className="mt-1 text-xs text-orange-700">{validationErrorHint}</p>
                      )}
                    </div>
                  )}
                  {validationStatus === null && (
                    <p className="text-xs text-muted-foreground">
                      Validation will run after framework detection. You can save even if validation
                      is pending.
                    </p>
                  )}
                </>
              )}
            </div>
          )}
        </div>

        <DialogFooter>
          <Button
            onClick={handleSave}
            disabled={!selectedRepo || saving || loadingBranches || frameworkLoading}
            className="bg-green-600 hover:bg-green-700 text-white"
          >
            {saving ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...
              </>
            ) : (
              "Save Repository"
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
