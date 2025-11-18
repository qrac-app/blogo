import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { Button } from "~/components/ui/button";

type Props = {
  title?: string;
  description?: string;
};

export function EditorPanel({
  title = "Editor",
  description = "Open TipTap editor for the selected blog.",
}: Props) {
  return (
    <Card className="border shadow-sm">
      <CardHeader>
        <CardTitle className="text-base">{title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-sm text-slate-600">{description}</p>
        <Button asChild>
          <a href="/dashboard/drafts">Open editor</a>
        </Button>
      </CardContent>
    </Card>
  );
}
