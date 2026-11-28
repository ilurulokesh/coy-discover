import './globals.css';

export const metadata = {
  title: 'Coy · Discover',
  description: 'Swipe-based discovery where likes stay secret until they are mutual.',
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
