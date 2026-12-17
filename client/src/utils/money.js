//Naira typed by the user -> kobo sent to the backend
export const toKobo = (naira) => Math.round(Number(naira) * 100);

export const formatNaira = (kobo) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: kobo % 100 === 0 ? 0 : 2,
  }).format(kobo / 100);