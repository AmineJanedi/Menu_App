import React from "react";
import type { CartItem } from "../types";

interface CartProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQuantity: (id: string, quantity: number) => void;
  onUpdateNote: (id: string, note: string) => void;
  onRemoveItem: (id: string) => void;
  onConfirmOrder: () => void;
  isSaving: boolean;
    tableNumber: string;                    // ← ajouté
  setTableNumber: (value: string) => void; // ← ajouté
}

const Cart: React.FC<CartProps> = ({
  isOpen,
  onClose,
  items,
  onUpdateQuantity,
  onUpdateNote,
  onRemoveItem,
  onConfirmOrder,
  isSaving,
   tableNumber,      // ← ajouté ici
  setTableNumber,   // ← ajouté ici
}) => {
  if (!isOpen) return null;

  const total = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-end z-50">
      <div className="w-full sm:w-[400px] bg-white h-full shadow-lg flex flex-col">
        
        {/* HEADER */}
        <div className="flex justify-between items-center p-4 border-b">
          <h2 className="text-lg font-semibold">Votre Panier</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-black text-xl"
          >
            ✕
          </button>
        </div>

        {/* ITEMS */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {items.length === 0 && (
            <p className="text-gray-500 text-center">
              Votre panier est vide
            </p>
          )}

          {items.map((item) => (
            <div
              key={item.id}
              className="border rounded-lg p-3 space-y-2"
            >
              <div className="flex justify-between">
                <h3 className="font-medium">{item.name}</h3>
                <button
                  onClick={() => onRemoveItem(item.id)}
                  className="text-red-500 text-sm"
                >
                  Supprimer
                </button>
              </div>

              {/* Quantity */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() =>
                    onUpdateQuantity(item.id, item.quantity - 1)
                  }
                  className="px-2 bg-gray-200 rounded"
                >
                  -
                </button>

                <span>{item.quantity}</span>

                <button
                  onClick={() =>
                    onUpdateQuantity(item.id, item.quantity + 1)
                  }
                  className="px-2 bg-gray-200 rounded"
                >
                  +
                </button>
              </div>

              {/* Note */}
              <textarea
                placeholder="Ajouter une note..."
                value={item.note}
                onChange={(e) =>
                  onUpdateNote(item.id, e.target.value)
                }
                className="w-full border rounded p-2 text-sm"
              />

              <div className="text-right font-medium">
                {(item.price * item.quantity).toFixed(2)} TND
              </div>
            </div>
          ))}
        </div>

        {/* FOOTER */}
        <div className="border-t p-4 space-y-3">
          <div className="flex justify-between font-semibold text-lg">
            <span>Total</span>
            <span>{total.toFixed(2)} TND</span>
          </div>
<div className="mb-3">
  <label className="text-sm font-medium text-gray-700">Numéro de table :</label>
 <input
  type="text"
  value={tableNumber}
  onChange={(e) => setTableNumber(e.target.value)}
  placeholder="Ex: 12"
/>
</div>
          <button
            onClick={onConfirmOrder}
            disabled={items.length === 0 || isSaving}
            className="w-full bg-black text-white py-3 rounded-lg disabled:bg-gray-400"
          >
            {isSaving ? "Enregistrement..." : "Confirmer la commande"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Cart;