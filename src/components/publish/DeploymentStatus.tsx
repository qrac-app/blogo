import { useEffect, useMemo, useRef } from "react";

import { CheckCircle2, Clock3, ExternalLink, RefreshCw, TriangleAlert } from "lucide-react";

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

const phases: Array<{ key: string; label: string; description: string }> = [
  { key: "commit", label: "Commit", description: "Writing to repository" },
  { key: "build", label: "Build", description: "Building your site" },
  { key: "deploy", label: "Deploy", description: "Deploying to production" },
  { key: "live", label: "Live", description: "Published" },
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
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-2 flex-1">
          <h3 className="text-xl font-bold text-slate-900">Publishing Blog</h3>
          {blogTitle && <p className="text-sm text-slate-600 font-medium">{blogTitle}</p>}
        </div>
        <Badge variant={statusTone} className="capitalize px-3 py-1">
          {progress?.phase ?? "pending"}
        </Badge>
      </div>

      {/* Progress Bar & Percentage */}
      <div className="space-y-3">
        <div className={`h-2 w-full overflow-hidden rounded-full ${isFailed ? "bg-red-100" : "bg-slate-200"}`}>
          <div
            className={`h-full rounded-full transition-all duration-500 ${isFailed ? "bg-red-500" : "bg-green-500"}`}
            style={{ width: `${Math.min(100, percent)}%` }}
          />
        </div>
        <div className="flex items-center justify-between px-1">
          <span className="text-sm font-medium text-slate-700">
            {phases[currentPhaseIndex].label}: {phases[currentPhaseIndex].description}
          </span>
          <span className="text-sm font-semibold text-slate-900">{Math.min(100, percent)}%</span>
        </div>
        {eta && (
          <div className="flex items-center gap-1.5 text-xs text-slate-500 px-1">
            <Clock3 className="h-3.5 w-3.5" />
            <span>{eta}</span>
          </div>
        )}
      </div>

      {/* Phase Timeline */}
      <div className="grid grid-cols-4 gap-2">
        {phases.map((p, idx) => {
          const isCompleted = phases.findIndex((x) => x.key === progress?.phase) > idx;
          const isCurrent = phases[currentPhaseIndex].key === p.key;

          return (
            <div
              key={p.key}
              className={`p-3 rounded-lg text-center transition-all ${
                isCompleted
                  ? "bg-green-50 border border-green-200"
                  : isCurrent
                    ? "bg-blue-50 border-2 border-blue-400"
                    : "bg-slate-100 border border-slate-200"
              }`}
            >
              <div className="text-xs font-semibold text-slate-700">{p.label}</div>
              <div className="text-xs text-slate-600 mt-1">{p.description}</div>
            </div>
          );
        })}
      </div>

      {/* Live URL Section */}
      {liveUrl && (
        <div className="rounded-lg border border-green-200 bg-green-50 p-4 space-y-3">
          <div className="space-y-2">
            <h4 className="text-sm font-semibold text-green-900">Your Blog URL</h4>
            <div className="flex items-center gap-2 break-all">
              <span className="text-sm text-green-800 font-mono bg-white px-2 py-1 rounded border border-green-200 flex-1">
                {liveUrl}
              </span>
              <Button asChild size="sm" variant="default">
                <a href={liveUrl} target="_blank" rel="noreferrer">
                  <ExternalLink className="h-4 w-4" />
                </a>
              </Button>
            </div>
          </div>
          <div className="pt-2 border-t border-green-200">
            <ShareButtons url={liveUrl} title={blogTitle} size="sm" />
          </div>
        </div>
      )}

      {/* No Custom Domain Message */}
      {!liveUrl && progress?.phase === "live" && (
        <div className="rounded-lg border border-blue-200 bg-blue-50 p-4 space-y-2">
          <h4 className="text-sm font-semibold text-blue-900">Configure Custom Domain</h4>
          <p className="text-sm text-blue-800">
            Add your custom domain in Settings to see the live URL. Your blog is already committed to your repository.
          </p>
          <Button asChild size="sm" variant="secondary">
            <a href="/dashboard/settings">Go to Settings</a>
          </Button>
        </div>
      )}

      {/* Failure State */}
      {isFailed && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 space-y-3">
          <div className="flex items-start gap-3">
            <TriangleAlert className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <h4 className="text-sm font-semibold text-red-900">Publish Failed</h4>
              {progress?.errorMessage && (
                <p className="text-sm text-red-800 mt-1">{progress.errorMessage}</p>
              )}
              <p className="text-xs text-red-700 mt-2">
                Check your GitHub connection and repository permissions. You can retry once issues are resolved.
              </p>
            </div>
          </div>
          {onRetry && (
            <div className="flex gap-2 pt-2">
              <Button size="sm" onClick={onRetry} className="bg-red-600 hover:bg-red-700">
                <RefreshCw className="mr-2 h-4 w-4" />
                Retry Publish
              </Button>
            </div>
          )}
        </div>
      )}

      {/* Deployment Log */}
      <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-semibold text-slate-900">Deployment Log</h4>
          {progress?.phase === "live" && !isFailed && (
            <span className="flex items-center gap-1.5 text-sm text-green-600">
              <CheckCircle2 className="h-4 w-4" />
              <span className="font-medium">Success</span>
            </span>
          )}
        </div>
        <div
          ref={logRef}
          className="max-h-64 space-y-1.5 overflow-y-auto bg-white rounded border border-slate-200 p-3"
        >
          {logs.length === 0 ? (
            <p className="text-xs text-slate-500 py-8 text-center">Waiting for deployment events...</p>
          ) : (
            logs.map((log, idx) => (
              <div key={`${log.timestamp}-${idx}`} className="flex gap-2 text-xs">
                <span className="text-slate-400 whitespace-nowrap flex-shrink-0">
                  {formatTimestamp(log.timestamp)}
                </span>
                <span className="text-slate-700 break-all">{log.message}</span>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Action Buttons */}
      {progress?.phase !== "live" && !isFailed && (
        <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
          <Button
            variant="outline"
            onClick={onCancel}
            disabled={isCancelling}
            className="text-slate-600"
          >
            {isCancelling ? "Cancelling..." : "Cancel"}
          </Button>
        </div>
      )}
    </div>
  );
}
