import { useApp } from '../context/AppContext';

export function Footer() {
  const { navigate, platformSettings } = useApp();

  return (
    <footer className="bg-[#071B45] text-blue-100/90 border-t border-blue-950">
      <div className="mx-auto max-w-7xl px-4 py-12 lg:px-6">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <p className="text-base font-extrabold tracking-tight text-white">
              REAL ESTATE PROPERTY CHANNEL
            </p>
            <p className="text-xs text-blue-200 leading-relaxed">
              Your Dream Home is Just a Click Away! Smarter Search. Easier Buying. Better Living.
            </p>
            <p className="text-xs text-blue-300">{platformSettings.officeAddress}</p>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-white mb-3">
              Explore Platform
            </h3>
            <ul className="space-y-2 text-xs">
              <li>
                <button type="button" onClick={() => navigate('/properties')} className="hover:text-white">
                  Property Listings
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/3d-tours')} className="hover:text-white">
                  3D House Tours
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/live-tripping')} className="hover:text-white">
                  Live Virtual Tripping
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/live-selling')} className="hover:text-white">
                  Live Selling
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/videos')} className="hover:text-white">
                  House Viewing Videos
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-white mb-3">
              Partners &amp; Support
            </h3>
            <ul className="space-y-2 text-xs">
              <li>
                <button type="button" onClick={() => navigate('/login')} className="hover:text-white">
                  Agent Registration
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/dashboard')} className="hover:text-white">
                  Submit a Property
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/community')} className="hover:text-white">
                  Real Estate Community
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/about')} className="hover:text-white">
                  About Us
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/contact')} className="hover:text-white">
                  User Support &amp; Inquiries
                </button>
              </li>
            </ul>
          </div>

          <div className="space-y-2 text-xs">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white mb-3">
              Contact &amp; Legal
            </h3>
            <p>{platformSettings.contactEmail}</p>
            <p className="font-mono tabular-nums">{platformSettings.contactPhone}</p>
            <div className="flex flex-wrap gap-4 pt-2">
              {platformSettings.facebookUrl && (
                <a
                  href={platformSettings.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white underline"
                >
                  Facebook
                </a>
              )}
              {platformSettings.youtubeUrl && (
                <a
                  href={platformSettings.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white underline"
                >
                  YouTube
                </a>
              )}
            </div>
            <div className="flex gap-4 pt-3 text-blue-300">
              <button type="button" onClick={() => navigate('/terms')} className="hover:text-white">
                Terms &amp; Conditions
              </button>
              <button type="button" onClick={() => navigate('/privacy')} className="hover:text-white">
                Privacy Policy
              </button>
            </div>
          </div>
        </div>

        <div className="mt-10 border-t border-blue-900/60 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-blue-300">
          <p>© {new Date().getFullYear()} REAL ESTATE PROPERTY CHANNEL. All rights reserved.</p>
          <p>Listings marked SAMPLE DATA are demonstration records only.</p>
        </div>
      </div>
    </footer>
  );
}
