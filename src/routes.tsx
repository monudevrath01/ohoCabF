import React from 'react';

import {
  MdHome,
  MdRoute,
  MdVerifiedUser,
  MdPeople,
  MdDirectionsCar,
  MdBookOnline,
  MdLocalShipping,
  MdSecurity,
  MdFlag,
  MdSupportAgent,
  MdNotifications,
  MdAssessment,
  MdSettings,
  MdArticle,
} from 'react-icons/md';

const routes = [
  {
    name: 'Operations Dashboard',
    layout: '/admin',
    path: 'default',
    icon: <MdHome className="h-6 w-6" />,
  },
  {
    name: 'Route Analytics',
    layout: '/admin',
    path: 'Route_Analytics',
    icon: <MdRoute className="h-6 w-6" />,
  },
  {
    name: 'Verification',
    layout: '/admin',
    path: 'verification',
    icon: <MdVerifiedUser className="h-6 w-6" />,
  },
  {
    name: 'Users',
    layout: '/admin',
    path: 'users',
    icon: <MdPeople className="h-6 w-6" />,
  },
  {
    name: 'Rides',
    layout: '/admin',
    path: 'rides',
    icon: <MdDirectionsCar className="h-6 w-6" />,
  },
  {
    name: 'Bookings',
    layout: '/admin',
    path: 'bookings',
    icon: <MdBookOnline className="h-6 w-6" />,
  },
  {
    name: 'Parcels',
    layout: '/admin',
    path: 'parcels',
    icon: <MdLocalShipping className="h-6 w-6" />,
  },
  {
    name: 'Safety & SOS',
    layout: '/admin',
    path: 'safety',
    icon: <MdSecurity className="h-6 w-6" />,
  },
  {
    name: 'Moderation',
    layout: '/admin',
    path: 'moderation',
    icon: <MdFlag className="h-6 w-6" />,
  },
  {
    name: 'Support',
    layout: '/admin',
    path: 'support',
    icon: <MdSupportAgent className="h-6 w-6" />,
  },
  {
    name: 'Notifications',
    layout: '/admin',
    path: 'notifications',
    icon: <MdNotifications className="h-6 w-6" />,
  },
  {
    name: 'Reports',
    layout: '/admin',
    path: 'reports',
    icon: <MdAssessment className="h-6 w-6" />,
  },
  {
    name: 'Settings',
    layout: '/admin',
    path: 'settings',
    icon: <MdSettings className="h-6 w-6" />,
  },
  {
    name: 'Content (CMS)',
    layout: '/admin',
    path: 'content',
    icon: <MdArticle className="h-6 w-6" />,
  },
  {
    name: 'Sign In',
    layout: '/auth',
    path: 'sign-in',
    icon: <MdSettings className="h-6 w-6" />,
  },
];

export default routes;
