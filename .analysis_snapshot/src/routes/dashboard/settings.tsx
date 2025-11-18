import { createFileRoute, redirect } from "@tanstack/react-router";
import { ProfileSettings } from "~/components/settings/ProfileSettings";
import { DomainSettings } from "~/components/settings/DomainSettings";

export const Route = createFileRoute("/dashboard/settings")({
  beforeLoad: ({ context }) => {
    // Require authentication
    if (!context.userId) {
      throw redirect({ to: "/login" });
    }
  },
  component: SettingsPage,
});

function SettingsPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto py-8 px-4 max-w-4xl">
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Account Settings</h1>
            <p className="text-gray-600 mt-2">
              Manage your profile information and preferences
            </p>
          </div>
          <ProfileSettings />
          <DomainSettings />
        </div>
      </div>
    </div>
  );
}
