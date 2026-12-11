/** The Sensual Kenya logo: dark lettering on light pages, silver lettering in dark mode. */
export function BrandLogo({ className = 'h-10' }: { className?: string }) {
  return (
    <>
      <img src="/brand/logo-header-light.png" alt="Sensual Kenya" className={`${className} w-auto dark:hidden`} />
      <img src="/brand/logo-header-dark.png" alt="Sensual Kenya" className={`${className} hidden w-auto dark:block`} />
    </>
  );
}
