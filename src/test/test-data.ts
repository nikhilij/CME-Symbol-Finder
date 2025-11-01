import { loadCMEProducts } from "@/lib/data";

const data = loadCMEProducts();
console.log("Total products:", data.length);

const lo = data.find((p) => p.Globex === "LO");
console.log("\nCrude Oil Options (LO):", lo);
