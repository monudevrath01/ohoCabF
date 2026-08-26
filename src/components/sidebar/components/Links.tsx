/* eslint-disable */
import React from 'react';
import { useCallback } from 'react';
import { usePathname } from 'next/navigation';
import NavLink from 'components/link/NavLink';
import DashIcon from 'components/icons/DashIcon';

export const SidebarLinks = (props: { routes: RoutesType[] }): JSX.Element => {
  const pathname = usePathname();
  const { routes } = props;

  const activeRoute = useCallback(
    (routeName: string) => {
      return pathname?.includes(routeName);
    },
    [pathname],
  );

  const createLinks = (routes: RoutesType[]) => {
    return routes.map((route, index) => {
      if (route.layout === '/admin') {
        const isActive = activeRoute(route.path);
        return (
          <NavLink key={index} href={route.layout + '/' + route.path}>
            <div className="relative mb-1 flex hover:cursor-pointer">
              <li
                className="my-[2px] flex cursor-pointer items-center px-4 py-2.5 mx-3 rounded-xl transition-all duration-200 w-full"
                style={{
                  backgroundColor: isActive ? '#1AC96D' : 'transparent',
                }}
              >
                <span
                  className={`${
                    isActive ? 'text-white' : 'text-gray-400'
                  }`}
                >
                  {route.icon ? route.icon : <DashIcon />}
                </span>
                <p
                  className={`leading-none ml-3 text-sm ${
                    isActive
                      ? 'font-semibold text-white'
                      : 'font-medium text-gray-300 hover:text-white'
                  }`}
                >
                  {route.name}
                </p>
              </li>
            </div>
          </NavLink>
        );
      }
    });
  };
  return <>{createLinks(routes)}</>;
};

export default SidebarLinks;
