import { useEffect, useState } from "react";

import { api } from "convex/_generated/api";
import type { FunctionReference } from "convex/server";
import { useAction, useConvexAuth, useQuery } from "convex/react";
import { Check, Github, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { authClient } from "~/lib/auth-client";
import { Button } from "~/components/ui/button";

export function GitHubConnectButton() {
  const [isConnecting, setIsConnecting] = useState(false);
  const [checkingToken, setCheckingToken] = useState(false);
  const [hasToken, setHasToken] = useState<"unknown" | "ok" | "missing">("unknown");
  
  const githubActions = (api as any)["actions/github"] as {
    tokenStatus: FunctionReference<"action">;
  };
  const checkToken = useAction(githubActions.tokenStatus);
  const connection = useQuery(api.queries.github.getConnection);
  const { isAuthenticated, isLoading } = useConvexAuth();

  useEffect(() => {
    if (!connection || isLoading || !isAuthenticated) {
      setHasToken("unknown");
      return;
    }

    setCheckingToken(true);
    void (async () => {
      try {
        const status = await checkToken({});
        setHasToken(status?.hasToken ? "ok" : "missing");
      } catch (error) {
        console.error("GitHub token check failed:", error);
        setHasToken("missing");
      } finally {
        setCheckingToken(false);
      }
    })();
  }, [connection, isAuthenticated, isLoading, checkToken]);
  
  const handleConnect = async () => {
    setIsConnecting(true);
    
    try {
      // Initiate GitHub OAuth flow (uses Better Auth from Story 1.3)
      await authClient.signIn.social({ 
        provider: "github", 
        callbackURL: "/dashboard?github-connected=true" 
      });
      
      // After redirect back, fetch access token and save to githubConnections
      // (This will be handled by callback handler in Task 5)
      
    } catch (error) {
      console.error("GitHub connection error:", error);
      
      // Check for network errors
      if (error instanceof TypeError && error.message.includes("fetch")) {
        toast.error("Network error. Check your connection and try again.", {
          action: {
            label: "Retry",
            onClick: () => {
              setIsConnecting(false);
              handleConnect();
            },
          },
        });
      } else {
        toast.error("Connection failed. Please try again.");
      }
      
      setIsConnecting(false);
    }
  };
  
  // Show loading skeleton during initial query
  if (connection === undefined) {
    return (
      <Button disabled variant="outline" className="gap-2">
        <Loader2 className="h-4 w-4 animate-spin" />
        Loading...
      </Button>
    );
  }
  
  // Show loading state during OAuth flow
  if (isConnecting || checkingToken) {
    return (
      <Button disabled className="gap-2">
        <Loader2 className="h-4 w-4 animate-spin" />
        {isConnecting ? "Connecting to GitHub..." : "Checking GitHub status..."}
      </Button>
    );
  }
  
  // Show connected state if connection exists
  if (connection && hasToken === "ok") {
    return (
      <Button variant="outline" className="gap-2" disabled>
        <Check className="h-4 w-4 text-green-600" />
        GitHub Connected
      </Button>
    );
  }

  // Connection exists but token is missing/expired; prompt reconnect
  if (connection && hasToken === "missing") {
    return (
      <Button onClick={handleConnect} className="gap-2" variant="destructive">
        <Github className="h-4 w-4" />
        Reconnect GitHub
      </Button>
    );
  }
  
  // Show connect button
  return (
    <Button onClick={handleConnect} className="gap-2">
      <Github className="h-4 w-4" />
      Connect GitHub
    </Button>
  );
}
