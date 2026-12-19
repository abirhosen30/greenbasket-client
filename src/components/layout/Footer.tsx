import Link from "next/link";
import { BrandLogo } from "@/components/ui/BrandLogo";

export function Footer() {
  return (
    <footer className="mt-auto bg-[var(--gb-footer)] text-[#C8CEC7]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-3">
          <div>
            <BrandLogo inverted />
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#9DA79D]">
              Farm-fresh groceries from trusted local partner stores, delivered straight to your doorstep with transparent pricing and smart meal assistance.
            </p>
            <div className="mt-5 flex items-center gap-3">
              {/* Latest X Logo per Assignment-10 */}
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer"
                aria-label="GreenBasket on X"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-white/80 hover:border-white/40 hover:text-white"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
            </div>
          </div>

          <div>
            <h3 className="font-serif text-base font-semibold text-white">Marketplace</h3>
            <ul className="mt-3 space-y-2.5 text-sm">
              <li>
                <Link href="/" className="hover:text-white transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/shop" className="hover:text-white transition-colors">
                  Browse All Groceries
                </Link>
              </li>
              <li>
                <Link href="/cart" className="hover:text-white transition-colors">
                  My Basket &amp; Checkout
                </Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-white transition-colors">
                  Become a Partner Store
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-serif text-base font-semibold text-white">Support &amp; Delivery</h3>
            <ul className="mt-3 space-y-2.5 text-sm text-[#9DA79D]">
              <li>Same-day delivery: 8:00 AM – 10:00 PM</li>
              <li>Payments: SSLCommerz &amp; Cash on Delivery</li>
              <li>Support: support@greenbasket.example</li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-[#8C968C] sm:flex-row">
          <p>&copy; {new Date().getFullYear()} GreenBasket Smart Grocery Marketplace. All rights reserved.</p>
          <p>Fresh Produce &bull; Local Stores &bull; Secure Checkout</p>
        </div>
      </div>
    </footer>
  );
}
