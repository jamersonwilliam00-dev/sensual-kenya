import { useState, useEffect } from 'react';
import { motion } from "framer-motion";
import { Navbar } from './components/Navbar';
import { HomePage } from './components/HomePage';
import { StorePage } from './components/StorePage';
import { CartPage } from './components/CartPage';
import { BlogPage } from './components/BlogPage';
import { ContactPage } from './components/ContactPage';
import { AdminPanel } from './components/AdminPanel';
import { AuthDialog } from './components/AuthDialog';
import { SetPasswordDialog } from './components/SetPasswordDialog';
import { AgeGate } from './components/legal/AgeGate';
import { Footer } from './components/Footer';
import { PrivacyPage } from './components/legal/PrivacyPage';
import { FaqPage } from './components/FaqPage';
import { ProductDetailPage } from './components/ProductDetailPage';
import { CheckoutPage } from './components/CheckoutPage';
import { UserDashboard } from './components/UserDashboard';
import { Toaster } from './components/ui/sonner';
import { toast } from 'sonner@2.0.3';
import { MessageCircle, Heart, Star, Sparkles, Package, Shield } from 'lucide-react';
import { Button } from './components/ui/button';
import { STORE } from './config/payment';
import { cartLineId } from './lib/product';
import { setPageMeta } from './lib/seo';
import { shouldReloadForUpdate, watchForUpdates } from './lib/version';
import { Route, currentRoute, pathFor, upgradeLegacyHash, isAdminAddress, adminPath } from './lib/routes';
import { api, loadSignedIn, openAdminPanel, takeGoogleReturn, type Customer } from './lib/account';
import { createClient } from './utils/supabase/client';

interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image?: string;
  category: string;
  store: string;
  color?: string;
  /** Product id plus colour; older saved carts don't have it, so fall back to id. */
  lineId?: string;
}

const lineOf = (item: CartItem) => item.lineId ?? item.id;



