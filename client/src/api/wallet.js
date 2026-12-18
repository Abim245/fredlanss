import api from "./axios";

export async function getWallet() {
  const res = await api.get("/wallet");
  return { balance: res.data.balance, transactions: res.data.transactions };
}
export async function withdraw(amountKobo) {
  const res = await api.post("/wallet/withdraw", { amount: amountKobo });
  return res.data;
}