import React, { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search, ShoppingBag } from "lucide-react";

interface Product {
  id: string;
  name: string;
  price: number;
  category: string;
  imageUrl: string;
  code: string;
}

interface ProductSelectionProps {
  onProductSelect: (product: Product) => void;
}

const ProductSelection = ({
  onProductSelect = () => {},
}: ProductSelectionProps) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");

  // Mock data for categories and products
  const categories = [
    { id: "all", name: "Semua" },
    { id: "food", name: "Makanan" },
    { id: "beverage", name: "Minuman" },
    { id: "snack", name: "Camilan" },
    { id: "household", name: "Rumah Tangga" },
    { id: "personal", name: "Perawatan Pribadi" },
  ];

  const products: Product[] = [
    {
      id: "1",
      name: "Indomie Goreng",
      price: 3500,
      category: "food",
      imageUrl:
        "https://images.unsplash.com/photo-1612929633738-8fe44f7ec841?w=200&q=80",
      code: "F001",
    },
    {
      id: "2",
      name: "Teh Botol Sosro",
      price: 5000,
      category: "beverage",
      imageUrl:
        "https://images.unsplash.com/photo-1571934811356-5cc061b6821f?w=200&q=80",
      code: "B001",
    },
    {
      id: "3",
      name: "Chitato",
      price: 10000,
      category: "snack",
      imageUrl:
        "https://images.unsplash.com/photo-1613919113640-25732ec5e61f?w=200&q=80",
      code: "S001",
    },
    {
      id: "4",
      name: "Sabun Lifebuoy",
      price: 4500,
      category: "personal",
      imageUrl:
        "https://images.unsplash.com/photo-1584305574647-0cc949a2bb9f?w=200&q=80",
      code: "P001",
    },
    {
      id: "5",
      name: "Sapu Lantai",
      price: 25000,
      category: "household",
      imageUrl:
        "https://images.unsplash.com/photo-1603050927325-6129c0c564b5?w=200&q=80",
      code: "H001",
    },
    {
      id: "6",
      name: "Mie Sedaap",
      price: 3200,
      category: "food",
      imageUrl:
        "https://images.unsplash.com/photo-1612929633738-8fe44f7ec841?w=200&q=80",
      code: "F002",
    },
    {
      id: "7",
      name: "Coca Cola",
      price: 6000,
      category: "beverage",
      imageUrl:
        "https://images.unsplash.com/photo-1554866585-cd94860890b7?w=200&q=80",
      code: "B002",
    },
    {
      id: "8",
      name: "Taro",
      price: 8500,
      category: "snack",
      imageUrl:
        "https://images.unsplash.com/photo-1613919113640-25732ec5e61f?w=200&q=80",
      code: "S002",
    },
  ];

  // Filter products based on active category and search query
  const filteredProducts = products.filter((product) => {
    const matchesCategory =
      activeCategory === "all" || product.category === activeCategory;
    const matchesSearch =
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.code.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && (searchQuery === "" || matchesSearch);
  });

  // Format price to IDR
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
    }).format(price);
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-4 h-full flex flex-col">
      <div className="mb-4">
        <div className="relative">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Cari produk berdasarkan nama atau kode..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      <Tabs
        defaultValue="all"
        value={activeCategory}
        onValueChange={setActiveCategory}
        className="flex-1 flex flex-col"
      >
        <TabsList className="grid grid-cols-3 md:grid-cols-6 mb-4">
          {categories.map((category) => (
            <TabsTrigger
              key={category.id}
              value={category.id}
              className="text-sm"
            >
              {category.name}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value={activeCategory} className="flex-1 overflow-y-auto">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {filteredProducts.map((product) => (
              <Card
                key={product.id}
                className="overflow-hidden cursor-pointer hover:shadow-lg transition-shadow"
                onClick={() => onProductSelect(product)}
              >
                <div className="aspect-square relative">
                  <img
                    src={product.imageUrl}
                    alt={product.name}
                    className="object-cover w-full h-full"
                  />
                </div>
                <CardContent className="p-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-medium text-sm truncate">
                        {product.name}
                      </h3>
                      <p className="text-xs text-muted-foreground">
                        {product.code}
                      </p>
                      <p className="font-semibold mt-1">
                        {formatPrice(product.price)}
                      </p>
                    </div>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="p-1 h-auto"
                      onClick={(e) => {
                        e.stopPropagation();
                        onProductSelect(product);
                      }}
                    >
                      <ShoppingBag className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {filteredProducts.length === 0 && (
            <div className="flex flex-col items-center justify-center h-40 text-muted-foreground">
              <p>Tidak ada produk ditemukan</p>
              <p className="text-sm">
                Coba kata kunci lain atau pilih kategori berbeda
              </p>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default ProductSelection;
