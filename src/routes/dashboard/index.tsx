import { useEffect, useState } from "react";

import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { api } from "convex/_generated/api";
import { useConvexAuth, useMutation, useQuery } from "convex/react";
import { Calendar, Settings, Sparkles } from "lucide-react";
import { toast } from "sonner";

import { RepositorySelectionModal } from "~/components/github/RepositorySelectionModal";
import { GitHubConnectionStatus } from "~/components/github/GitHubConnectionStatus";
import { DisconnectDialog } from "~/components/github/DisconnectDialog";
import { DashboardSidebar } from "~/components/dashboard/DashboardSidebar";
import { BlogTable } from "~/components/dashboard/BlogTable";
import { EditorPanel } from "~/components/dashboard/EditorPanel";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";

export const Route = createFileRoute("/dashboard/")({
  beforeLoad: ({ context }) => {
    // Require authentication
    if (!context.userId) {
      throw redirect({ to: "/login" });
    }
  },
  component: DashboardPage,
});

function DashboardPage() {
  const saveConnection = useMutation(api.mutations.github.saveConnection);
  const connection = useQuery(api.queries.github.getConnection);
  const [showRepoModal, setShowRepoModal] = useState(false);
  const [showDisconnect, setShowDisconnect] = useState(false);
  const { isAuthenticated, isLoading } = useConvexAuth();

  // Handle post-OAuth redirect flow with a slight delay to allow backend token processing
  useEffect(() => {
    if (isLoading || !isAuthenticated) return;

    const params = new URLSearchParams(window.location.search);
    const githubConnected = params.get("github-connected");
    const oauthError = params.get("error");

    // Handle OAuth cancellation
    if (oauthError === "access_denied") {
      window.history.replaceState({}, "", "/dashboard");
      toast.error("GitHub authorization was cancelled.");
      return;
    }

    if (githubConnected === "true") {
      // Clear URL parameter
      window.history.replaceState({}, "", "/dashboard");

      // Delay to let Better Auth finish processing the token
      const timer = window.setTimeout(() => {
        void (async () => {
          try {
            const result = await saveConnection({});
            if (result.isNew) {
              toast.success("GitHub connected successfully! Now select a repository.");
              setShowRepoModal(true);
            } else {
              toast.success("GitHub reconnected successfully!");
            }
          } catch (err) {
            console.error("Failed to save GitHub connection:", err);
            toast.error("Failed to save connection. Please try again.");
          }
        })();
      }, 500);

      return () => {
        window.clearTimeout(timer);
      };
    }
  }, [isAuthenticated, isLoading, saveConnection]);

  useEffect(() => {
    // Handle existing but incomplete connections (no repo set yet)
    if (isLoading || !isAuthenticated || connection === undefined) return;

    if (connection && (!connection.repoOwner || connection.repoOwner === "")) {
      setShowRepoModal(true);
    } else {
      setShowRepoModal(false);
    }
  }, [connection, isAuthenticated, isLoading]);
  
  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-gray-50">
      {/* Header */}
      <div className="border-b bg-white">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
              <p className="mt-1 text-sm text-gray-600">Welcome back! Manage your blogs and content here.</p>
            </div>
            <Link to="/dashboard/settings">
              <Button variant="outline" size="sm">
                <Settings className="mr-2 h-4 w-4" />
                Settings
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-4">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <DashboardSidebar />
          </div>

          {/* Main Content Area */}
          <div className="space-y-8 lg:col-span-3">
            {/* Quick Action Cards */}
            <div className="grid gap-4 sm:grid-cols-2">
              <Card className="border-l-4 border-l-green-600 hover:shadow-md transition">
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center text-base">
                    <Sparkles className="mr-2 h-5 w-5 text-green-600" />
                    Generate Blog
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="mb-4 text-sm text-gray-600">Create a new AI-powered blog post</p>
                  <Link to="/dashboard/generate">
                    <Button className="w-full bg-green-600 hover:bg-green-700">
                      Start Generating
                    </Button>
                  </Link>
                </CardContent>
              </Card>

              <Card className="border-l-4 border-l-blue-600 hover:shadow-md transition">
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center text-base">
                    <Calendar className="mr-2 h-5 w-5 text-blue-600" />
                    Calendar
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="mb-4 text-sm text-gray-600">Schedule and manage publishing</p>
                  <Link to="/dashboard/calendar">
                    <Button variant="outline" className="w-full">
                      View Calendar
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            </div>

            {/* GitHub Status - Compact */}
            <div className="rounded-lg border border-gray-200 bg-white p-4">
              <GitHubConnectionStatus
                onChangeRepo={() => setShowRepoModal(true)}
                onDisconnect={() => setShowDisconnect(true)}
              />
            </div>

            {/* Recent Blogs */}
            <BlogTable
              title="Recent Blogs"
              blogs={[]}
              emptyLabel="No blogs yet. Start by generating a new blog!"
            />

            {/* Editor Quick Link */}
            <EditorPanel
              title="Edit & Refine"
              description="Open the TipTap editor to fine-tune your blog content, adjust formatting, and optimize for SEO."
            />
          </div>
        </div>
      </div>

      {/* Modals */}
      <DisconnectDialog
        open={showDisconnect}
        onClose={() => setShowDisconnect(false)}
        onDisconnected={() => {
          setShowRepoModal(false);
        }}
      />
      <RepositorySelectionModal
        open={showRepoModal}
        onComplete={() => setShowRepoModal(false)}
      />
    </div>
  );
}
