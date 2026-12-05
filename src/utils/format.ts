import type { CartItem, Product, StoreSettings } from '../types.ts';

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

export function getDiscountPercent(mrp: number, sellingPrice: number): number {
  if (mrp <= 0 || sellingPrice >= mrp) return 0;
  return Math.round(((mrp - sellingPrice) / mrp) * 100);
}

export function sanitizeExternalUrl(url: string | undefined): string {
  if (!url) return '#';
  const trimmed = url.trim();
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return trimmed;
    }
  } catch {
    return '#';
  }
  return '#';
}

export function buildWhatsAppNumber(raw: string): string {
  const digits = raw.replace(/[^0-9]/g, '');
  if (!digits) return '919876543210';
  return digits.length === 10 ? `91${digits}` : digits;
}

export function buildSingleProductWhatsAppUrl(
  settings: StoreSettings,
  product: Product,
  quantity = 1,
  note?: string
): string {
  const phone = buildWhatsAppNumber(settings.whatsappNumber);
  const total = product.sellingPrice * quantity;
  const lines = [
    `Hello *${settings.storeName}*,`,
    `I would like to order / enquire about:`,
    ``,
    `• *${product.name}* (SKU: ${product.sku})`,
    `• Quantity: ${quantity}`,
    `• Unit Price: ${formatINR(product.sellingPrice)} (MRP: ${formatINR(product.mrp)})`,
    `• Estimated Total: *${formatINR(total)}*`,
  ];
  if (note && note.trim()) {
    lines.push(``, `Note: ${note.trim()}`);
  }
  lines.push(``, `Please confirm availability and delivery details.`);
  return `https://wa.me/${phone}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function buildCartWhatsAppUrl(
  settings: StoreSettings,
  cartEntries: { product: Product; quantity: number }[],
  customerInfo?: {
    orderNumber?: string;
    name?: string;
    phone?: string;
    address?: string;
  }
): string {
  const phone = buildWhatsAppNumber(settings.whatsappNumber);
  const subtotal = cartEntries.reduce((s, e) => s + e.product.sellingPrice * e.quantity, 0);
  const shipping =
    subtotal >= settings.freeShippingThreshold || subtotal === 0
      ? 0
      : settings.standardShippingFee;
  const total = subtotal + shipping;

  const lines: string[] = [
    `Hello *${settings.storeName}*,`,
    customerInfo?.orderNumber
      ? `New Order *#${customerInfo.orderNumber}* placed on the website:`
      : `I would like to place an order for the following items:`,
    ``,
  ];

  cartEntries.forEach((entry, index) => {
    const lineTotal = entry.product.sellingPrice * entry.quantity;
    lines.push(
      `${index + 1}. *${entry.product.name}*\n   Qty: ${entry.quantity} × ${formatINR(
        entry.product.sellingPrice
      )} = ${formatINR(lineTotal)}`
    );
  });

  lines.push(``);
  lines.push(`Subtotal: ${formatINR(subtotal)}`);
  lines.push(`Shipping: ${shipping === 0 ? 'FREE' : formatINR(shipping)}`);
  lines.push(`*Total Payable: ${formatINR(total)}*`);

  if (customerInfo?.name || customerInfo?.phone || customerInfo?.address) {
    lines.push(``);
    lines.push(`*Customer Details:*`);
    if (customerInfo.name) lines.push(`Name: ${customerInfo.name}`);
    if (customerInfo.phone) lines.push(`Phone: ${customerInfo.phone}`);
    if (customerInfo.address) lines.push(`Address: ${customerInfo.address}`);
  }

  return `https://wa.me/${phone}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function buildTwitterShareUrl(product: Product, currentOrigin: string): string {
  const shareUrl = `${currentOrigin}/product/${product.slug}`;
  const text = `Check out ${product.name} (${formatINR(product.sellingPrice)}) at Shivam AWPL Digital Store`;
  return `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(
    shareUrl
  )}`;
}

export function resolveCartEntries(
  cart: CartItem[],
  products: Product[]
): { product: Product; quantity: number }[] {
  const map = new Map(products.map((p) => [p.id, p]));
  return cart
    .map((item) => {
      const product = map.get(item.productId);
      if (!product) return null;
      return { product, quantity: item.quantity };
    })
    .filter((entry): entry is { product: Product; quantity: number } => entry !== null);
}
