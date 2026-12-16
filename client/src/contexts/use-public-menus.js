import { useEffect, useState } from "react";
import { buildMenuOffer, fetchPublicMenus } from "@/_assets/utils/menu-display.utils";

export default function usePublicMenus() {
  const [state, setState] = useState({ menus: [], loading: true, error: false });

  useEffect(() => {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL;
    const restaurantId = process.env.NEXT_PUBLIC_RESTAURANT_ID;
    if (!apiUrl || !restaurantId) {
      setState({ menus: [], loading: false, error: true });
      return;
    }

    const controller = new AbortController();
    fetchPublicMenus(apiUrl, restaurantId, controller.signal)
      .then((menus) => {
        if (!controller.signal.aborted) {
          setState({ menus: menus.map(buildMenuOffer), loading: false, error: false });
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setState({ menus: [], loading: false, error: true });
        }
      });

    return () => controller.abort();
  }, []);

  return state;
}
