import { AppLayout } from "@/components/layout/AppLayout";
import { useAppState } from "@/context/AppContext";
import { AlertTriangle } from "lucide-react";

export default function ToolsView() {
  const { ipPlan } = useAppState();

  if (!ipPlan) {
    return (
      <AppLayout>
        <div className="max-w-3xl mx-auto px-6 py-12">
          <h1 className="text-base font-semibold text-foreground">Tools</h1>
          <p className="mt-3 text-sm text-muted-foreground">
            This project has no tool artifacts.
          </p>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto px-6 py-6 space-y-6">
        <h1 className="text-base font-semibold text-foreground">Tools</h1>

        <div className="border border-border rounded bg-surface">
          <div className="px-4 py-3 border-b border-border">
            <h2 className="text-sm font-semibold text-foreground">{ipPlan.title}</h2>
          </div>

          <div className="p-4 space-y-5">
            <div className="grid grid-cols-2 gap-3 text-sm">
              <MetaField label="Subnet" value={ipPlan.subnet} />
              <MetaField label="Gateway" value={ipPlan.gateway} />
              <MetaField label="DNS Servers" value={ipPlan.dnsServers.join(", ")} />
              {ipPlan.dhcpRange && (
                <MetaField label="DHCP Range" value={`${ipPlan.dhcpRange.start} – ${ipPlan.dhcpRange.end}`} />
              )}
            </div>

            <div>
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                Static Assignments
              </h3>
              <table className="w-full text-sm border border-border rounded overflow-hidden">
                <thead>
                  <tr className="bg-muted/50 text-left">
                    <th className="px-3 py-1.5 text-[11px] font-semibold uppercase text-muted-foreground">Name</th>
                    <th className="px-3 py-1.5 text-[11px] font-semibold uppercase text-muted-foreground">IP</th>
                    <th className="px-3 py-1.5 text-[11px] font-semibold uppercase text-muted-foreground">Role</th>
                    <th className="px-3 py-1.5 text-[11px] font-semibold uppercase text-muted-foreground">FQDN</th>
                  </tr>
                </thead>
                <tbody>
                  {ipPlan.staticAssignments.map((assignment) => (
                    <tr key={assignment.ip} className="border-t border-border hover:bg-muted/20">
                      <td className="px-3 py-1.5 font-medium text-foreground">{assignment.name}</td>
                      <td className="px-3 py-1.5 font-mono text-xs text-foreground">{assignment.ip}</td>
                      <td className="px-3 py-1.5 text-muted-foreground">{assignment.role ?? "—"}</td>
                      <td className="px-3 py-1.5 font-mono text-xs text-muted-foreground">{assignment.fqdn ?? "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div>
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                Reservations
              </h3>
              <table className="w-full text-sm border border-border rounded overflow-hidden">
                <thead>
                  <tr className="bg-muted/50 text-left">
                    <th className="px-3 py-1.5 text-[11px] font-semibold uppercase text-muted-foreground">Name</th>
                    <th className="px-3 py-1.5 text-[11px] font-semibold uppercase text-muted-foreground">IP</th>
                    <th className="px-3 py-1.5 text-[11px] font-semibold uppercase text-muted-foreground">MAC</th>
                    <th className="px-3 py-1.5 text-[11px] font-semibold uppercase text-muted-foreground">Purpose</th>
                  </tr>
                </thead>
                <tbody>
                  {ipPlan.reservations.map((reservation) => (
                    <tr key={reservation.ip} className="border-t border-border hover:bg-muted/20">
                      <td className="px-3 py-1.5 font-medium text-foreground">{reservation.name}</td>
                      <td className="px-3 py-1.5 font-mono text-xs text-foreground">{reservation.ip}</td>
                      <td className="px-3 py-1.5 font-mono text-xs text-muted-foreground">{reservation.mac ?? "—"}</td>
                      <td className="px-3 py-1.5 text-muted-foreground">{reservation.purpose ?? "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {ipPlan.conflicts.length > 0 && (
              <div>
                <h3 className="text-[11px] font-semibold uppercase tracking-wider text-status-blocked mb-2">
                  Conflicts
                </h3>
                {ipPlan.conflicts.map((conflict, index) => (
                  <div key={index} className="flex items-start gap-2 text-sm p-2 rounded bg-status-blocked/5 border border-status-blocked/20 mb-1">
                    <AlertTriangle className="h-4 w-4 text-status-blocked shrink-0 mt-0.5" />
                    <span className="text-foreground">{conflict}</span>
                  </div>
                ))}
              </div>
            )}

            {ipPlan.notes.length > 0 && (
              <div>
                <h3 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                  Notes
                </h3>
                <ul className="text-sm text-muted-foreground space-y-1">
                  {ipPlan.notes.map((note, index) => (
                    <li key={index}>• {note}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

function MetaField({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-[11px] font-semibold uppercase text-muted-foreground">{label}</div>
      <div className="font-mono text-sm text-foreground">{value}</div>
    </div>
  );
}
