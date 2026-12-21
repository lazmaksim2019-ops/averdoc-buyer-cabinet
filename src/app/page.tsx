import { getOrder } from "@/lib/order-repository";
import { formatInt } from "@/lib/money";
import { TopBar } from "@/components/TopBar";
import { HomeClient } from "@/components/HomeClient";

export default function Home({
  searchParams
}: {
  searchParams?: { state?: string };
}) {
  const order = getOrder();
  return (
    <>
      <TopBar />
      <HomeClient order={order} initialState={searchParams?.state} />
      <footer>
        Учебный прототип кабинета покупателя. Все реквизиты, суммы и
        документы вымышленные и не предназначены для реальных платежей.{" "}
        Заявка №853933.
      </footer>
    </>
  );
}