export default function App() {
  // The page shown comes from the address bar, so refresh and shared links keep it.
  const [initialRoute] = useState(() => {
    upgradeLegacyHash();
    return currentRoute();
  });
  const [currentSection, setSection] = useState(initialRoute?.section ?? 'home');
  const [storeCategory, setStoreCategory] = useState<string | null>(initialRoute?.category ?? null);
  const [blogArticle, setBlogArticle] = useState<string | null>(initialRoute?.article ?? null);
  const [selectedProductId, setSelectedProductId] = useState<string | null>(initialRoute?.productId ?? null);

  // Title and description for search results, browser tabs and shared links.
  // Product pages and articles set their own once they have loaded.
  useEffect(() => {
    const store = (name: string, about: string) =>
      setPageMeta({
        title: storeCategory ? `${storeCategory} | ${name}` : name,
        description: storeCategory
          ? `Shop ${storeCategory} at Sensual Kenya. ${about}`
          : `${about} Discreet packaging and delivery across Nairobi, Mombasa and all of Kenya.`,
      });
    switch (currentSection) {
      case 'product-detail':
      case 'admin-panel':
        return;
      case 'blog':
        if (blogArticle) return;
        setPageMeta({
          title: 'Journal: Guides, Stories & Gossip',
          description: 'Honest guides on intimacy, wellness and pleasure, plus stories and gossip from the Sensual Kenya journal.',
        });
        return;
      case 'main-store':
        store('Adult Toys Kenya', 'Vibrators, couples toys, BDSM gear, games, lubes and condoms, all genuine and discreetly delivered.');
        return;
      case 'lingerie-store':
        store('Lingerie Kenya', 'Sexy lingerie, robes, bodysuits and pajamas in sizes for every body.');
        return;
      case 'contact':
        setPageMeta({ title: 'Contact Us', description: 'Talk to Sensual Kenya on WhatsApp or visit us. Friendly, private help with orders and products.' });
        return;
      case 'faq':
        setPageMeta({
          title: 'About & FAQ',
          description: 'About Sensual Kenya: our shop at Dynamic Mall, Nairobi CBD, delivery prices across Kenya, M-Pesa payment and discreet packaging.',
        });
        return;
      case 'privacy':
        setPageMeta({ title: 'Privacy Policy', description: 'How Sensual Kenya collects, uses and protects your personal information.' });
        return;
      case 'cart':
        setPageMeta({ title: 'Your Cart', noindex: true });
        return;
      case 'checkout':
        setPageMeta({ title: 'Checkout', noindex: true });
        return;
      case 'dashboard':
        setPageMeta({ title: 'My Account', noindex: true });
        return;
      default:
        setPageMeta({ path: '/' });
    }
  }, [currentSection, storeCategory, blogArticle]);

  const applyRoute = (route: Route) => {
    setStoreCategory(route.category ?? null);
    setBlogArticle(route.article ?? null);
    if (route.productId) setSelectedProductId(route.productId);
    setSection(route.section);
  };

  // Sections may carry a filter, e.g. "main-store?category=Couples", "blog?article=lube-101"
  // or "product-detail?id=abc". Navigating also records the page in the address bar.
  const setCurrentSection = (section: string) => {
    const [name, query] = section.split('?');
    const params = new URLSearchParams(query ?? '');
    const route: Route = {
      section: name,
      category: params.get('category'),
      article: params.get('article'),
      productId: params.get('id') ?? (name === 'product-detail' || name === 'checkout' ? selectedProductId : null),
    };
    applyRoute(route);
    if (name !== 'admin-panel') {
      const path = pathFor(route);
      if (path !== window.location.pathname + window.location.search) {
        window.history.pushState(null, '', path);
      }
      if (shouldReloadForUpdate()) {
        // A newer version of the site is out: reload this page once the cart has been saved
        window.setTimeout(() => window.location.reload(), 300);
      }
    }
    window.scrollTo({ top: 0 });
  };

  // Back / Forward and links typed into the address bar
  useEffect(() => {
    const onHashChange = () => {
      upgradeLegacyHash();
      const route = currentRoute();
      if (route) {
        applyRoute(route);
        window.scrollTo({ top: 0 });
      }
    };
    window.addEventListener('popstate', onHashChange);
    return () => window.removeEventListener('popstate', onHashChange);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [checkoutProduct, setCheckoutProduct] = useState<any>(null);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isDark, setIsDark] = useState(() => {
    // Light is the default; dark only if the visitor picked it.
    const saved = localStorage.getItem('sensual-kenya-theme-choice');
    return saved === 'dark';
  });
  
  const [adminToken, setAdminToken] = useState<string | null>(null);
  // The logged-in shop customer (from their Supabase session), checked on load.
  const [userData, setUserData] = useState<Customer | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  
  const [showAuth, setShowAuth] = useState(false);
  const [authMode, setAuthMode] = useState<'user' | 'admin'>('user');

  // 🔒 Listen for URL hash changes to detect secret admin URL
  useEffect(() => {
    const handleHashChange = () => {
      if (isAdminAddress()) {
        // Admin panel URL detected
        if (adminToken) {
          setCurrentSection('admin-panel');
          setShowAuth(false);
        } else if (localStorage.getItem('sensual-kenya-admin')) {
          // A saved admin login is still being checked; verifyAdminToken decides
        } else {
          // Not logged in, show admin auth
          setAuthMode('admin');
          setShowAuth(true);
        }
      }
    };

    // Check on initial load
    handleHashChange();

    // Listen for hash changes
    window.addEventListener('popstate', handleHashChange);
    window.addEventListener('hashchange', handleHashChange);

    return () => {
      window.removeEventListener('popstate', handleHashChange);
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, [adminToken]);

  useEffect(() => {
    // Check for existing admin session
    const storedAdminToken = localStorage.getItem('sensual-kenya-admin');
    if (storedAdminToken) {
      verifyAdminToken(storedAdminToken);
    }

    // Old browser-only accounts were never real; clear them.
    watchForUpdates();
    localStorage.removeItem('sensual-kenya-user');
    localStorage.removeItem('sensual-kenya-user-token');

    const fromGoogle = takeGoogleReturn();
    const oauthError = new URLSearchParams(
      window.location.hash.replace(/^#/, '') || window.location.search
    ).get('error_description');
    if (oauthError) {
      toast.error(`Google sign-in didn't finish: ${oauthError.replace(/\+/g, ' ')}`);
      window.history.replaceState(null, '', window.location.pathname);
    }

    loadSignedIn().then(async (me) => {
      // The shop admin used "Continue with Google": take them to the admin panel
      if (me?.isAdmin && fromGoogle) {
        openAdminPanel(me.token);
        return;
      }
      const customer = me && !me.isAdmin ? me.customer : null;
      if (customer && fromGoogle) {
        // The Google button says "you confirm you are 18+"; record it on the account.
        if (!customer.profile.ageConfirmedAt) {
          await api('/me', { method: 'PUT', body: JSON.stringify({ ageConfirmed: true }) }).catch(() => {});
        }
        toast.success(`Welcome, ${customer.profile.name || 'friend'}!`);
        setCurrentSection('dashboard');
      }
      setUserData(customer);
      setAuthChecked(true);
    });
    const { data: listener } = createClient().auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') setUserData(null);
    });

    // Load cart from localStorage
    const savedCart = localStorage.getItem('sensual-kenya-cart');
    if (savedCart) {
      setCartItems(JSON.parse(savedCart));
    }
    return () => listener.subscription.unsubscribe();
  }, []);

  // A saved admin login no longer works: forget it and, on the admin page, ask to log in again
  const adminLoginExpired = () => {
    localStorage.removeItem('sensual-kenya-admin');
    setAdminToken(null);
    if (isAdminAddress()) {
      setAuthMode('admin');
      setShowAuth(true);
    }
  };

  // 🔒 Verify admin token with backend
  const verifyAdminToken = async (token: string) => {
    try {
      const response = await fetch('https://omdutoyvodowjsdnaqfm.supabase.co/functions/v1/make-server-afd25991/analytics/dashboard', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        setAdminToken(token);
      } else {
        adminLoginExpired();
      }
    } catch (error) {
      console.error('Error verifying admin token:', error);
      adminLoginExpired();
    }
  };

  useEffect(() => {
    localStorage.setItem('sensual-kenya-cart', JSON.stringify(cartItems));
  }, [cartItems]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    document.documentElement.style.colorScheme = isDark ? 'dark' : 'light';
  }, [isDark]);

  const handleAddToCart = (product: any) => {
    const lineId = cartLineId(product.id, product.color);
    const existingItem = cartItems.find(item => lineOf(item) === lineId);

    if (existingItem) {
      setCartItems(cartItems.map(item =>
        lineOf(item) === lineId
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ));
      toast.success('Quantity updated in cart');
    } else {
      const { id, name, price, image, category, store, color } = product;
      setCartItems([...cartItems, { id, name, price, image, category, store, color, lineId, quantity: 1 }]);
      toast.success(color ? `Added to cart (${color})` : 'Added to cart');
    }
  };

  const handleUpdateQuantity = (lineId: string, quantity: number) => {
    setCartItems(cartItems.map(item =>
      lineOf(item) === lineId ? { ...item, quantity } : item
    ));
  };

  const handleRemoveFromCart = (lineId: string) => {
    setCartItems(cartItems.filter(item => lineOf(item) !== lineId));
    toast.success('Removed from cart');
  };

  const handleCheckout = async () => {
    toast.info('Please complete your order via WhatsApp');
  };

  const handleUserAuthSuccess = (user?: Customer) => {
    if (user) {
      setUserData(user);
      setCurrentSection('dashboard');
    }
  };

  // 🔒 Admin login success with role verification
  const handleAdminAuthSuccess = async () => {
    const token = localStorage.getItem('sensual-kenya-admin');
    if (!token) {
      toast.error('Authentication failed');
      return;
    }

    try {
      const response = await fetch('https://omdutoyvodowjsdnaqfm.supabase.co/functions/v1/make-server-afd25991/analytics/dashboard', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        setAdminToken(token);
        setCurrentSection('admin-panel');
        // Update URL to reflect admin panel access
        if (!isAdminAddress()) window.history.pushState(null, '', adminPath());
        toast.success('Admin access granted');
      } else {
        const error = await response.json();
        toast.error(error.error || 'Admin access denied');
        localStorage.removeItem('sensual-kenya-admin');
      }
    } catch (error) {
      console.error('Admin verification failed:', error);
      toast.error('Authentication error');
      localStorage.removeItem('sensual-kenya-admin');
    }
  };

  const handleUserLogout = async () => {
    await createClient().auth.signOut();
    setUserData(null);
    setCurrentSection('home');
    toast.success('Logged out successfully');
  };

  const handleAdminLogout = async () => {
    localStorage.removeItem('sensual-kenya-admin');
    await createClient().auth.signOut();
    setAdminToken(null);
    setCurrentSection('home');
    toast.success('Admin logged out successfully');
  };

  const handleWhatsApp = () => {
    window.open('https://wa.me/254112327141', '_blank');
  };

  const handleViewProduct = (productId: string) => {
    setSelectedProductId(productId);
    setCurrentSection(`product-detail?id=${encodeURIComponent(productId)}`);
  };

  const handleCheckoutProduct = (product: any) => {
    setCheckoutProduct(product);
    setCurrentSection(`checkout?id=${encodeURIComponent(product.id)}`);
  };

  const handleShowUserAuth = () => {
    setAuthMode('user');
    setShowAuth(true);
  };

  const renderSection = () => {
    // 🔒 Admin Panel
    if (currentSection === 'admin-panel') {
      if (!adminToken) {
        toast.error('Admin authentication required');
        setAuthMode('admin');
        setShowAuth(true);
        setCurrentSection('home');
        return null;
      }
      return <AdminPanel accessToken={adminToken} onLogout={handleAdminLogout} />;
    }

    // User Dashboard
    if (currentSection === 'dashboard') {
      if (!authChecked) {
        return <div className="min-h-[60vh] flex items-center justify-center text-muted-foreground">Opening your account…</div>;
      }
      if (!userData) {
        handleShowUserAuth();
        setCurrentSection('home');
        return null;
      }
      return (
        <UserDashboard
          customer={userData}
          onCustomerChange={setUserData}
          onLogout={handleUserLogout}
          onNavigate={setCurrentSection}
        />
      );
    }

    // Product Detail
    // A refreshed checkout has lost its chosen options, so show the product again.
    const showProduct =
      currentSection === 'product-detail' || (currentSection === 'checkout' && !checkoutProduct);
    if (showProduct && selectedProductId) {
      return (
        <ProductDetailPage
          key={selectedProductId}
          productId={selectedProductId}
          onBack={() => {
            setCurrentSection('home');
            setSelectedProductId(null);
          }}
          onAddToCart={handleAddToCart}
          onCheckout={handleCheckoutProduct}
          customer={userData}
          onShowAuth={handleShowUserAuth}
        />
      );
    }

    // Checkout
    if (currentSection === 'checkout' && checkoutProduct) {
      return (
        <CheckoutPage
          product={checkoutProduct}
          customer={userData}
          onBack={() => {
            setCurrentSection('product-detail');
            setCheckoutProduct(null);
          }}
        />
      );
    }

    switch (currentSection) {
      case 'home':
        return (
          <HomePage
            onNavigate={setCurrentSection}
            isAdmin={!!adminToken}
            onShowAuth={handleShowUserAuth}
            onAddToCart={handleAddToCart}
            onViewProduct={handleViewProduct}
          />
        );
      case 'main-store':
        return (
          <StorePage
            key={`main-${storeCategory ?? 'all'}`}
            store="main"
            title="Adult Toys & Wellness"
            initialCategory={storeCategory ?? undefined}
            onAddToCart={handleAddToCart}
            onViewProduct={handleViewProduct}
            onNavigate={setCurrentSection}
          />
        );
      case 'lingerie-store':
        return (
          <StorePage
            key={`lingerie-${storeCategory ?? 'all'}`}
            store="lingerie"
            title="Lingerie & Pajamas"
            initialCategory={storeCategory ?? undefined}
            onAddToCart={handleAddToCart}
            onViewProduct={handleViewProduct}
            onNavigate={setCurrentSection}
          />
        );
      case 'cart':
        return (
          <CartPage
            items={cartItems}
            onUpdateQuantity={handleUpdateQuantity}
            onRemove={handleRemoveFromCart}
            onCheckout={handleCheckout}
            onNavigate={setCurrentSection}
            customer={userData}
          />
        );
      case 'blog':
        return (
          <BlogPage
            onNavigate={setCurrentSection}
            onAddToCart={handleAddToCart}
            onViewProduct={handleViewProduct}
            initialArticleId={blogArticle}
          />
        );
      case 'contact':
        // 🔒 Removed onShowAdminAuth prop - admin button hidden
        return <ContactPage />;
      case 'faq':
        return <FaqPage onNavigate={setCurrentSection} />;
      case 'privacy':
        return <PrivacyPage />;
      default:
        return (
          <HomePage
            onNavigate={setCurrentSection}
            isAdmin={!!adminToken}
            onShowAuth={handleShowUserAuth}
            onAddToCart={handleAddToCart}
            onViewProduct={handleViewProduct}
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar
        currentSection={currentSection}
        onNavigate={setCurrentSection}
        cartCount={cartItems.reduce((sum, item) => sum + item.quantity, 0)}
        isDark={isDark}
        onToggleTheme={() => {
          const next = !isDark;
          localStorage.setItem('sensual-kenya-theme-choice', next ? 'dark' : 'light');
          setIsDark(next);
        }}
        isAdmin={!!adminToken}
        onAdminClick={() => {
          setCurrentSection('admin-panel');
          if (!isAdminAddress()) window.history.pushState(null, '', adminPath());
        }}
        onShowAuth={handleShowUserAuth}
        isUserLoggedIn={!!userData}
        onUserDashboard={() => setCurrentSection('dashboard')}
      />

      {renderSection()}

      {/* WhatsApp Floating Button */}
      {currentSection !== 'contact' && (
        <motion.div
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ delay: 1, type: "spring", stiffness: 200 }}
          className="fixed bottom-6 right-6 z-40"
        >
          <motion.div
            animate={{
              y: [0, -10, 0],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          >
            <motion.div
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
            >
              <Button
                onClick={handleWhatsApp}
                className="rounded-full h-16 w-16 shadow-2xl relative overflow-hidden group"
                size="icon"
                style={{
                  background: 'linear-gradient(135deg, #ec4899 0%, #f472b6 100%)',
                }}
              >
                <motion.div
                  className="absolute inset-0 rounded-full border-2 border-primary"
                  animate={{
                    scale: [1, 1.5, 1],
                    opacity: [1, 0, 1]
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: "easeOut"
                  }}
                />
                <MessageCircle className="h-7 w-7 relative z-10" />
                
                <motion.span 
                  className="absolute top-0 right-0 h-4 w-4 bg-green-500 rounded-full border-2 border-background"
                  animate={{
                    scale: [1, 1.2, 1]
                  }}
                  transition={{
                    duration: 1,
                    repeat: Infinity
                  }}
                />
              </Button>
            </motion.div>
          </motion.div>
        </motion.div>
      )}

      {/* Footer */}
      <Footer onNavigate={setCurrentSection} />

      <AuthDialog
        open={showAuth}
        onOpenChange={setShowAuth}
        onSuccess={authMode === 'admin' ? handleAdminAuthSuccess : handleUserAuthSuccess}
        mode={authMode}
      />

      <SetPasswordDialog />
      <AgeGate />

      <Toaster />
    </div>
  );
}