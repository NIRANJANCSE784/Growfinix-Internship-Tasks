import "./globals.css";

export const metadata = {
  title: "Growfinix Estates | Dynamic Real Estate Listings",
  description: "Next.js + Node.js + Cloudinary/AWS S3 Real Estate Listing Platform",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-slate-950 text-slate-100 antialiased">{children}</body>
    </html>
  );
}
