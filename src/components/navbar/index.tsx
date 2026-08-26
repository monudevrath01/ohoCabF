'use client';
import React, { useEffect, useState } from 'react';
import Dropdown from 'components/dropdown';
import { FiAlignJustify, FiSearch, FiBell } from 'react-icons/fi';
import NavLink from 'components/link/NavLink';
import { RiMoonFill, RiSunFill } from 'react-icons/ri';
import { MdSecurity, MdCheckCircle } from 'react-icons/md';
import { getSosIncidents } from 'Api/Safety/page';

const Navbar = (props: {
  onOpenSidenav: () => void;
  brandText: string;
  secondary?: boolean | string;
  [x: string]: any;
}) => {
  const { onOpenSidenav, brandText } = props;
  const [darkmode, setDarkmode] = useState(false);
  const [adminEmail, setAdminEmail] = useState('admin@gmail.com');
  const [notifications, setNotifications] = useState<any[]>([]);
  const [openSosCount, setOpenSosCount] = useState(0);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      const isDark = document.documentElement.classList.contains('dark') || document.body.classList.contains('dark');
      setDarkmode(isDark);
    }
    if (typeof window !== 'undefined') {
      const savedEmail = localStorage.getItem('adminEmail');
      if (savedEmail) {
        setAdminEmail(savedEmail);
      }
    }
  }, []);

  useEffect(() => {
    const fetchHeaderNotifications = async () => {
      try {
        const response = await getSosIncidents({ limit: 5 });
        if (response && response.data) {
          setNotifications(response.data);
          setOpenSosCount(response.openCount || response.data.length || 0);
        }
      } catch (err) {
        console.warn('Could not fetch notifications for header bell dropdown');
      }
    };

    fetchHeaderNotifications();
    const interval = setInterval(fetchHeaderNotifications, 15000);
    return () => clearInterval(interval);
  }, []);

  const handleThemeToggle = () => {
    if (typeof document !== 'undefined') {
      if (darkmode) {
        document.documentElement.classList.remove('dark');
        document.body.classList.remove('dark');
        localStorage.setItem('theme', 'light');
        setDarkmode(false);
      } else {
        document.documentElement.classList.add('dark');
        document.body.classList.add('dark');
        localStorage.setItem('theme', 'dark');
        setDarkmode(true);
      }
    }
  };

  const getInitials = (email: string) => {
    if (!email) return 'SA';
    const prefix = email.split('@')[0];
    return prefix.slice(0, 2).toUpperCase();
  };

  const handleLogout = () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('adminToken');
      localStorage.removeItem('adminEmail');
    }
  };

  return (
    <nav className="sticky top-4 z-40 flex flex-row flex-wrap items-center justify-between rounded-xl bg-white/10 p-2 backdrop-blur-xl dark:bg-[#0b1437]/10">
      <div className="ml-[6px]">
        <p className="shrink text-[33px] capitalize text-navy-700 dark:text-white">
          <NavLink
            href="#"
            className="font-bold capitalize hover:text-navy-700 dark:hover:text-white"
          >
            {brandText}
          </NavLink>
        </p>
      </div>

      <div className="relative mt-[3px] flex h-[61px] w-[355px] flex-grow items-center justify-around gap-2 rounded-full bg-white px-2 py-2 shadow-xl shadow-shadow-500 dark:!bg-navy-800 dark:shadow-none md:w-[365px] md:flex-grow-0 md:gap-1 xl:w-[365px] xl:gap-2">
        <div className="flex h-full items-center rounded-full bg-lightPrimary text-navy-700 dark:bg-navy-900 dark:text-white xl:w-[225px]">
          <p className="pl-3 pr-2 text-xl">
            <FiSearch className="h-4 w-4 text-gray-400 dark:text-white" />
          </p>
          <input
            type="text"
            placeholder="Search users, rides, bool..."
            className="block h-full w-full rounded-full bg-lightPrimary text-sm font-medium text-navy-700 outline-none placeholder:!text-gray-400 dark:bg-navy-900 dark:text-white dark:placeholder:!text-white sm:w-fit"
          />
        </div>
        <span
          className="flex cursor-pointer text-xl text-gray-600 dark:text-white xl:hidden"
          onClick={onOpenSidenav}
        >
          <FiAlignJustify className="h-5 w-5" />
        </span>

        {/* Dynamic Notification Bell Icon with Real Database Alert Dot */}
        <Dropdown
          button={
            <div className="relative cursor-pointer text-gray-600 dark:text-[#A3AED0] p-2 rounded-full hover:bg-gray-100 dark:hover:bg-navy-700 transition-colors">
              <FiBell className="h-5 w-5" />
              {openSosCount > 0 && (
                <span className="absolute top-1.5 right-1.5 flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500" />
                </span>
              )}
            </div>
          }
          animation="origin-[65%_0%] md:origin-top-right transition-all duration-300 ease-in-out"
          classNames={'py-2 top-4 -left-[230px] md:-left-[440px] w-max'}
        >
          <div className="flex w-[350px] flex-col gap-2 rounded-[20px] bg-white p-4 shadow-xl dark:!bg-navy-700">
            <div className="flex items-center justify-between border-b pb-2 border-gray-100 dark:border-white/10">
              <p className="text-base font-bold text-navy-700 dark:text-white flex items-center gap-2">
                <FiBell className="h-4 w-4 text-[#E23B3B]" />
                Notifications & SOS Alerts
              </p>
              {openSosCount > 0 && (
                <span className="rounded-full bg-red-100 text-red-600 px-2 py-0.5 text-xs font-bold">
                  {openSosCount} Open
                </span>
              )}
            </div>

            {notifications.length === 0 ? (
              <div className="flex items-center gap-2 rounded-lg bg-green-50 p-3 text-xs font-semibold text-green-700 dark:bg-green-900/20 dark:text-green-300">
                <MdCheckCircle className="h-4 w-4 shrink-0 text-green-500" />
                <span>No active emergency SOS alerts.</span>
              </div>
            ) : (
              notifications.map((n, idx) => (
                <a
                  key={idx}
                  href="/admin/safety"
                  className={`flex items-center gap-2 rounded-lg p-2.5 text-xs font-semibold transition-colors ${
                    n.state === 'Open'
                      ? 'bg-red-50 text-red-600 hover:bg-red-100 dark:bg-red-900/20 dark:text-red-300'
                      : 'bg-gray-50 text-gray-700 hover:bg-gray-100 dark:bg-navy-800 dark:text-gray-300'
                  }`}
                >
                  <MdSecurity className={`h-4 w-4 shrink-0 ${n.state === 'Open' ? 'text-red-500' : 'text-gray-400'}`} />
                  <div className="flex-1 min-w-0">
                    <p className="truncate font-bold">{n.id}: {n.user}</p>
                    <p className="text-[10px] opacity-80 truncate">{n.trip}</p>
                  </div>
                </a>
              ))
            )}
          </div>
        </Dropdown>

        {/* 1-Click Dark/Light Theme Toggle */}
        <div
          className="cursor-pointer text-gray-600 p-2 rounded-full hover:bg-gray-100 dark:hover:bg-navy-700"
          onClick={handleThemeToggle}
          title={darkmode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          {darkmode ? (
            <RiSunFill className="h-4 w-4 text-amber-400" />
          ) : (
            <RiMoonFill className="h-4 w-4 text-gray-600 dark:text-white" />
          )}
        </div>

        {/* Profile Avatar */}
        <Dropdown
          button={
            <div className="flex h-10 w-10 items-center justify-center rounded-full text-white font-bold text-sm cursor-pointer" style={{ backgroundColor: '#1AC96D' }}>
              {getInitials(adminEmail)}
            </div>
          }
          classNames={'py-2 top-8 -left-[180px] w-max'}
        >
          <div className="flex h-36 w-56 flex-col justify-start rounded-[20px] bg-white bg-cover bg-no-repeat p-4 shadow-xl shadow-shadow-500 dark:!bg-navy-700 dark:shadow-none">
            <div className="mt-1 ml-2">
              <p className="text-sm font-bold text-navy-700 dark:text-white">Super Admin</p>
              <p className="text-xs font-semibold text-[#1AC96D]">{adminEmail}</p>
            </div>
            <div className="mt-3 h-px w-full bg-gray-200 dark:bg-white/20" />
            <div className="mt-3 flex flex-col font-medium">
              <a
                href="/auth/sign-in"
                onClick={handleLogout}
                className="text-sm font-medium text-red-500 hover:text-red-600 transition-colors"
              >
                Log Out
              </a>
            </div>
          </div>
        </Dropdown>
      </div>
    </nav>
  );
};

export default Navbar;
