import React, { useState } from "react";
import { Trash2, Minus, Plus, Percent, DollarSign } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";

interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  discount?: {
    type: "percentage" | "fixed";
    value: number;
  };
}

interface CartDisplayProps {
  items?: CartItem[];
  onUpdateQuantity?: (id: string, quantity: number) => void;
  onRemoveItem?: (id: string) => void;
  onApplyItemDiscount?: (
    id: string,
    discountType: "percentage" | "fixed",
    value: number,
  ) => void;
  onApplyTransactionDiscount?: (
    discountType: "percentage" | "fixed",
    value: number,
  ) => void;
}

const CartDisplay = ({
  items = [
    { id: "1", name: "Nasi Goreng", price: 25000, quantity: 2 },
    { id: "2", name: "Es Teh Manis", price: 5000, quantity: 3 },
    { id: "3", name: "Ayam Goreng", price: 15000, quantity: 1 },
  ],
  onUpdateQuantity = () => {},
  onRemoveItem = () => {},
  onApplyItemDiscount = () => {},
  onApplyTransactionDiscount = () => {},
}: CartDisplayProps) => {
  const [isItemDiscountDialogOpen, setIsItemDiscountDialogOpen] =
    useState(false);
  const [isTransactionDiscountDialogOpen, setIsTransactionDiscountDialogOpen] =
    useState(false);
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [discountType, setDiscountType] = useState<"percentage" | "fixed">(
    "percentage",
  );
  const [discountValue, setDiscountValue] = useState<string>("");

  // Calculate subtotal before any discounts
  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );

  // Calculate item discounts
  const itemDiscountsTotal = items.reduce((sum, item) => {
    if (!item.discount) return sum;

    const itemTotal = item.price * item.quantity;
    if (item.discount.type === "percentage") {
      return sum + (itemTotal * item.discount.value) / 100;
    } else {
      return sum + item.discount.value;
    }
  }, 0);

  // For demo purposes, assume a transaction discount of 5%
  const transactionDiscount = 0;

  // Calculate final total
  const total = subtotal - itemDiscountsTotal - transactionDiscount;

  const handleApplyItemDiscount = () => {
    if (selectedItemId && discountValue && parseFloat(discountValue) > 0) {
      onApplyItemDiscount(
        selectedItemId,
        discountType,
        parseFloat(discountValue),
      );
      setIsItemDiscountDialogOpen(false);
      setDiscountValue("");
    }
  };

  const handleApplyTransactionDiscount = () => {
    if (discountValue && parseFloat(discountValue) > 0) {
      onApplyTransactionDiscount(discountType, parseFloat(discountValue));
      setIsTransactionDiscountDialogOpen(false);
      setDiscountValue("");
    }
  };

  const openItemDiscountDialog = (itemId: string) => {
    setSelectedItemId(itemId);
    setDiscountType("percentage");
    setDiscountValue("");
    setIsItemDiscountDialogOpen(true);
  };

  const openTransactionDiscountDialog = () => {
    setDiscountType("percentage");
    setDiscountValue("");
    setIsTransactionDiscountDialogOpen(true);
  };

  return (
    <Card className="w-full h-full bg-white">
      <CardHeader className="pb-2">
        <CardTitle className="text-xl font-bold">Keranjang Belanja</CardTitle>
      </CardHeader>

      <CardContent className="p-0">
        <ScrollArea className="h-[350px] px-4">
          {items.length === 0 ? (
            <div className="flex items-center justify-center h-full text-muted-foreground">
              Keranjang kosong
            </div>
          ) : (
            <div className="space-y-4">
              {items.map((item) => {
                const itemTotal = item.price * item.quantity;
                let discountedPrice = itemTotal;

                if (item.discount) {
                  if (item.discount.type === "percentage") {
                    discountedPrice =
                      itemTotal - (itemTotal * item.discount.value) / 100;
                  } else {
                    discountedPrice = itemTotal - item.discount.value;
                  }
                }

                return (
                  <div key={item.id} className="flex flex-col space-y-2">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="font-medium">{item.name}</div>
                        <div className="text-sm text-muted-foreground">
                          Rp {item.price.toLocaleString("id-ID")} x{" "}
                          {item.quantity}
                        </div>
                        {item.discount && (
                          <div className="text-xs text-green-600">
                            Diskon:{" "}
                            {item.discount.type === "percentage"
                              ? `${item.discount.value}%`
                              : `Rp ${item.discount.value.toLocaleString("id-ID")}`}
                          </div>
                        )}
                      </div>

                      <div className="text-right">
                        <div className="font-medium">
                          {item.discount ? (
                            <>
                              <span className="text-xs line-through text-muted-foreground mr-1">
                                Rp {itemTotal.toLocaleString("id-ID")}
                              </span>
                              <span>
                                Rp {discountedPrice.toLocaleString("id-ID")}
                              </span>
                            </>
                          ) : (
                            <span>Rp {itemTotal.toLocaleString("id-ID")}</span>
                          )}
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-6 px-1 text-xs text-blue-600"
                          onClick={() => openItemDiscountDialog(item.id)}
                        >
                          Tambah Diskon
                        </Button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 rounded-full"
                        onClick={() => onRemoveItem(item.id)}
                      >
                        <Trash2 className="h-4 w-4 text-red-500" />
                      </Button>

                      <div className="flex items-center space-x-2">
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-8 w-8 rounded-full"
                          onClick={() =>
                            onUpdateQuantity(
                              item.id,
                              Math.max(1, item.quantity - 1),
                            )
                          }
                          disabled={item.quantity <= 1}
                        >
                          <Minus className="h-3 w-3" />
                        </Button>

                        <span className="w-8 text-center">{item.quantity}</span>

                        <Button
                          variant="outline"
                          size="icon"
                          className="h-8 w-8 rounded-full"
                          onClick={() =>
                            onUpdateQuantity(item.id, item.quantity + 1)
                          }
                        >
                          <Plus className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>

                    <Separator />
                  </div>
                );
              })}
            </div>
          )}
        </ScrollArea>
      </CardContent>

      <CardFooter className="flex flex-col space-y-4 pt-4">
        <div className="w-full space-y-2">
          <div className="flex justify-between text-sm">
            <span>Subtotal:</span>
            <span>Rp {subtotal.toLocaleString("id-ID")}</span>
          </div>

          {itemDiscountsTotal > 0 && (
            <div className="flex justify-between text-sm text-green-600">
              <span>Diskon Item:</span>
              <span>- Rp {itemDiscountsTotal.toLocaleString("id-ID")}</span>
            </div>
          )}

          {transactionDiscount > 0 && (
            <div className="flex justify-between text-sm text-green-600">
              <span>Diskon Transaksi:</span>
              <span>- Rp {transactionDiscount.toLocaleString("id-ID")}</span>
            </div>
          )}

          <Separator />

          <div className="flex justify-between font-bold">
            <span>Total:</span>
            <span>Rp {total.toLocaleString("id-ID")}</span>
          </div>
        </div>

        <Button
          variant="outline"
          className="w-full"
          onClick={openTransactionDiscountDialog}
        >
          Tambah Diskon Transaksi
        </Button>
      </CardFooter>

      {/* Item Discount Dialog */}
      <Dialog
        open={isItemDiscountDialogOpen}
        onOpenChange={setIsItemDiscountDialogOpen}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Tambah Diskon Item</DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <RadioGroup
              value={discountType}
              onValueChange={(value) =>
                setDiscountType(value as "percentage" | "fixed")
              }
              className="flex space-x-4"
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="percentage" id="percentage" />
                <Label htmlFor="percentage">Persentase (%)</Label>
              </div>

              <div className="flex items-center space-x-2">
                <RadioGroupItem value="fixed" id="fixed" />
                <Label htmlFor="fixed">Nominal (Rp)</Label>
              </div>
            </RadioGroup>

            <div className="flex items-center space-x-2">
              {discountType === "percentage" ? (
                <div className="relative w-full">
                  <Percent className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    type="number"
                    placeholder="0"
                    className="pl-10"
                    value={discountValue}
                    onChange={(e) => setDiscountValue(e.target.value)}
                  />
                </div>
              ) : (
                <div className="relative w-full">
                  <DollarSign className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    type="number"
                    placeholder="0"
                    className="pl-10"
                    value={discountValue}
                    onChange={(e) => setDiscountValue(e.target.value)}
                  />
                </div>
              )}
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsItemDiscountDialogOpen(false)}
            >
              Batal
            </Button>
            <Button onClick={handleApplyItemDiscount}>Terapkan</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Transaction Discount Dialog */}
      <Dialog
        open={isTransactionDiscountDialogOpen}
        onOpenChange={setIsTransactionDiscountDialogOpen}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Tambah Diskon Transaksi</DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <RadioGroup
              value={discountType}
              onValueChange={(value) =>
                setDiscountType(value as "percentage" | "fixed")
              }
              className="flex space-x-4"
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="percentage" id="t-percentage" />
                <Label htmlFor="t-percentage">Persentase (%)</Label>
              </div>

              <div className="flex items-center space-x-2">
                <RadioGroupItem value="fixed" id="t-fixed" />
                <Label htmlFor="t-fixed">Nominal (Rp)</Label>
              </div>
            </RadioGroup>

            <div className="flex items-center space-x-2">
              {discountType === "percentage" ? (
                <div className="relative w-full">
                  <Percent className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    type="number"
                    placeholder="0"
                    className="pl-10"
                    value={discountValue}
                    onChange={(e) => setDiscountValue(e.target.value)}
                  />
                </div>
              ) : (
                <div className="relative w-full">
                  <DollarSign className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    type="number"
                    placeholder="0"
                    className="pl-10"
                    value={discountValue}
                    onChange={(e) => setDiscountValue(e.target.value)}
                  />
                </div>
              )}
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsTransactionDiscountDialogOpen(false)}
            >
              Batal
            </Button>
            <Button onClick={handleApplyTransactionDiscount}>Terapkan</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
};

export default CartDisplay;
