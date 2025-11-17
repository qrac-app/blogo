import { useEffect, useMemo, useRef } from "react";

import { CheckCircle2, Clock3, ExternalLink, RefreshCw, TriangleAlert, XCircle } from "lucide-react";

import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { ShareButtons } from "./ShareButtons";

type ProgressLog = { message: string; timestamp: number };

type ProgressRecord = {
  phase?: string;
  percentage?: number;
  statusText?: string;
  logs?: ProgressLog[];
  estimatedTimeRemaining?: number;
  errorMessage?: string;
  commitSha?: string;
  liveUrl?: string;
};

type Props = {
  progress?: ProgressRecord | null;
  blogTitle?: string;
  onCancel?: () => void | Promise<void>;
  isCancelling?: boolean;
  onRetry?: () => void;
};

const phases: Array<{ key: string; label: string; range: string }> = [
  { key: "commit", label: "Commit", range: "0-30%" },
  { key: "build", label: "Build", range: "31-60%" },
  { key: "deploy", label: "Deploy", range: "61-90%" },
  { key: "live", label: "Live", range: "100%" },
];

export function DeploymentStatus({ progress, blogTitle, onCancel, isCancelling, onRetry }: Props) {
  const logs = progress?.logs ?? [];
  const logRef = useRef<HTMLDivElement | null>(null);

  const currentPhaseIndex = useMemo(() => {
    const idx = phases.findIndex((p) => p.key === progress?.phase);
    return idx === -1 ? 0 : idx;
  }, [progress?.phase]);

  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTop = 0;
    }
  }, [logs]);

  const percent = progress?.percentage ?? 0;
  const isFailed = progress?.phase === "failed";

  const statusTone =
    progress?.phase === "failed"
      ? "destructive"
      : progress?.phase === "live"
        ? "success"
        : "outline";

  const formatTimestamp = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString();
  };

  const eta =
    progress?.estimatedTimeRemaining != null && progress.estimatedTimeRemaining > 0
      ? `~${Math.max(1, Math.round(progress.estimatedTimeRemaining))} sec remaining`
      : null;

  const liveUrl = progress?.liveUrl;

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <h4 className="text-lg font-semibold">Deployment status</h4>
          <p className="text-sm text-slate-600">
            {progress?.statusText || "Preparing publish..."} {blogTitle ? `(${blogTitle})` : ""}
          </p>
          {progress?.commitSha && (
            <p className="text-xs text-slate-500">Commit SHA: {progress.commitSha}</p>
          )}
        </div>
        <Badge variant={statusTone}>{progress?.phase ?? "pending"}</Badge>
      </div>

      <div className="space-y-2">
        <div className={`h-3 w-full overflow-hidden rounded-full ${isFailed ? "bg-red-100" : "bg-slate-200"}`}>
          <div
            className={`h-full rounded-full transition-all ${isFailed ? "bg-red-500" : "bg-indigo-500"}`}
            style={{ width: `${Math.min(100, percent)}%` }}
          />
        </div>
        <div className="flex items-center justify-between text-xs text-slate-600">
          <span>
            Step {currentPhaseIndex + 1}/4: {phases[currentPhaseIndex].label} ({phases[currentPhaseIndex].range})
          </span>
          <span>{Math.min(100, percent)}%</span>
        </div>
        {eta && (
          <div className="flex items-center gap-1 text-xs text-slate-600">
            <Clock3 className="h-3 w-3" />
            <span>{eta}</span>
          </div>
        )}
      </div>

      {liveUrl && (
        <div className="space-y-2 rounded-md border border-slate-200 bg-white p-3">
          <div className="flex flex-wrap items-center gap-2">
            <Button asChild size="sm" variant="secondary">
              <a href={liveUrl} target="_blank" rel="noreferrer">
                <ExternalLink className="mr-2 h-4 w-4" />
                View Live
              </a>
            </Button>
            <span className="text-xs text-slate-500 break-all">{liveUrl}</span>
          </div>
          <ShareButtons url={liveUrl} title={blogTitle} size="sm" />
          {progress?.errorMessage && (
            <p className="text-xs text-amber-600">
              Warning: {progress.errorMessage}. Site may still be deploying.
            </p>
          )}
        </div>
      )}

      {isFailed && (
        <div className="rounded-md border border-red-200 bg-red-50 p-3 space-y-2">
          <div className="flex items-center gap-2 text-sm text-red-700">
            <TriangleAlert className="h-4 w-4" />
            Deployment failed. Review the error and retry when ready.
          </div>
          {progress?.errorMessage && <p className="text-xs text-red-700">Error: {progress.errorMessage}</p>}
          <p className="text-xs text-slate-700">
            Suggested actions: verify GitHub access, check build logs on the provider, then retry publish.
          </p>
          <div className="flex flex-wrap gap-2">
            {onRetry && (
              <Button size="sm" variant="secondary" onClick={onRetry}>
                <RefreshCw className="mr-2 h-4 w-4" />
                Retry publish
              </Button>
            )}
            <Button size="sm" variant="outline" onClick={() => logRef.current?.scrollIntoView({ behavior: "smooth" })}>
              View error details
            </Button>
          </div>
        </div>
      )}

      <div className="rounded-md border border-slate-200 bg-white p-3">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-sm font-medium text-slate-800">Live log</span>
          {progress?.phase === "live" ? (
            <span className="flex items-center gap-1 text-sm text-green-600">
              <CheckCircle2 className="h-4 w-4" />
              Published successfully
            </span>
          ) : progress?.phase === "failed" ? (
            <span className="flex items-center gap-1 text-sm text-red-600">
              <XCircle className="h-4 w-4" />
              Failed {progress.errorMessage ? `– ${progress.errorMessage}` : ""}
            </span>
          ) : null}
        </div>
        <div ref={logRef} className="max-h-56 space-y-2 overflow-y-auto pr-1">
          {logs.length === 0 ? (
            <p className="text-xs text-slate-500">Waiting for deployment events...</p>
          ) : (
            logs.map((log, idx) => (
              <div key={`${log.timestamp}-${idx}`} className="text-xs text-slate-700">
                <span className="mr-2 text-slate-400">{formatTimestamp(log.timestamp)}</span>
                {log.message}
              </div>
            ))
          )}
        </div>
      </div>

      {progress?.phase !== "live" && (
        <div className="flex justify-end gap-2">
          {onRetry && isFailed && (
            <Button variant="secondary" onClick={onRetry}>
              <RefreshCw className="mr-2 h-4 w-4" />
              Retry
            </Button>
          )}
          {progress?.phase !== "failed" && (
            <Button variant="destructive" onClick={onCancel} disabled={isCancelling}>
              {isCancelling ? "Cancelling..." : "Cancel workflow"}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
