import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "~/components/ui/alert-dialog";
import { useMutation } from "convex/react";
import { api } from "convex/_generated/api";
import { toast } from "sonner";
import { useState } from "react";
import { Loader2 } from "lucide-react";

interface DisconnectDialogProps {
  open: boolean;
  onClose: () => void;
  onDisconnected?: () => void;
}

export function DisconnectDialog({ open, onClose, onDisconnected }: DisconnectDialogProps) {
  const [disconnecting, setDisconnecting] = useState(false);
  const disconnect = useMutation(api.mutations.github.disconnect as any);

  const handleDisconnect = async () => {
    setDisconnecting(true);
    try {
      await disconnect({});
      toast.success("GitHub disconnected successfully");
      onDisconnected?.();
      onClose();
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to disconnect.";
      toast.error(message);
    } finally {
      setDisconnecting(false);
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={onClose}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Disconnect GitHub Repository?</AlertDialogTitle>
          <AlertDialogDescription>
            This will remove your GitHub connection. Any scheduled publishes will pause until you
            reconnect.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
          <p>Are you sure you want to disconnect? Scheduled blogs will not publish until reconnected.</p>
        </div>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={disconnecting}>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={handleDisconnect} disabled={disconnecting} className="bg-destructive">
            {disconnecting ? (
              <span className="inline-flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                Disconnecting...
              </span>
            ) : (
              "Disconnect"
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
