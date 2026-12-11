import { useState } from 'react';
import { Trash2, Plus, Minus, ShoppingBag, MessageCircle } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from './ui/card';
import { Separator } from './ui/separator';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { RegionSelector } from './RegionSelector';
import { Badge } from './ui/badge';
import { PAYMENT, STORE } from '../config/payment';
import { productArt } from '../config/images';
import { PurchaseConsent } from './legal/PurchaseConsent';
import { DiscreetPromise } from './DiscreetPromise';
import { newOrderRef, recordOrder, type Customer } from '../lib/account';

interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image?: string;
  category: string;
  color?: string;
  lineId?: string;
}

const lineOf = (item: CartItem) => item.lineId ?? item.id;

interface CartPageProps {
  items: CartItem[];
  onUpdateQuantity: (id: string, quantity: number) => void;
  onRemove: (id: string) => void;
  onCheckout: (deliveryInfo: { charge: number; location: string; total: number }) => void;
  onNavigate?: (section: string) => void;
  customer?: Customer | null;
}

export function CartPage({ items, onUpdateQuantity, onRemove, onCheckout, onNavigate, customer }: CartPageProps) {
  const [deliveryCharge, setDeliveryCharge] = useState<number>(0);
  const [deliveryLocation, setDeliveryLocation] = useState<string>('');

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const total = subtotal + deliveryCharge;

  const [ageConfirmed, setAgeConfirmed] = useState(false);

  const handleRegionSelect = (charge: number, region: string) => {
    setDeliveryCharge(charge);
    setDeliveryLocation(region);
  };

  const handleWhatsAppCheckout = () => {
    if (!deliveryLocation) {
      alert('Please select your delivery location first');
      return;
    }
    if (!ageConfirmed) {
      alert('Please confirm you are 18 or older');
      return;
    }

    const ref = newOrderRef();
    const who = customer
      ? `\n\nName: ${customer.profile.name}${customer.profile.phone ? `\nPhone: ${customer.profile.phone}` : ''}`
      : '';
    const message = `Hi! I'd like to place an order (ref ${ref}):\n\n${items
      .map(item => `${item.name}${item.color ? ` (${item.color})` : ''} x${item.quantity} - KSh ${(item.price * item.quantity).toLocaleString()}`)
      .join('\n')}\n\nSubtotal: KSh ${subtotal.toLocaleString()}\nDelivery (${deliveryLocation}): KSh ${deliveryCharge.toLocaleString()}\n\nTotal: KSh ${total.toLocaleString()}${who}\n\nPayment by ${PAYMENT.summary}\nI will send the M-Pesa message here to confirm payment.`;
    
    window.open(`https://wa.me/254112327141?text=${encodeURIComponent(message)}`, '_blank');
    recordOrder({
      ref,
      source: 'cart',
      items: items.map(({ id, name, price, quantity, color }) => ({ id, name, price, quantity, color })),
      deliveryFee: deliveryCharge,
      location: deliveryLocation,
      customerName: customer?.profile.name,
      phone: customer?.profile.phone,
      email: customer?.email,
    });
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-20 text-center">
          <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-primary/10">
            <ShoppingBag className="h-11 w-11 text-primary" />
          </div>
          <h2 className="mb-3">Your cart is empty</h2>
          <p className="text-muted-foreground mb-8">
            Discover something new for you, or for the two of you.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Button size="lg" onClick={() => onNavigate?.('main-store')}>Shop Adult Toys</Button>
            <Button size="lg" variant="outline" onClick={() => onNavigate?.('lingerie-store')}>Browse Lingerie</Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <h1 className="mb-8">Shopping Cart</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 min-w-0 space-y-4">
            {items.map((item) => (
              <Card key={lineOf(item)}>
                <CardContent className="p-4">
                  <div className="flex gap-4">
                    <div className="w-24 h-24 rounded-lg overflow-hidden bg-muted flex-shrink-0">
                      <ImageWithFallback
                        src={item.image}
                        fallbackSrc={productArt(item)}
                        alt={item.name}
                        className="object-cover w-full h-full"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="mb-1 truncate">{item.name}</h4>
                      <p className="text-sm text-muted-foreground mb-2">
                        {item.category}
                        {item.color && <> · Colour: <span className="text-foreground">{item.color}</span></>}
                      </p>
                      <p className="text-primary">KSh {item.price.toLocaleString()}</p>
                    </div>
                    <div className="flex flex-col items-end justify-between">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => onRemove(lineOf(item))}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                      <div className="flex items-center gap-2 border rounded-lg">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => onUpdateQuantity(lineOf(item), Math.max(1, item.quantity - 1))}
                        >
                          <Minus className="h-4 w-4" />
                        </Button>
                        <span className="w-8 text-center">{item.quantity}</span>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => onUpdateQuantity(lineOf(item), item.quantity + 1)}
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
            <div className="hidden pt-2 lg:block">
              <DiscreetPromise />
            </div>
          </div>

          {/* Order Summary & Delivery */}
          <div className="lg:col-span-1 min-w-0 space-y-4">
            {/* Region Selector */}
            <RegionSelector 
              onSelect={handleRegionSelect}
              selectedRegion={deliveryLocation}
            />

            {/* Order Summary */}
            <Card className="sticky top-20">
              <CardHeader>
                <CardTitle>Order Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span>KSh {subtotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Delivery</span>
                  <span>
                    {!deliveryLocation ? 'Select location' : deliveryCharge === 0 ? 'FREE' : `KSh ${deliveryCharge.toLocaleString()}`}
                  </span>
                </div>
                <Separator />
                <div className="flex justify-between">
                  <span>Total</span>
                  <span className="text-xl text-primary">
                    KSh {total.toLocaleString()}
                  </span>
                </div>
                
                {/* M-Pesa payment info */}
                <div className="p-3 bg-primary/10 rounded-lg text-center text-sm">
                  <p className="text-muted-foreground">Pay via {PAYMENT.method}</p>
                  <p className="text-2xl font-semibold tracking-wide text-primary my-1">{PAYMENT.number}</p>
                  <p className="flex items-center justify-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                    <MessageCircle className="h-3.5 w-3.5" />
                    {PAYMENT.confirm}
                  </p>
                </div>
                <div className="p-3 rounded-lg border border-primary/20 text-center text-xs text-muted-foreground space-y-1">
                  <p>📍 Pick up at <span className="font-semibold text-foreground">{STORE.pickupLocation}</span>, {STORE.city}</p>
                  <p className="font-semibold uppercase tracking-wide text-primary">{STORE.deliveryNote}</p>
                  <p>{STORE.welcome}</p>
                </div>
              </CardContent>
              <CardFooter className="flex-col gap-3">
                <PurchaseConsent checked={ageConfirmed} onChange={setAgeConfirmed} />
                <Button 
                  className="w-full gap-2" 
                  onClick={handleWhatsAppCheckout}
                  disabled={!deliveryLocation || !ageConfirmed}
                >
                  <MessageCircle className="h-4 w-4" />
                  Complete Order via WhatsApp
                </Button>
                <p className="text-xs text-center text-muted-foreground">
                  Send us your order details on WhatsApp. Pay via {PAYMENT.summary}
                </p>
              </CardFooter>
            </Card>
            <div className="lg:hidden">
              <DiscreetPromise compact />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
