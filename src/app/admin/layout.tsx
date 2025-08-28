"use client";

import type React from "react";

interface AdminNoSidebarLayoutProps {
  children: React.ReactNode;
}

export default function AdminNoSidebarLayout({ children }: AdminNoSidebarLayoutProps) {
  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      {/* Main content */}
      <main className="flex-1 p-8 bg-gray-50">{children}</main>
    </div>
  );
}
