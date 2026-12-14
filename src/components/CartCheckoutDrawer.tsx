import React, { useState } from 'react';
import { ArrowLeft, CheckCircle2, Minus, Plus, ShoppingBag, Trash2, Truck, X } from 'lucide-react';
import { CartItem, Order, SiteConfig } from '../types/store';
import { ProductVisual } from './ProductVisual';

interface CartCheckoutDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  siteConfig: SiteConfig;
  items: CartItem[];
  onUpdateQuantity: (productId: string, size: string, delta: number) => void;
  onRemoveItem: (productId: string, size: string) => void;
  onPlaceOrder: (order: Omit<Order, 'id' | 'createdAt' | 'status'>) => Promise<Order>;
}

export const CartCheckoutDrawer: React.FC<CartCheckoutDrawerProps> = ({
  isOpen,
  onClose,
  siteConfig,
  items,
  onUpdateQuantity,
  onRemoveItem,
  onPlaceOrder,
}) => {
  const [step, setStep] = useState<'cart' | 'checkout' | 'receipt'>('cart');
  const [promoCode, setPromoCode] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);
  const [promoError, setPromoError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [deliveryZone, setDeliveryZone] = useState<'inside-dhaka' | 'outside-dhaka'>('inside-dhaka');
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'bkash' | 'nagad' | 'card'>('cod');
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  if (!isOpen) return null;

  const freeThreshold = siteConfig.freeDeliveryThreshold;
  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const freeShippingUnlocked = subtotal >= freeThreshold;
  const remainingForFreeShipping = Math.max(0, freeThreshold - subtotal);
  const shippingFee =
    items.length === 0 || freeShippingUnlocked
      ? 0
      : deliveryZone === 'inside-dhaka'
        ? siteConfig.insideDhakaShipping
        : siteConfig.outsideDhakaShipping;
  const discountAmount =
    appliedPromo && appliedPromo === siteConfig.promoCode.toUpperCase()
      ? Math.min(siteConfig.promoDiscountAmount, subtotal)
      : 0;
  const total = Math.max(0, subtotal - discountAmount + shippingFee);

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const code = promoCode.trim().toUpperCase();
    if (code && code === siteConfig.promoCode.toUpperCase()) {
      setAppliedPromo(code);
      setPromoError('');
    } else {
      setPromoError(
        `Invalid code. Try ${siteConfig.promoCode} for Tk ${siteConfig.promoDiscountAmount} off.`
      );
    }
  };

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !phone.trim() || !address.trim()) return;
    setSubmitting(true);
    try {
      const order = await onPlaceOrder({
        customerName: customerName.trim(),
        phone: phone.trim(),
        address: address.trim(),
        deliveryZone,
        paymentMethod,
        items,
        subtotal,
        shippingFee,
        discountAmount,
        total,
      });
      setConfirmedOrder(order);
      setStep('receipt');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCloseDrawer = () => {
    if (step === 'receipt') {
      setStep('cart');
      setConfirmedOrder(null);
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 flex justify-end"
      onClick={handleCloseDrawer}
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Cart"
    >
      <div
        className="w-full max-w-[440px] bg-white h-full flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 bg-[var(--brand-primary)] text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            {step === 'checkout' && (
              <button
                type="button"
                onClick={() => setStep('cart')}
                aria-label="Back to cart"
                className="p-1 hover:bg-white/15 rounded cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <ShoppingBag className="w-4 h-4" />
            <h2 className="text-[14px] font-bold uppercase tracking-wider">
              {step === 'cart' && `Your Cart (${items.reduce((s, i) => s + i.quantity, 0)})`}
              {step === 'checkout' && 'Checkout Details'}
              {step === 'receipt' && 'Order Confirmed'}
            </h2>
          </div>
          <button
            type="button"
            onClick={handleCloseDrawer}
            aria-label="Close cart"
            className="p-1 hover:bg-white/15 rounded cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {step !== 'receipt' && items.length > 0 && (
          <div className="px-5 py-2.5 bg-[#FBF7EE] border-b border-[#EFE9DB]">
            <div className="flex items-center gap-2 text-[11.5px] font-semibold text-[#1A1A1A]">
              <Truck className="w-4 h-4 text-[var(--brand-primary)] shrink-0" />
              {freeShippingUnlocked ? (
                <span className="text-emerald-700 font-bold">
                  You unlocked FREE nationwide delivery!
                </span>
              ) : (
                <span>
                  Add{' '}
                  <strong className="text-[var(--brand-primary)] tabular-nums">
                    Tk {remainingForFreeShipping.toLocaleString()}
                  </strong>{' '}
                  more for FREE delivery
                </span>
              )}
            </div>
            <div className="w-full h-1.5 bg-neutral-200 mt-1.5 overflow-hidden">
              <div
                className="h-full bg-[var(--brand-primary)] transition-all duration-300"
                style={{ width: `${Math.min(100, (subtotal / Math.max(1, freeThreshold)) * 100)}%` }}
              />
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-5">
          {step === 'cart' && (
            <>
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <ShoppingBag className="w-12 h-12 text-neutral-300 mb-3" />
                  <p className="text-[14px] font-bold text-[#1A1A1A]">Your shopping bag is empty</p>
                  <p className="text-[12px] text-neutral-500 mt-1 max-w-[240px]">
                    Add shoes, sandals, leather belts, or gift vouchers to begin checkout.
                  </p>
                  <button
                    type="button"
                    onClick={handleCloseDrawer}
                    className="mt-5 bg-[var(--brand-primary)] hover:brightness-90 text-white text-[12px] font-bold uppercase tracking-wider px-5 py-2.5 cursor-pointer"
                  >
                    Continue Shopping
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {items.map((item) => (
                    <div
                      key={`${item.product.id}-${item.size}`}
                      className="flex gap-3 pb-4 border-b border-neutral-100"
                    >
                      <div className="w-20 h-20 border border-neutral-200 shrink-0 bg-white">
                        <ProductVisual
                          kind={item.product.visual}
                          customImageUrl={item.product.customImageUrl}
                          alt={item.product.title}
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-[11.5px] font-bold uppercase text-[#1A1A1A] leading-snug line-clamp-2">
                            {item.product.title}
                          </h3>
                          <button
                            type="button"
                            onClick={() => onRemoveItem(item.product.id, item.size)}
                            aria-label="Remove item"
                            className="text-neutral-400 hover:text-[var(--brand-primary)] cursor-pointer shrink-0"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        <p className="text-[11px] text-neutral-500 mt-0.5">
                          Size: <strong className="text-[#1A1A1A]">{item.size}</strong> ·{' '}
                          {item.product.color}
                        </p>

                        <div className="mt-2 flex items-center justify-between">
                          <div className="inline-flex items-center border border-neutral-300">
                            <button
                              type="button"
                              aria-label="Decrease quantity"
                              onClick={() => onUpdateQuantity(item.product.id, item.size, -1)}
                              className="w-6 h-6 flex items-center justify-center hover:bg-neutral-100 cursor-pointer"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="w-7 text-center text-[12px] font-bold tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              aria-label="Increase quantity"
                              onClick={() => onUpdateQuantity(item.product.id, item.size, 1)}
                              className="w-6 h-6 flex items-center justify-center hover:bg-neutral-100 cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>

                          <span className="text-[13px] font-extrabold text-[#1A1A1A] tabular-nums">
                            Tk {(item.product.price * item.quantity).toLocaleString()}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}

                  <form onSubmit={handleApplyPromo} className="pt-2">
                    <label className="block text-[11px] font-bold uppercase tracking-wide text-neutral-600 mb-1.5">
                      Promo / Gift Code (Try {siteConfig.promoCode})
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={promoCode}
                        onChange={(e) => setPromoCode(e.target.value)}
                        placeholder="Enter promo code"
                        className="flex-1 border border-neutral-300 px-3 py-1.5 text-[12px] focus:outline-none focus:border-[var(--brand-primary)]"
                      />
                      <button
                        type="submit"
                        className="bg-[#1A1A1A] hover:bg-black text-white text-[11px] font-bold uppercase px-4 cursor-pointer"
                      >
                        Apply
                      </button>
                    </div>
                    {promoError && (
                      <p className="text-[11px] text-[var(--brand-primary)] mt-1">{promoError}</p>
                    )}
                    {appliedPromo && (
                      <p className="text-[11px] text-emerald-700 font-semibold mt-1">
                        Code {appliedPromo} applied (-Tk {siteConfig.promoDiscountAmount})
                      </p>
                    )}
                  </form>
                </div>
              )}
            </>
          )}

          {step === 'checkout' && (
            <form id="checkout-form" onSubmit={handleCheckoutSubmit} className="space-y-4">
              <div>
                <label className="block text-[11.5px] font-bold uppercase text-[#1A1A1A] mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g., Tanvir Ahmed"
                  className="w-full border border-neutral-300 px-3 py-2 text-[13px] focus:outline-none focus:border-[var(--brand-primary)]"
                />
              </div>

              <div>
                <label className="block text-[11.5px] font-bold uppercase text-[#1A1A1A] mb-1">
                  Mobile Number *
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="01XXXXXXXXX"
                  className="w-full border border-neutral-300 px-3 py-2 text-[13px] focus:outline-none focus:border-[var(--brand-primary)]"
                />
              </div>

              <div>
                <label className="block text-[11.5px] font-bold uppercase text-[#1A1A1A] mb-1">
                  Delivery Zone
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setDeliveryZone('inside-dhaka')}
                    className={`border py-2 px-3 text-[12px] font-semibold text-left cursor-pointer ${
                      deliveryZone === 'inside-dhaka'
                        ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)]/5 text-[var(--brand-primary)]'
                        : 'border-neutral-300 text-neutral-700'
                    }`}
                  >
                    Inside Dhaka
                    <span className="block text-[10.5px] font-normal">
                      {freeShippingUnlocked
                        ? `Free (Over Tk ${freeThreshold.toLocaleString()})`
                        : `Tk ${siteConfig.insideDhakaShipping}`}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeliveryZone('outside-dhaka')}
                    className={`border py-2 px-3 text-[12px] font-semibold text-left cursor-pointer ${
                      deliveryZone === 'outside-dhaka'
                        ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)]/5 text-[var(--brand-primary)]'
                        : 'border-neutral-300 text-neutral-700'
                    }`}
                  >
                    Outside Dhaka
                    <span className="block text-[10.5px] font-normal">
                      {freeShippingUnlocked
                        ? `Free (Over Tk ${freeThreshold.toLocaleString()})`
                        : `Tk ${siteConfig.outsideDhakaShipping}`}
                    </span>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[11.5px] font-bold uppercase text-[#1A1A1A] mb-1">
                  Full Delivery Address *
                </label>
                <textarea
                  required
                  rows={2}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="House, Road, Block, Area, City"
                  className="w-full border border-neutral-300 px-3 py-2 text-[13px] focus:outline-none focus:border-[var(--brand-primary)]"
                />
              </div>

              <div>
                <label className="block text-[11.5px] font-bold uppercase text-[#1A1A1A] mb-1.5">
                  Payment Method
                </label>
                <div className="grid grid-cols-2 gap-2 text-[12px]">
                  {[
                    { id: 'cod', label: 'Cash on Delivery' },
                    { id: 'bkash', label: 'bKash' },
                    { id: 'nagad', label: 'Nagad' },
                    { id: 'card', label: 'Visa / Mastercard' },
                  ].map((pm) => (
                    <button
                      key={pm.id}
                      type="button"
                      onClick={() => setPaymentMethod(pm.id as typeof paymentMethod)}
                      className={`border py-2 px-3 font-semibold text-left cursor-pointer ${
                        paymentMethod === pm.id
                          ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white'
                          : 'border-neutral-300 text-[#1A1A1A]'
                      }`}
                    >
                      {pm.label}
                    </button>
                  ))}
                </div>
              </div>
            </form>
          )}

          {step === 'receipt' && confirmedOrder && (
            <div className="py-4 space-y-4">
              <div className="flex flex-col items-center text-center pb-4 border-b border-neutral-200">
                <CheckCircle2 className="w-12 h-12 text-emerald-600 mb-2" />
                <h3 className="text-[17px] font-extrabold text-[#1A1A1A]">
                  Order #{confirmedOrder.id} Confirmed
                </h3>
                <p className="text-[12.5px] text-neutral-600 mt-1">
                  Preparing shipment for {confirmedOrder.customerName} ({confirmedOrder.phone})
                </p>
              </div>

              <div className="bg-[#FAFAFA] border border-neutral-200 p-4 space-y-2 text-[12px]">
                <div className="flex justify-between">
                  <span className="text-neutral-500">Delivery Address</span>
                  <span className="font-semibold text-right max-w-[220px]">
                    {confirmedOrder.address}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-500">Payment</span>
                  <span className="font-semibold uppercase">{confirmedOrder.paymentMethod}</span>
                </div>
                <div className="flex justify-between border-t border-neutral-200 pt-2">
                  <span className="font-bold">Total Payable</span>
                  <span className="font-black text-[var(--brand-primary)] tabular-nums">
                    Tk {confirmedOrder.total.toLocaleString()}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCloseDrawer}
                className="w-full bg-[#1A1A1A] hover:bg-black text-white text-[12px] font-bold uppercase tracking-wider py-3 cursor-pointer"
              >
                Continue Shopping
              </button>
            </div>
          )}
        </div>

        {items.length > 0 && step !== 'receipt' && (
          <div className="p-5 border-t border-neutral-200 bg-[#FAFAFA] space-y-2.5">
            <div className="space-y-1 text-[12.5px]">
              <div className="flex justify-between text-neutral-600">
                <span>Subtotal</span>
                <span className="font-semibold tabular-nums">Tk {subtotal.toLocaleString()}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Promo Discount</span>
                  <span className="font-semibold tabular-nums">
                    -Tk {discountAmount.toLocaleString()}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-neutral-600">
                <span>Delivery Fee</span>
                <span className="font-semibold tabular-nums">
                  {shippingFee === 0 ? 'Free' : `Tk ${shippingFee}`}
                </span>
              </div>
              <div className="flex justify-between text-[15px] font-black text-[#1A1A1A] pt-1.5 border-t border-neutral-200">
                <span>Total</span>
                <span className="text-[var(--brand-primary)] tabular-nums">
                  Tk {total.toLocaleString()}
                </span>
              </div>
            </div>

            {step === 'cart' ? (
              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="w-full bg-[var(--brand-primary)] hover:brightness-90 text-white text-[12.5px] font-bold uppercase tracking-wider py-3 transition-all cursor-pointer"
              >
                Proceed to Checkout
              </button>
            ) : (
              <button
                type="submit"
                form="checkout-form"
                disabled={submitting}
                className="w-full bg-[var(--brand-primary)] hover:brightness-90 disabled:opacity-60 text-white text-[12.5px] font-bold uppercase tracking-wider py-3 transition-all cursor-pointer"
              >
                {submitting ? 'Placing Order...' : `Confirm Order · Tk ${total.toLocaleString()}`}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
