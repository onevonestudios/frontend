export default function OverlayLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className="min-h-0 bg-transparent">{children}</div>;
}
