import type { Metadata } from "next";
import { Outfit, Inter, Noto_Nastaliq_Urdu } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/Providers";

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-outfit",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
});

const notoNastaliq = Noto_Nastaliq_Urdu({
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-nastaliq",
});

export const metadata: Metadata = {
  title: "Waseem Akram, PhD — Assistant Professor & Smart Materials Researcher",
  description:
    "Academic portfolio and course portal (LMS) of Dr. Waseem Akram — Assistant Professor & Chairman, Department of Mechanical Engineering Technology, University of Technology, Nowshera.",
  keywords: [
    "Waseem Akram",
    "Mechanical Engineering",
    "Smart Materials",
    "Piezoelectric Sensors",
    "Surface Engineering",
    "Corrosion Engineering",
    "University of Technology Nowshera",
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${outfit.variable} ${inter.variable} ${notoNastaliq.variable} dark`}
      suppressHydrationWarning
    >
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=block"
          rel="stylesheet"
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var theme = localStorage.getItem('theme') || 'system';
                  var resolved = theme;
                  if (theme === 'system') {
                    resolved = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
                  }
                  document.documentElement.classList.remove('dark', 'light');
                  document.documentElement.classList.add(resolved);
                } catch (e) {}
              })();
            `,
          }}
        />
      </head>
      <body className="min-h-screen bg-background text-on-background antialiased overflow-x-hidden rtl:font-nastaleeq">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
