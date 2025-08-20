import Sidebar from "./Sidebar";
import TopHeader from "./TopHeader";

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  return (
    <div className="min-h-screen flex bg-background">
      <Sidebar />
      <main className="flex-1 lg:ml-64">
        <TopHeader />
        <div className="p-6">
          {children}
        </div>
      </main>
    </div>
  );
}
