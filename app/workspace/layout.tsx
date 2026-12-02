import { Suspense } from "react";
import { RouteProgress } from "@/components/workspace/route-progress";
import { WorkspaceSidebar } from "@/components/workspace/sidebar";

export default function WorkspaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen w-full flex-col bg-background text-foreground lg:flex-row">
      <Suspense fallback={null}>
        <RouteProgress />
      </Suspense>
      <WorkspaceSidebar />
      <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 sm:py-8 md:px-9">
        {children}
      </main>
    </div>
  );
}
