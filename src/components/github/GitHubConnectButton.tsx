import { useState } from "react";

import { convexQuery } from "@convex-dev/react-query";
import { useQuery } from "@tanstack/react-query";
import { api } from "convex/_generated/api";
import { Check, Github, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { authClient } from "~/lib/auth-client";
import { Button } from "~/components/ui/button";

export function GitHubConnectButton() {
  const [isConnecting, setIsConnecting] = useState(false);
  
  const { data: connection, isLoading } = useQuery(
    convexQuery(api.queries.github.getConnection, {})
  );
  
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
  if (isLoading) {
    return (
      <Button disabled variant="outline" className="gap-2">
        <Loader2 className="h-4 w-4 animate-spin" />
        Loading...
      </Button>
    );
  }
  
  // Show loading state during OAuth flow
  if (isConnecting) {
    return (
      <Button disabled className="gap-2">
        <Loader2 className="h-4 w-4 animate-spin" />
        Connecting to GitHub...
      </Button>
    );
  }
  
  // Show connected state if connection exists
  if (connection) {
    return (
      <Button variant="outline" className="gap-2" disabled>
        <Check className="h-4 w-4 text-green-600" />
        GitHub Connected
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
