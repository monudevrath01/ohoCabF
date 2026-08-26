/* eslint-disable */
'use client';
import { HiX } from 'react-icons/hi';
import Links from './components/Links';
import { IRoute } from 'types/navigation';
import React from 'react';

function SidebarHorizon(props: { routes: IRoute[];[x: string]: any }) {
  const { open, setOpen, routes } = props;

  return (
    <div
      className={`sm:none duration-175 linear fixed top-0 bottom-0 left-0 !z-50 flex h-screen w-[280px] flex-col pb-10 shadow-2xl transition-all dark:text-white md:!z-50 lg:!z-50 xl:!z-0 ${open ? 'translate-x-0' : '-translate-x-full xl:translate-x-0'
        }`}
      style={{ backgroundColor: '#060D08', borderRight: '1px solid #1f3328' }}
    >
      {/* Close button (mobile) */}
      <span
        className="absolute right-4 top-4 block cursor-pointer xl:hidden text-gray-400 hover:text-white transition-colors"
        onClick={() => setOpen(false)}
      >
        <HiX />
      </span>

      {/* ── Clean Brand Car Logo ── */}
      <div className="flex items-center justify-center px-6 pt-6 pb-4 flex-shrink-0">
        <img
          src="/img/oho-car-logo.png"
          alt="OHO Logo"
          className="h-16 w-auto object-contain drop-shadow-lg transition-transform hover:scale-105 cursor-pointer"
        />
      </div>

      <div className="mx-5 mb-4 h-px flex-shrink-0" style={{ backgroundColor: '#1f3328' }} />

      {/* ── Scrollable Routes ── */}
      <ul className="flex-1 overflow-y-auto pt-1 pb-4 min-h-0 space-y-1">
        <Links routes={routes} />
      </ul>

      <div className="mx-5 my-3 h-px flex-shrink-0" style={{ backgroundColor: '#1f3328' }} />

      {/* ── Admin Info ── */}
      <div className="mx-4 flex-shrink-0">
        <div className="flex items-center gap-3 rounded-xl p-3" style={{ backgroundColor: '#111b14' }}>
          <div
            className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl text-xs font-bold text-white"
            style={{ backgroundColor: '#1AC96D' }}
          >
            SA
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-white truncate"> Admin</p>
            {/* <p className="text-[10px] text-gray-400 truncate">admin@ohocabs.in</p> */}
          </div>
          <div className="h-2 w-2 flex-shrink-0 rounded-full" style={{ backgroundColor: '#1AC96D' }} />
        </div>
      </div>
    </div>
  );
}

export default SidebarHorizon;
