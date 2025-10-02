import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import {
  QrCode,
  Wallet,
  CreditCard,
  Printer,
  ArrowRight,
  Banknote,
} from "lucide-react";

interface PaymentProcessorProps {
  cartTotal?: number;
  onPaymentComplete?: (paymentDetails: PaymentDetails) => void;
  onPrintReceipt?: () => void;
}

interface PaymentDetails {
  method: string;
  amount: number;
  change?: number;
  reference?: string;
  walletType?: string;
}

const PaymentProcessor = ({
  cartTotal = 150000, // Default value for demonstration
  onPaymentComplete = () => {},
  onPrintReceipt = () => {},
}: PaymentProcessorProps) => {
  const [activeTab, setActiveTab] = useState("cash");
  const [cashReceived, setCashReceived] = useState("");
  const [walletType, setWalletType] = useState("gopay");
  const [paymentComplete, setPaymentComplete] = useState(false);
  const [paymentReference, setPaymentReference] = useState("");

  const handleCashPayment = () => {
    const cashAmount = parseFloat(cashReceived);
    if (isNaN(cashAmount) || cashAmount < cartTotal) return;

    const change = cashAmount - cartTotal;
    setPaymentComplete(true);
    onPaymentComplete({
      method: "cash",
      amount: cashAmount,
      change,
    });
  };

  const handleQRISPayment = () => {
    setPaymentComplete(true);
    onPaymentComplete({
      method: "qris",
      amount: cartTotal,
      reference: paymentReference,
    });
  };

  const handleWalletPayment = () => {
    setPaymentComplete(true);
    onPaymentComplete({
      method: "wallet",
      amount: cartTotal,
      walletType,
      reference: paymentReference,
    });
  };

  const handleBankTransfer = () => {
    setPaymentComplete(true);
    onPaymentComplete({
      method: "bank_transfer",
      amount: cartTotal,
      reference: paymentReference,
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const calculateChange = () => {
    const cashAmount = parseFloat(cashReceived);
    if (isNaN(cashAmount) || cashAmount < cartTotal) return 0;
    return cashAmount - cartTotal;
  };

  return (
    <Card className="w-full bg-white">
      <CardHeader>
        <CardTitle className="text-2xl">Pembayaran</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="mb-6">
          <h3 className="text-xl font-bold mb-2">
            Total: {formatCurrency(cartTotal)}
          </h3>
        </div>

        {!paymentComplete ? (
          <Tabs
            value={activeTab}
            onValueChange={setActiveTab}
            className="w-full"
          >
            <TabsList className="grid grid-cols-4 mb-6">
              <TabsTrigger
                value="cash"
                className="flex flex-col items-center gap-2 py-3"
              >
                <Banknote className="h-5 w-5" />
                <span>Tunai</span>
              </TabsTrigger>
              <TabsTrigger
                value="qris"
                className="flex flex-col items-center gap-2 py-3"
              >
                <QrCode className="h-5 w-5" />
                <span>QRIS</span>
              </TabsTrigger>
              <TabsTrigger
                value="wallet"
                className="flex flex-col items-center gap-2 py-3"
              >
                <Wallet className="h-5 w-5" />
                <span>E-Wallet</span>
              </TabsTrigger>
              <TabsTrigger
                value="bank"
                className="flex flex-col items-center gap-2 py-3"
              >
                <CreditCard className="h-5 w-5" />
                <span>Transfer Bank</span>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="cash" className="space-y-4">
              <div className="grid gap-4">
                <div>
                  <Label htmlFor="cash-amount">Jumlah Diterima</Label>
                  <Input
                    id="cash-amount"
                    type="number"
                    placeholder="0"
                    value={cashReceived}
                    onChange={(e) => setCashReceived(e.target.value)}
                    className="text-xl h-12"
                  />
                </div>

                {parseFloat(cashReceived) >= cartTotal && (
                  <div className="bg-green-50 p-4 rounded-md">
                    <p className="text-green-700 font-medium">Kembalian:</p>
                    <p className="text-2xl font-bold text-green-700">
                      {formatCurrency(calculateChange())}
                    </p>
                  </div>
                )}

                <Button
                  onClick={handleCashPayment}
                  disabled={
                    parseFloat(cashReceived) < cartTotal ||
                    isNaN(parseFloat(cashReceived))
                  }
                  size="lg"
                  className="w-full mt-4"
                >
                  Proses Pembayaran <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </TabsContent>

            <TabsContent value="qris" className="space-y-4">
              <div className="flex flex-col items-center justify-center space-y-4">
                <div className="bg-gray-100 p-4 rounded-lg w-64 h-64 flex items-center justify-center">
                  <img
                    src="https://api.dicebear.com/7.x/avataaars/svg?seed=qris"
                    alt="QRIS Code"
                    className="w-full h-full object-contain"
                  />
                </div>
                <p className="text-center text-sm text-gray-500">
                  Scan kode QR dengan aplikasi pembayaran Anda
                </p>

                <div className="w-full">
                  <Label htmlFor="qris-reference">
                    Referensi Pembayaran (Opsional)
                  </Label>
                  <Input
                    id="qris-reference"
                    placeholder="Masukkan nomor referensi"
                    value={paymentReference}
                    onChange={(e) => setPaymentReference(e.target.value)}
                  />
                </div>

                <Button
                  onClick={handleQRISPayment}
                  size="lg"
                  className="w-full mt-4"
                >
                  Konfirmasi Pembayaran <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </TabsContent>

            <TabsContent value="wallet" className="space-y-4">
              <div className="grid gap-4">
                <div>
                  <Label>Pilih E-Wallet</Label>
                  <RadioGroup
                    value={walletType}
                    onValueChange={setWalletType}
                    className="grid grid-cols-2 gap-4 mt-2"
                  >
                    <div className="flex items-center space-x-2 border rounded-md p-3">
                      <RadioGroupItem value="gopay" id="gopay" />
                      <Label htmlFor="gopay" className="font-medium">
                        GoPay
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2 border rounded-md p-3">
                      <RadioGroupItem value="ovo" id="ovo" />
                      <Label htmlFor="ovo" className="font-medium">
                        OVO
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2 border rounded-md p-3">
                      <RadioGroupItem value="dana" id="dana" />
                      <Label htmlFor="dana" className="font-medium">
                        DANA
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2 border rounded-md p-3">
                      <RadioGroupItem value="shopeepay" id="shopeepay" />
                      <Label htmlFor="shopeepay" className="font-medium">
                        ShopeePay
                      </Label>
                    </div>
                  </RadioGroup>
                </div>

                <div>
                  <Label htmlFor="wallet-reference">Referensi Pembayaran</Label>
                  <Input
                    id="wallet-reference"
                    placeholder="Masukkan nomor referensi"
                    value={paymentReference}
                    onChange={(e) => setPaymentReference(e.target.value)}
                  />
                </div>

                <Button
                  onClick={handleWalletPayment}
                  size="lg"
                  className="w-full mt-4"
                  disabled={!paymentReference}
                >
                  Proses Pembayaran <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </TabsContent>

            <TabsContent value="bank" className="space-y-4">
              <div className="grid gap-4">
                <div className="bg-blue-50 p-4 rounded-md">
                  <h3 className="font-medium text-blue-800 mb-2">
                    Informasi Transfer Bank
                  </h3>
                  <p className="text-sm text-blue-700">Bank BCA: 1234567890</p>
                  <p className="text-sm text-blue-700">A/N: UMKM Sejahtera</p>
                  <p className="text-sm text-blue-700 mt-2">
                    Jumlah: {formatCurrency(cartTotal)}
                  </p>
                </div>

                <div>
                  <Label htmlFor="bank-reference">Referensi Pembayaran</Label>
                  <Input
                    id="bank-reference"
                    placeholder="Masukkan nomor referensi"
                    value={paymentReference}
                    onChange={(e) => setPaymentReference(e.target.value)}
                  />
                </div>

                <Button
                  onClick={handleBankTransfer}
                  size="lg"
                  className="w-full mt-4"
                  disabled={!paymentReference}
                >
                  Konfirmasi Pembayaran <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </TabsContent>
          </Tabs>
        ) : (
          <div className="space-y-6">
            <div className="bg-green-50 p-6 rounded-lg text-center">
              <h3 className="text-xl font-bold text-green-700 mb-2">
                Pembayaran Berhasil!
              </h3>
              <p className="text-green-600">Transaksi telah selesai</p>
            </div>

            <Separator />

            <div className="flex justify-center">
              <Button
                onClick={onPrintReceipt}
                variant="outline"
                size="lg"
                className="flex items-center gap-2"
              >
                <Printer className="h-5 w-5" />
                Cetak Struk
              </Button>
            </div>

            <div className="flex justify-center">
              <Button onClick={() => setPaymentComplete(false)} variant="ghost">
                Transaksi Baru
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default PaymentProcessor;
