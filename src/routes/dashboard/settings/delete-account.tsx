import { createFileRoute, redirect } from "@tanstack/react-router";
import { DeleteAccountForm } from "~/components/settings/DeleteAccountForm";
import { Card, CardHeader, CardTitle, CardContent } from "~/components/ui/card";
import { AlertTriangle } from "lucide-react";

export const Route = createFileRoute("/dashboard/settings/delete-account")({
  beforeLoad: async ({ context }) => {
    const user = await context.convexAuthState;
    if (!user) {
      throw redirect({
        to: "/login",
        search: {
          redirect: "/dashboard/settings/delete-account",
        },
      });
    }
  },
  component: DeleteAccountPage,
});

function DeleteAccountPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto py-8 px-4 max-w-2xl">
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-red-600">Delete Account</h1>
            <p className="text-gray-600 mt-2">
              This action is permanent and cannot be undone
            </p>
          </div>

          {/* Warning Card */}
          <Card className="border-red-200 bg-red-50">
            <CardHeader>
              <CardTitle className="text-red-600 flex items-center gap-2">
                <AlertTriangle className="h-5 w-5" />
                Warning: Permanent Data Deletion
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm mb-4 text-gray-700">
                Deleting your account will permanently remove:
              </p>
              <ul className="text-sm space-y-2 list-disc list-inside text-gray-700">
                <li>Your user profile and account credentials</li>
                <li>All blog drafts, scheduled posts, and published content</li>
                <li>GitHub repository connections and access tokens</li>
                <li>Blog generation progress and history</li>
                <li>Subscription and usage records</li>
              </ul>
              <p className="text-sm mt-4 font-semibold text-red-600">
                This action cannot be reversed. All data will be permanently
                deleted.
              </p>
            </CardContent>
          </Card>

          <DeleteAccountForm />
        </div>
      </div>
    </div>
  );
}
