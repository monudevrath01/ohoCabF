const Footer = () => {
  return (
    <div className="flex w-full flex-col items-center justify-between px-1 pb-8 pt-3 lg:px-8 xl:flex-row">
      <p className="mb-4 text-center text-sm font-medium text-gray-600 sm:!mb-0 md:text-base">
        © {new Date().getFullYear()}{' '}
        <span className="font-bold" style={{ color: '#1AC96D' }}>Oho Cabs</span>{' '}
        — Admin
      </p>
      <div>
        <ul className="flex flex-wrap items-center gap-3 sm:flex-nowrap md:gap-6">
          <li>
            <a href="/admin/content" className="text-sm font-medium text-gray-500 hover:text-gray-700">
              Terms
            </a>
          </li>
          <li>
            <a href="/admin/content" className="text-sm font-medium text-gray-500 hover:text-gray-700">
              Privacy Policy
            </a>
          </li>
          <li>
            <a href="/admin/default" className="text-sm font-medium text-gray-500 hover:text-gray-700">
              Dashboard
            </a>
          </li>
          <li>
            <a href="/admin/reports" className="text-sm font-medium text-gray-500 hover:text-gray-700">
              Reports
            </a>
          </li>
        </ul>
      </div>
    </div>
  );
};

export default Footer;
