import type { ReactNode } from "react";
import { AppSidebar } from "./AppSidebar";
import { TopBar } from "./TopBar";

interface AppLayoutProps {
  children: ReactNode;
  inspector?: ReactNode;
}

export function AppLayout({ children, inspector }: AppLayoutProps) {
  return (
    <div className="h-screen flex overflow-hidden bg-background">
      <AppSidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <TopBar />
        <div className="flex-1 flex min-h-0">
          <main className="flex-1 overflow-auto min-w-0">
            {children}
          </main>
          {inspector && (
            <aside className="w-72 min-w-[288px] border-l border-inspector-border bg-inspector overflow-auto">
              {inspector}
            </aside>
          )}
        </div>
      </div>
    </div>
  );
}
