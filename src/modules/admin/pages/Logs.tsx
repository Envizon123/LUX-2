import { useState } from "react";
import { useClinic } from "@/store/clinicStore";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";

type Filter = "All" | "Claims only" | "Payments only";

export default function Logs() {
  const logs = useClinic((s) => s.logs);
  const [filter, setFilter] = useState<Filter>("All");

  const visible = logs.filter((log) => {
    if (filter === "All") return true;
    if (filter === "Claims only") return log.type.startsWith("CLAIM_");
    return log.type.startsWith("PAYMENT_");
  });

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Audit Logs</h1>
          <p className="text-sm text-muted-foreground mt-1">Structured compliance events for claims, billing and payment activity</p>
        </div>
        <div className="flex gap-1.5 flex-wrap">
          {(["All", "Claims only", "Payments only"] as Filter[]).map((item) => (
            <Button key={item} size="sm" variant={filter === item ? "default" : "outline"} onClick={() => setFilter(item)}>
              {item}
            </Button>
          ))}
        </div>
      </div>

      <div className="soft-card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted/30 text-xs uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="text-left px-4 py-3">Timestamp</th>
              <th className="text-left px-4 py-3">Action</th>
              <th className="text-left px-4 py-3">Claim / Bill</th>
              <th className="text-left px-4 py-3">Message</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((log) => (
              <tr key={log.id} className="border-b last:border-0 hover:bg-muted/20">
                <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">
                  {format(new Date(log.timestamp), "dd MMM yyyy HH:mm:ss")}
                </td>
                <td className="px-4 py-3">
                  <span className={`pill ${toneFor(log.type)}`}>{log.type}</span>
                </td>
                <td className="px-4 py-3">
                  <div className="space-y-0.5 font-mono text-xs">
                    <div>{log.claimId ? `claim: ${log.claimId}` : "claim: -"}</div>
                    <div className="text-muted-foreground">{log.billId ? `bill: ${log.billId}` : "bill: -"}</div>
                  </div>
                </td>
                <td className="px-4 py-3">{log.message}</td>
              </tr>
            ))}
            {visible.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-10 text-center text-sm text-muted-foreground">No logs match this filter.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function toneFor(type: string) {
  if (type.includes("REJECTED")) return "bg-destructive/10 text-destructive";
  if (type.includes("APPROVED") || type.includes("PAYMENT")) return "bg-success/10 text-success";
  if (type.includes("PENDING") || type.includes("SUBMITTED") || type.includes("SENT")) return "bg-warning/10 text-warning";
  if (type.startsWith("CLAIM_")) return "bg-primary-soft text-primary";
  return "bg-muted text-muted-foreground";
}
