import React, { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import ProductSelection from "./pos/ProductSelection";
import CartDisplay from "./pos/CartDisplay";
import PaymentProcessor from "./pos/PaymentProcessor";
import { Button } from "./ui/button";
import { ShoppingCart, Store, History, Settings } from "lucide-react";

// Define types for our cart items
export interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  discount?: {
    type: "percentage" | "fixed";
    value: number;
  };
}

// Define types for payment methods
export type PaymentMethod =
  | "cash"
  | "qris"
  | "gopay"
  | "ovo"
  | "dana"
  | "bank_transfer";

export interface Transaction {
  id: string;
  items: CartItem[];
  subtotal: number;
  discount?: {
    type: "percentage" | "fixed";
    value: number;
  };
  total: number;
  paymentMethod: PaymentMethod;
  cashReceived?: number;
  change?: number;
  timestamp: Date;
}

const Home = () => {
  // State for cart items
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  // State for transaction discount
  const [transactionDiscount, setTransactionDiscount] = useState<{
    type: "percentage" | "fixed";
    value: number;
  } | null>(null);

  // State for active tab
  const [activeTab, setActiveTab] = useState("pos");

  // Calculate subtotal
  const calculateSubtotal = () => {
    return cartItems.reduce((total, item) => {
      let itemTotal = item.price * item.quantity;

      // Apply item-level discount if exists
      if (item.discount) {
        if (item.discount.type === "percentage") {
          itemTotal -= (itemTotal * item.discount.value) / 100;
        } else {
          itemTotal -= item.discount.value;
        }
      }

      return total + itemTotal;
    }, 0);
  };

  // Calculate total after transaction discount
  const calculateTotal = () => {
    const subtotal = calculateSubtotal();

    if (!transactionDiscount) return subtotal;

    if (transactionDiscount.type === "percentage") {
      return subtotal - (subtotal * transactionDiscount.value) / 100;
    } else {
      return subtotal - transactionDiscount.value;
    }
  };

  // Add product to cart
  const addToCart = (product: Omit<CartItem, "quantity">) => {
    setCartItems((prevItems) => {
      const existingItemIndex = prevItems.findIndex(
        (item) => item.id === product.id,
      );

      if (existingItemIndex >= 0) {
        // Increase quantity if item already exists
        const updatedItems = [...prevItems];
        updatedItems[existingItemIndex].quantity += 1;
        return updatedItems;
      } else {
        // Add new item with quantity 1
        return [...prevItems, { ...product, quantity: 1 }];
      }
    });
  };

  // Update item quantity
  const updateQuantity = (id: string, quantity: number) => {
    if (quantity <= 0) {
      // Remove item if quantity is 0 or less
      setCartItems((prevItems) => prevItems.filter((item) => item.id !== id));
    } else {
      // Update quantity
      setCartItems((prevItems) =>
        prevItems.map((item) =>
          item.id === id ? { ...item, quantity } : item,
        ),
      );
    }
  };

  // Apply item discount
  const applyItemDiscount = (
    id: string,
    discountType: "percentage" | "fixed",
    value: number,
  ) => {
    setCartItems((prevItems) =>
      prevItems.map((item) =>
        item.id === id
          ? { ...item, discount: { type: discountType, value } }
          : item,
      ),
    );
  };

  // Apply transaction discount
  const applyTransactionDiscount = (
    discountType: "percentage" | "fixed",
    value: number,
  ) => {
    setTransactionDiscount({ type: discountType, value });
  };

  // Clear cart
  const clearCart = () => {
    setCartItems([]);
    setTransactionDiscount(null);
  };

  // Process payment and complete transaction
  const completeTransaction = (
    paymentMethod: PaymentMethod,
    cashReceived?: number,
  ) => {
    const subtotal = calculateSubtotal();
    const total = calculateTotal();
    const change = cashReceived ? cashReceived - total : 0;

    const transaction: Transaction = {
      id: `TRX-${Date.now()}`,
      items: [...cartItems],
      subtotal,
      discount: transactionDiscount || undefined,
      total,
      paymentMethod,
      cashReceived,
      change: cashReceived ? change : undefined,
      timestamp: new Date(),
    };

    // Here you would typically save the transaction to your database
    console.log("Transaction completed:", transaction);

    // Clear cart after successful transaction
    clearCart();

    return transaction;
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="bg-primary text-primary-foreground p-4 shadow-md">
        <div className="container mx-auto flex justify-between items-center">
          <h1 className="text-2xl font-bold">UMKM POS System</h1>
          <div className="flex items-center space-x-4">
            <span className="text-sm">Cashier: Admin</span>
            <span className="text-sm">{new Date().toLocaleDateString()}</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 container mx-auto p-4">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <div className="flex justify-between items-center mb-4">
            <TabsList>
              <TabsTrigger value="pos" className="flex items-center gap-2">
                <ShoppingCart className="h-4 w-4" />
                <span>POS</span>
              </TabsTrigger>
              <TabsTrigger
                value="inventory"
                className="flex items-center gap-2"
              >
                <Store className="h-4 w-4" />
                <span>Inventory</span>
              </TabsTrigger>
              <TabsTrigger value="history" className="flex items-center gap-2">
                <History className="h-4 w-4" />
                <span>History</span>
              </TabsTrigger>
              <TabsTrigger value="settings" className="flex items-center gap-2">
                <Settings className="h-4 w-4" />
                <span>Settings</span>
              </TabsTrigger>
            </TabsList>

            <div className="flex gap-2">
              <Button variant="outline" onClick={clearCart}>
                Clear Cart
              </Button>
            </div>
          </div>

          <TabsContent value="pos" className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {/* Product Selection Area - Takes 2/3 of the screen on large displays */}
              <div className="lg:col-span-2">
                <Card className="h-full">
                  <CardContent className="p-4">
                    <ProductSelection onProductSelect={addToCart} />
                  </CardContent>
                </Card>
              </div>

              {/* Cart Display Area - Takes 1/3 of the screen on large displays */}
              <div className="lg:col-span-1">
                <Card className="h-full">
                  <CardContent className="p-4">
                    <CartDisplay
                      items={cartItems}
                      updateQuantity={updateQuantity}
                      applyItemDiscount={applyItemDiscount}
                      transactionDiscount={transactionDiscount}
                      applyTransactionDiscount={applyTransactionDiscount}
                      subtotal={calculateSubtotal()}
                      total={calculateTotal()}
                    />
                  </CardContent>
                </Card>
              </div>
            </div>

            {/* Payment Processor Area - Full width */}
            <Card>
              <CardContent className="p-4">
                <PaymentProcessor
                  total={calculateTotal()}
                  onPaymentComplete={completeTransaction}
                  cartItems={cartItems}
                  transactionDiscount={transactionDiscount}
                  subtotal={calculateSubtotal()}
                />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="inventory">
            <Card>
              <CardContent className="p-6">
                <h2 className="text-2xl font-bold mb-4">
                  Inventory Management
                </h2>
                <p className="text-muted-foreground">
                  Inventory management functionality will be implemented here.
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="history">
            <Card>
              <CardContent className="p-6">
                <h2 className="text-2xl font-bold mb-4">Transaction History</h2>
                <p className="text-muted-foreground">
                  Transaction history and reporting will be displayed here.
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="settings">
            <Card>
              <CardContent className="p-6">
                <h2 className="text-2xl font-bold mb-4">System Settings</h2>
                <p className="text-muted-foreground">
                  Configure store details, printer settings, and user access
                  here.
                </p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>

      {/* Footer */}
      <footer className="bg-muted p-4 text-center text-sm text-muted-foreground">
        <p>© {new Date().getFullYear()} UMKM POS System | Version 1.0.0</p>
      </footer>
    </div>
  );
};

export default Home;
