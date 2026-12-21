import "./globals.css";
export const metadata = {
  title: "Study Web",
  description: "Thư viện trắc nghiệm cá nhân",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <body>{children}</body>
    </html>
  );
}
