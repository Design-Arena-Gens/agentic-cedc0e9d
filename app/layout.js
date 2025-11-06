export const metadata = {
  title: "YouTube SEO Generator",
  description: "Analyze channels and generate SEO titles, descriptions, and hashtags"
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: 'system-ui, -apple-system, Segoe UI, Roboto, Ubuntu, Cantarell, Noto Sans, Helvetica, Arial, sans-serif', background: '#0b0f19', color: '#fff', margin: 0 }}>
        <div style={{ maxWidth: 980, margin: '0 auto', padding: '24px' }}>
          {children}
        </div>
      </body>
    </html>
  );
}
