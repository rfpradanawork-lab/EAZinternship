import "@fontsource-variable/inter/index.css";
import "@fontsource-variable/plus-jakarta-sans/index.css";
import "@fontsource/jetbrains-mono/latin-400.css";
import "./tokens.css";
export const metadata = {
  title: "EAZinternship | Asisten Logbook Klinis",
  description:
    "Ekstrak screenshot dan PDF E-MR, periksa SOAP, lalu salin setiap kolom UKP.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
