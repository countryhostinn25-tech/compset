import './globals.css';

export const metadata = {
  title: 'Country Host Inn — Compset Intelligence',
  description: 'Competitive set dashboard for Country Host Inn, Franklin VA',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
