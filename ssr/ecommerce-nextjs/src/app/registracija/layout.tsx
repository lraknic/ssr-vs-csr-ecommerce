import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Registracija',
  description: 'Stvorite novi korisnički račun.',
};

export default function LoginLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}