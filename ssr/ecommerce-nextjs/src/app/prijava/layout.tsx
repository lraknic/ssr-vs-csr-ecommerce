import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Prijava',
  description: 'Prijavite se na svoj TechStore račun.',
};

export default function LoginLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}