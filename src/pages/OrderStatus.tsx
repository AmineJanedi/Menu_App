import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { doc, onSnapshot, setDoc, collection, addDoc } from "firebase/firestore";
import { db } from "../firebase/client";
import { Wheel } from "react-custom-roulette";

interface OrderItem {
  id: string;
  name: string;
  quantity: number;
  price: number;
  note?: string;
}

interface Order {
  id: string;
  tableNumber: string;
  items: OrderItem[];
  total: number;
  status: string;
  appliedPromo?: string;
}

const OrderStatus: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [mustSpin, setMustSpin] = useState(false);
  const [prizeNumber, setPrizeNumber] = useState(0);
  const [promoApplied, setPromoApplied] = useState(false);

  const data = [
    { option: "-5% pour la prochaine visite" },
    { option: "-10% pour la prochaine visite" },
    { option: "0% réduction" },
  ];

  useEffect(() => {
    if (!id) return;
    const unsub = onSnapshot(doc(db, "orders", id), (docSnap) => {
      if (docSnap.exists()) {
        setOrder({ id: docSnap.id, ...(docSnap.data() as Omit<Order, "id">) });
        if ((docSnap.data() as any).appliedPromo) setPromoApplied(true);
      }
    });
    return () => unsub();
  }, [id]);

  const handleSpin = async () => {
    const newPrizeNumber = Math.floor(Math.random() * data.length);
    setPrizeNumber(newPrizeNumber);
    setMustSpin(true);

    // générer le code promo aléatoire
    const code = `PROMO-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

    // attendre que la roue s'arrête avant d'appliquer le code
    setTimeout(async () => {
      if (!order) return;

      const selectedOption = data[newPrizeNumber].option;
      let discount = 0;
      if (selectedOption.includes("5%")) discount = 5;
      if (selectedOption.includes("10%")) discount = 10;

      const newTotal = order.total - (order.total * discount) / 100;

      // mettre à jour la commande avec le code promo et le nouveau total
      await setDoc(doc(db, "orders", order.id), {
        ...order,
        appliedPromo: code,
        total: newTotal,
      });

      // enregistrer le code promo dans la table adminPromoCodes
      await addDoc(collection(db, "adminPromoCodes"), {
        code,
        discount,
        orderId: order.id,
        createdAt: new Date(),
      });

      setPromoApplied(true);
      alert(`Vous avez gagné ${selectedOption} ! Votre code promo : ${code}`);
    }, 4000); // délai pour correspondre à l'animation roue
  };

  if (!order) return <div className="p-6 text-center">Chargement de la commande...</div>;

  return (
    <div className="max-w-md mx-auto mt-8 p-4 bg-white shadow rounded">
      <h2 className="text-xl font-bold mb-2">Commande #{order.id}</h2>
      <p className="mb-2">Table: {order.tableNumber}</p>
      <p className="mb-4 font-semibold">
        Statut:{" "}
        <span className={order.status === "served" ? "text-green-600" : "text-yellow-600"}>
          {order.status}
        </span>
      </p>

      <div className="space-y-2 mb-4">
        {order.items.map((item) => (
          <div key={item.id} className="flex justify-between">
            <div>
              {item.name} x{item.quantity}{" "}
              {item.note && <span className="text-gray-500 text-sm">({item.note})</span>}
            </div>
            <div>{(item.price * item.quantity).toFixed(2)} TND</div>
          </div>
        ))}
      </div>

      <div className="font-bold text-right text-lg mb-6">
        Total: {order.total.toFixed(2)} TND
      </div>

      {order.status === "pending" && !promoApplied && (
        <div className="text-center">
          <p className="mb-4 font-semibold">Félicitations ! Tentez votre réduction :</p>
          <Wheel
            mustStartSpinning={mustSpin}
            prizeNumber={prizeNumber}
            data={data}
            backgroundColors={["#ffeb3b", "#f44336", "#ccc"]}
            textColors={["#000"]}
            onStopSpinning={() => {}}
          />
          <button
            onClick={handleSpin}
            className="mt-4 px-4 py-2 bg-primary text-white rounded hover:bg-primary/90"
          >
            Tourner la roue
          </button>
        </div>
      )}

      {promoApplied && (
        <div className="text-center mt-4 p-3 bg-green-100 text-green-800 rounded">
          Vous avez gagné {data[prizeNumber].option} <br />
          Votre code promo : {order.appliedPromo} <br />
          Date et heure : {new Date().toLocaleString()}
        </div>
      )}
    </div>
  );
};

export default OrderStatus;