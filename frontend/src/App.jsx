import { createBrowserRouter, RouterProvider, Outlet, Navigate, Link, useLocation } from 'react-router';
import { StoreProvider, useStore } from './context/StoreContext.jsx';
import Navbar from './components/Navbar.jsx';
import CartDrawer from './components/CartDrawer.jsx';
import Footer from './components/Footer.jsx';
import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';
import Signup from './pages/Signup.jsx';
import ProductDetails from './pages/ProductDetails.jsx';
import Cart from './pages/Cart.jsx';
import Wishlist from './pages/Wishlist.jsx';
import CheckoutAddress from './pages/CheckoutAddress.jsx';
import Checkout from './pages/Checkout.jsx';
import OrderSuccess from './pages/OrderSuccess.jsx';
import Orders from './pages/Orders.jsx';
import AddProduct from './admin/AddProduct.jsx';
import EditProduct from './admin/EditProduct.jsx';
import ProductList from './admin/ProductList.jsx';
import OrdersAdmin from './admin/OrdersAdmin.jsx';

function Layout() {
  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar />
      <CartDrawer />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

function RequireAdmin({ children }) {
  const { user } = useStore();
  const location = useLocation();

  if (!user) {
    return (
      <Navigate
        to={`/login?redirect=${encodeURIComponent(location.pathname)}`}
        replace
      />
    );
  }

  if (user.role !== 'admin') {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center animate-fadeIn">
        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#2563eb]">
          Restricted Area
        </p>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#111111] mt-2">
          Admin access required
        </h1>
        <p className="text-sm text-[#52525b] mt-2">
          Sign in with the demo admin account (demo@shopvibe.com / Demo@123) to manage inventory and orders.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            to={`/login?redirect=${encodeURIComponent(location.pathname)}`}
            className="px-5 py-2.5 rounded-lg bg-[#111111] text-white text-xs font-semibold"
          >
            Admin Sign In
          </Link>
          <Link
            to="/"
            className="px-5 py-2.5 rounded-lg border border-[#d4d4d8] text-[#111111] text-xs font-semibold"
          >
            Back to Store
          </Link>
        </div>
      </div>
    );
  }

  return children;
}

function NotFound() {
  return (
    <div className="max-w-xl mx-auto px-4 py-20 text-center animate-fadeIn">
      <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#2563eb]">
        404
      </p>
      <h1 className="text-2xl sm:text-3xl font-extrabold text-[#111111] mt-2">
        Page not found
      </h1>
      <p className="text-sm text-[#52525b] mt-2">
        The page you are looking for does not exist or may have moved.
      </p>
      <Link
        to="/"
        className="inline-block mt-6 px-6 py-3 rounded-lg bg-[#111111] text-white text-xs font-semibold"
      >
        Back to Storefront
      </Link>
    </div>
  );
}

const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { path: '/', element: <Home /> },
      { path: '/login', element: <Login /> },
      { path: '/signup', element: <Signup /> },
      { path: '/cart', element: <Cart /> },
      { path: '/wishlist', element: <Wishlist /> },
      { path: '/orders', element: <Orders /> },
      { path: '/product/:id', element: <ProductDetails /> },
      {
        path: '/admin/add',
        element: (
          <RequireAdmin>
            <AddProduct />
          </RequireAdmin>
        ),
      },
      {
        path: '/admin/products',
        element: (
          <RequireAdmin>
            <ProductList />
          </RequireAdmin>
        ),
      },
      {
        path: '/admin/products/edit/:id',
        element: (
          <RequireAdmin>
            <EditProduct />
          </RequireAdmin>
        ),
      },
      {
        path: '/admin/orders',
        element: (
          <RequireAdmin>
            <OrdersAdmin />
          </RequireAdmin>
        ),
      },
      { path: '/checkout-address', element: <CheckoutAddress /> },
      { path: '/checkout', element: <Checkout /> },
      { path: '/order-success/:id', element: <OrderSuccess /> },
      { path: '*', element: <NotFound /> },
    ],
  },
]);

export default function App() {
  return (
    <StoreProvider>
      <RouterProvider router={router} />
    </StoreProvider>
  );
}
