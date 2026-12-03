import * as React from 'react';
import Header from './header';
import Footer from './footer';

interface LayoutProps {
  pathname: string;
  children: React.ReactNode;
}

const Layout = ({ pathname, children }: LayoutProps) => (
  <div
    className={`flex flex-col overflow-x-clip ${pathname === '/' ? 'h-dvh min-h-[560px]' : 'min-h-screen'}`}
  >
    <Header pathname={pathname} />
    <div className="flex min-h-0 flex-1 flex-col">{children}</div>
    <Footer />
  </div>
);

export default Layout;
