"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";

/** Short fade between pages. Starts partly visible so nothing ever flashes empty. */
export default function Template({ children }: { children: ReactNode }) {
  return (
    <motion.div initial={{ opacity: 0.35 }} animate={{ opacity: 1 }} transition={{ duration: 0.22, ease: "easeOut" }}>
      {children}
    </motion.div>
  );
}
