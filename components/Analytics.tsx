"use client";

import { usePathname } from "next/navigation";
import { GoogleAnalytics } from "@next/third-parties/google";

/**
 * Google Analytics en toda la web salvo en la vista previa: su dirección lleva la
 * firma que da acceso al borrador y no debe enviarse a terceros.
 */
export default function Analytics() {
  const pathname = usePathname();
  if (pathname === "/preview") return null;
  return <GoogleAnalytics gaId="G-FEFNYNTTFF" />;
}
