import * as React from 'react';
import Header from './header';

interface LayoutProps {
  pathname: string;
  children: React.ReactNode;
}

const Layout = ({ pathname, children }: LayoutProps) => (
  <div className="min-h-screen overflow-x-hidden">
    <Header pathname={pathname} />
    {children}
  </div>
);

export default Layout;
