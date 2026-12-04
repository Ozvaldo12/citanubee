import type { Metadata } from "next";
import "./globals.css";
import { DemoProvider } from "@/components/providers/demo-provider";

export const metadata: Metadata = {
  title: { default: "CitaNube", template: "%s · CitaNube" },
  description: "Gestión inteligente de citas para barberías.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es">
      <body>
        <DemoProvider>{children}</DemoProvider>
      </body>
    </html>
  );
}
