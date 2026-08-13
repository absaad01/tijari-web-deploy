import {
  AlertTriangle,
  BarChart3,
  Boxes,
  FileText,
  LineChart,
  PackageCheck,
  ReceiptText,
  RefreshCcw,
  ShieldCheck,
  Smartphone,
  TrendingUp,
  WalletCards,
} from "lucide-react";

export const pricingPlans = [
  {
    name: "Starter",
    price: "₦1,000",
    period: "/month",
    description:
      "For very small shops starting proper stock, sales, and receipt tracking.",
    features: [
      "14-day free trial",
      "25 products",
      "50 sales/month",
      "Inventory management",
      "Stock-in and sales tracking",
      "Receipts and invoices",
      "Activity log",
    ],
    cta: "Start Free Trial",
    href: "/signup",
    popular: false,
  },
  {
    name: "Pro",
    price: "₦10,000",
    period: "/month",
    description:
      "For active small businesses that need more capacity and better daily control.",
    features: [
      "500 products",
      "2,000 sales/month",
      "Full dashboard analytics",
      "Receipts and invoices",
      "Activity log",
      "CSV import/export",
      "Priority beta support",
    ],
    cta: "Start Free Trial",
    href: "/signup",
    popular: true,
  },
  {
    name: "Business",
    price: "₦25,000",
    period: "/month",
    description:
      "For growing businesses with larger inventory, staff needs, and stronger control.",
    features: [
      "5,000 products",
      "15,000 sales/month",
      "Advanced activity records",
      "Staff roles later",
      "More storage",
      "Priority support",
    ],
    cta: "Start Free Trial",
    href: "/signup",
    popular: false,
  },
];

export const problemCards = [
  {
    icon: Boxes,
    title: "Stock is hard to track",
    body: "You don’t always know what is available, what is running low, or what has gone missing.",
  },
  {
    icon: FileText,
    title: "Sales records are scattered",
    body: "Money comes in daily, but records are often incomplete, inconsistent, or missing.",
  },
  {
    icon: WalletCards,
    title: "Profit is unclear",
    body: "Selling more does not always mean earning more. Without cost tracking, profit becomes guesswork.",
  },
  {
    icon: ReceiptText,
    title: "Invoices look unprofessional",
    body: "Manual receipts and informal records reduce trust, especially with serious customers.",
  },
  {
    icon: RefreshCcw,
    title: "Restocking is reactive",
    body: "Businesses often restock too late, overbuy slow-moving products, or miss fast-selling items.",
  },
  {
    icon: AlertTriangle,
    title: "Existing tools feel too complex",
    body: "Many accounting and ERP tools are too heavy, expensive, or not designed for local workflows.",
  },
];

export const featureCards = [
  {
    icon: PackageCheck,
    title: "Inventory Management",
    body: "Add products, track quantities, set low-stock levels, and keep your stock records clean.",
  },
  {
    icon: TrendingUp,
    title: "Sales Tracking",
    body: "Record sales, calculate totals, deduct stock automatically, and preserve complete sales history.",
  },
  {
    icon: RefreshCcw,
    title: "Purchase / Stock-In",
    body: "Record new stock purchases and update inventory without confusion.",
  },
  {
    icon: ReceiptText,
    title: "Invoice Generation",
    body: "Create professional receipts and invoices your customers can trust.",
  },
  {
    icon: BarChart3,
    title: "Profit Analytics",
    body: "Track selling price, cost price, and profit per sale.",
  },
  {
    icon: AlertTriangle,
    title: "Low Stock Alerts",
    body: "Know when products are running low before customers ask for them.",
  },
];

export const whyTijari = [
  {
    icon: Smartphone,
    title: "Mobile-first",
    body: "Built to work comfortably on phones, tablets, and laptops.",
  },
  {
    icon: ShieldCheck,
    title: "Reliable records",
    body: "Sales and invoices are preserved so business history stays trustworthy.",
  },
  {
    icon: LineChart,
    title: "Clear business insight",
    body: "Understand stock, revenue, purchases, and profit from one dashboard.",
  },
];

export const faqs = [
  {
    question: "Is Tijari only for phone and electronics stores?",
    answer:
      "Tijari V1 is optimized for electronics, phone, PC, and accessories businesses. The platform is designed to expand into other retail businesses over time.",
  },
  {
    question: "Do I need to install an app?",
    answer:
      "No. Tijari works from your browser on phone, tablet, or laptop. A mobile app may come later.",
  },
  {
    question: "Does stock reduce automatically after a sale?",
    answer:
      "Yes. Once a sale is recorded, Tijari deducts the sold quantity from inventory automatically.",
  },
  {
    question: "Can I generate invoices?",
    answer:
      "Yes. Tijari lets you create clean receipts and invoices for your customers.",
  },
  {
    question: "Can I use Tijari for free?",
    answer:
      "Every plan starts with a 14-day free trial with full access, no card required. After the trial, you choose a paid plan starting at ₦1,000/month to keep going.",
  },
  {
    question: "Will Tijari work offline?",
    answer:
      "V1 is online-first. Offline support will come later, starting with cached data and eventually offline sales sync.",
  },
];
