import "./globals.css";
import Nav from "@/components/Nav";

export const metadata = {
  title: "ConstructionOS",
  description: "One platform for dealers, contractors, architects, material prices, and everything construction needs.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="font-body">
        <Nav />
        <div className="max-w-4xl mx-auto px-4 py-6 pb-24">{children}</div>
      </body>
    </html>
  );
}
