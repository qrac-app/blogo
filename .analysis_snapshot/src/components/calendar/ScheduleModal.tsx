import { format } from "date-fns";
import { useEffect, useMemo, useState } from "react";

import { Button } from "~/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "~/components/ui/dialog";
import { Input } from "~/components/ui/input";
import { detectTimezone, formatTimezoneLabel, toUtcTimestamp } from "~/lib/timezone";

type Preset = { label: string; value: string };

const PRESETS: Preset[] = [
  { label: "9:00 AM", value: "09:00" },
  { label: "12:00 PM", value: "12:00" },
  { label: "5:00 PM", value: "17:00" },
];

type ScheduleModalProps = {
  open: boolean;
  initialDate?: Date;
  initialTime?: string;
  scheduledCountForDay?: number;
  onClose: () => void;
  onConfirm: (detail: { scheduledFor: number; localTime: string; timezone: string }) => void;
  timezone?: string;
};

export function ScheduleModal({
  open,
  initialDate,
  initialTime = "09:00",
  scheduledCountForDay = 0,
  onClose,
  onConfirm,
  timezone,
}: ScheduleModalProps) {
  const [dateValue, setDateValue] = useState<string>("");
  const [timeValue, setTimeValue] = useState<string>(initialTime);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (initialDate) {
      const iso = new Date(initialDate);
      iso.setMinutes(iso.getMinutes() - iso.getTimezoneOffset());
      setDateValue(iso.toISOString().slice(0, 10));
    }
  }, [initialDate]);

  useEffect(() => {
    if (initialTime) setTimeValue(initialTime);
  }, [initialTime]);

  const tz = timezone || detectTimezone().zone;
  const conflictWarning = useMemo(
    () => (scheduledCountForDay > 10 ? `Heavy day: ${scheduledCountForDay} already scheduled` : null),
    [scheduledCountForDay],
  );

  const validate = () => {
    setError(null);
    if (!dateValue) {
      setError("Select a date");
      return false;
    }
    if (!timeValue || !/^\d{2}:\d{2}$/.test(timeValue)) {
      setError("Enter a valid time");
      return false;
    }
    const [hours, minutes] = timeValue.split(":").map(Number);
    if (hours > 23 || minutes > 59) {
      setError("Time must be valid");
      return false;
    }
    const local = new Date(dateValue);
    local.setHours(hours, minutes, 0, 0);
    if (local.getTime() < Date.now()) {
      setError("Cannot schedule in the past");
      return false;
    }
    return true;
  };

  const handlePreset = (preset: Preset) => {
    setTimeValue(preset.value);
  };

  const handleConfirm = () => {
    if (!validate()) return;
    const [hours, minutes] = timeValue.split(":").map(Number);
    const local = new Date(dateValue);
    local.setHours(hours, minutes, 0, 0);
    const scheduledFor = toUtcTimestamp(local, tz);
    onConfirm({
      scheduledFor,
      localTime: format(local, "PPpp"),
      timezone: tz,
    });
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={(next) => (!next ? onClose() : undefined)}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Schedule blog</DialogTitle>
          <DialogDescription>
            {formatTimezoneLabel(tz)}. Pick date and time; defaults to morning (09:00).
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          <label className="block text-sm font-medium text-slate-800">
            Date
            <Input
              type="date"
              value={dateValue}
              min={new Date().toISOString().slice(0, 10)}
              onChange={(e) => setDateValue(e.target.value)}
              className="mt-1"
            />
          </label>
          <label className="block text-sm font-medium text-slate-800">
            Time
            <Input
              type="time"
              value={timeValue}
              onChange={(e) => setTimeValue(e.target.value)}
              step={300}
              className="mt-1"
            />
          </label>
          <div className="flex flex-wrap gap-2">
            {PRESETS.map((preset) => (
              <Button key={preset.value} type="button" variant="outline" size="sm" onClick={() => handlePreset(preset)}>
                {preset.label}
              </Button>
            ))}
          </div>
          {conflictWarning && (
            <div className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
              {conflictWarning}
            </div>
          )}
          {error && (
            <div className="rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800">
              {error}
            </div>
          )}
        </div>

        <DialogFooter className="gap-2">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleConfirm}>Confirm schedule</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
