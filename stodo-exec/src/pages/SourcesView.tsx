import { AppLayout } from "@/components/layout/AppLayout";
import { FileText, Image, File, FileType } from "lucide-react";
import type { SourceItem } from "@/types/contracts";
import { useAppState } from "@/context/AppContext";

const iconMap: Record<string, React.ReactNode> = {
  pdf: <FileText className="h-4 w-4 text-status-blocked" />,
  image: <Image className="h-4 w-4 text-status-in-progress" />,
  markdown: <FileType className="h-4 w-4 text-status-done" />,
  text: <File className="h-4 w-4 text-muted-foreground" />,
};

export default function SourcesView() {
  const { searchQuery, sourceManifest } = useAppState();
  const query = searchQuery.trim().toLowerCase();
  const items = sourceManifest.items.filter((item) => {
    if (!query) return true;
    return [item.fileName, item.sourceId, item.path, item.extractedTextPath]
      .filter(Boolean)
      .some((value) => value!.toLowerCase().includes(query));
  });

  return (
    <AppLayout>
      <div className="max-w-3xl mx-auto px-6 py-6">
        <h1 className="text-base font-semibold text-foreground mb-4">Sources</h1>
        <div className="border border-border rounded bg-surface">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left">
                <th className="px-3 py-2 text-[11px] font-semibold uppercase text-muted-foreground">File</th>
                <th className="px-3 py-2 text-[11px] font-semibold uppercase text-muted-foreground">Type</th>
                <th className="px-3 py-2 text-[11px] font-semibold uppercase text-muted-foreground">Used</th>
                <th className="px-3 py-2 text-[11px] font-semibold uppercase text-muted-foreground">SHA256</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <SourceRow key={item.sourceId} item={item} />
              ))}
            </tbody>
          </table>
        </div>
        {items.length === 0 && (
          <div className="text-center py-12 text-sm text-muted-foreground">
            No sources match the current query.
          </div>
        )}
      </div>
    </AppLayout>
  );
}

function SourceRow({ item }: { item: SourceItem }) {
  return (
    <tr className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
      <td className="px-3 py-2.5 flex items-center gap-2">
        {iconMap[item.fileType] ?? <File className="h-4 w-4 text-muted-foreground" />}
        <span className="text-foreground font-medium">{item.fileName}</span>
      </td>
      <td className="px-3 py-2.5 text-muted-foreground text-xs uppercase">{item.fileType}</td>
      <td className="px-3 py-2.5">
        {item.usedInPlan ? (
          <span className="text-xs text-status-done font-medium">Yes</span>
        ) : (
          <span className="text-xs text-muted-foreground">No</span>
        )}
      </td>
      <td className="px-3 py-2.5 text-xs font-mono text-muted-foreground truncate max-w-[120px]">
        {item.sha256 ?? "—"}
      </td>
    </tr>
  );
}
