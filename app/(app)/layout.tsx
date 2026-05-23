import { Sidebar } from "@/components/app/Sidebar";

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen w-full bg-background text-text-primary">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 relative">{children}</div>
    </div>
  );
}
