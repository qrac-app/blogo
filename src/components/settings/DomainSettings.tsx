"use client";

import { useEffect, useState } from "react";

import { api } from "convex/_generated/api";
import { useMutation, useQuery } from "convex/react";
import { Globe2, Save } from "lucide-react";
import { toast } from "sonner";

import { Button } from "~/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "~/components/ui/card";
import { Input } from "~/components/ui/input";

const apiAny = api as any;

export function DomainSettings() {
  const connection = useQuery(apiAny.queries.github.getConnection, {});
  const updateDomain = useMutation(apiAny.mutations.github.updateCustomDomain);
  const [domain, setDomain] = useState("");

  useEffect(() => {
    if (connection?.customDomain) {
      setDomain(connection.customDomain);
    }
  }, [connection?.customDomain]);

  const defaultDomain = typeof window !== "undefined" ? window.location.origin : "";

  const handleSave = async () => {
    try {
      await updateDomain({ customDomain: domain });
      toast.success("Domain saved");
    } catch (error: any) {
      toast.error(error?.message ?? "Failed to save domain");
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Globe2 className="h-5 w-5" />
          Deployment Domain
        </CardTitle>
        <CardDescription>
          Override the live site domain for publish links. Default: {defaultDomain || "not set"}.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <label className="text-sm font-medium text-slate-700">
          Custom domain (https://example.com)
        </label>
        <Input
          value={domain}
          onChange={(e) => setDomain(e.target.value)}
          placeholder="https://your-site.com"
        />
        <div className="text-xs text-slate-500">
          Leave blank to use the detected provider domain (Netlify/Vercel/GitHub Pages).
        </div>
        <Button type="button" onClick={handleSave} className="gap-2">
          <Save className="h-4 w-4" />
          Save Domain
        </Button>
      </CardContent>
    </Card>
  );
}
