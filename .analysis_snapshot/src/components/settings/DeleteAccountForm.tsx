import { useState } from "react";
import { useAction } from "convex/react";
import { api } from "convex/_generated/api";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter,
} from "~/components/ui/card";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "~/components/ui/alert-dialog";
import { Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useNavigate } from "@tanstack/react-router";

export function DeleteAccountForm() {
  const navigate = useNavigate();
  const [confirmationPhrase, setConfirmationPhrase] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);

  const deleteAccount = useAction(api.users.deleteAccount);

  const handleDelete = async () => {
    setLoading(true);

    try {
      await deleteAccount({
        currentPassword,
        confirmationPhrase,
      });

      // Success - show farewell message
      toast.success("Your account has been deleted. We're sorry to see you go.");

      // Clear form and close dialog
      setConfirmationPhrase("");
      setCurrentPassword("");
      setOpen(false);

      // Redirect to homepage after brief delay
      setTimeout(() => {
        window.location.href = "/";
      }, 2000);
    } catch (error: any) {
      setLoading(false);

      if (error.message?.includes("password")) {
        toast.error("Current password is incorrect");
      } else if (error.message?.includes("confirmation")) {
        toast.error('Please type exactly "DELETE MY ACCOUNT"');
      } else {
        toast.error(error.message || "Failed to delete account");
      }
    }
  };

  const isFormValid =
    confirmationPhrase === "DELETE MY ACCOUNT" && currentPassword.length > 0;

  return (
    <Card className="border-red-200">
      <CardHeader>
        <CardTitle className="text-red-600">Confirm Account Deletion</CardTitle>
      </CardHeader>
      <CardContent>
        <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
          <div className="space-y-2">
            <Label htmlFor="confirmationPhrase">
              Type <strong className="font-mono">DELETE MY ACCOUNT</strong> to
              confirm
            </Label>
            <Input
              id="confirmationPhrase"
              type="text"
              value={confirmationPhrase}
              onChange={(e) => setConfirmationPhrase(e.target.value)}
              placeholder="DELETE MY ACCOUNT"
              className="font-mono"
              disabled={loading}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="currentPassword">
              Enter your password to confirm
            </Label>
            <Input
              id="currentPassword"
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Current password"
              disabled={loading}
            />
          </div>
        </form>
      </CardContent>
      <CardFooter className="flex justify-between">
        <Button
          variant="outline"
          onClick={() => navigate({ to: "/dashboard/settings" })}
          disabled={loading}
        >
          Cancel
        </Button>

        <AlertDialog open={open} onOpenChange={setOpen}>
          <AlertDialogTrigger asChild>
            <Button variant="destructive" disabled={!isFormValid || loading}>
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                <>
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete My Account
                </>
              )}
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone. This will permanently delete your
                account and remove all your data from our servers, including:
                <ul className="list-disc list-inside mt-2 space-y-1">
                  <li>All blog drafts and published posts</li>
                  <li>GitHub repository connections</li>
                  <li>Generation history and progress</li>
                  <li>Subscription and usage records</li>
                </ul>
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={loading}>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={handleDelete}
                disabled={loading}
                className="bg-red-600 hover:bg-red-700"
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Deleting...
                  </>
                ) : (
                  "Yes, delete my account"
                )}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </CardFooter>
    </Card>
  );
}
