import { useRef } from "react";
import { Search, Settings, Upload, FileCheck, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useNavigate } from "react-router-dom";
import { useAppState } from "@/context/AppContext";

export function TopBar() {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const {
    actionPending,
    exportActiveProject,
    importProject,
    loading,
    searchQuery,
    setSearchQuery,
    validateActiveProject,
  } = useAppState();

  return (
    <header className="h-12 min-h-[48px] flex items-center gap-2 px-4 border-b border-border bg-surface">
      <div className="flex items-center gap-1">
        <input
          ref={fileInputRef}
          type="file"
          accept=".zip,application/zip"
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) {
              void importProject(file);
            }
            event.target.value = "";
          }}
        />
        <Button
          variant="ghost"
          size="sm"
          className="h-8 text-xs gap-1.5 text-muted-foreground hover:text-foreground"
          title="Import a STODO project zip"
          disabled={actionPending !== null}
          onClick={() => fileInputRef.current?.click()}
        >
          <Upload className="h-3.5 w-3.5" />
          {actionPending === "import" ? "Importing..." : "Import"}
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="h-8 text-xs gap-1.5 text-muted-foreground hover:text-foreground"
          title="Regenerate review report"
          disabled={actionPending !== null || loading}
          onClick={() => void validateActiveProject()}
        >
          <FileCheck className="h-3.5 w-3.5" />
          {actionPending === "validate" ? "Validating..." : "Validate"}
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="h-8 text-xs gap-1.5 text-muted-foreground hover:text-foreground"
          title="Export the current audit bundle"
          disabled={actionPending !== null || loading}
          onClick={() => void exportActiveProject()}
        >
          <Download className="h-3.5 w-3.5" />
          {actionPending === "export" ? "Exporting..." : "Export"}
        </Button>
      </div>

      <div className="flex-1 max-w-md ml-4">
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <Input
            placeholder="Search steps and sources..."
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            className="h-8 pl-8 text-xs bg-surface-sunken border-border"
          />
        </div>
      </div>

      <div className="flex-1" />

      <Button
        variant="ghost"
        size="sm"
        className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground"
        onClick={() => navigate("/settings")}
      >
        <Settings className="h-4 w-4" />
      </Button>
    </header>
  );
}
