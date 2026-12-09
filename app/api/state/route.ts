import { api, getAdmin, getMember, getTenant, loadBaskets, loadFranchises, loadMembers, loadOrders, loadProducts, loadReservations, loadSlides, recentAddresses } from "../../server";
import { HQ } from "../../tenant";

// everything the store needs on load, trimmed to what this visitor may see
export const GET = api(async () => {
  const t = await getTenant();
  const admin = await getAdmin(t);
  const member = admin ? null : await getMember();
  const [products, baskets, slides, reservations] = await Promise.all([loadProducts(t.id), loadBaskets(t.id), loadSlides(t.id), loadReservations(t.id, admin ? true : member?.id ?? false)]);
  return {
    tenant: t.slug,
    settings: { fruitsEnabled: t.fruitsEnabled, bankAccount: process.env.BANK_ACCOUNT ?? "" },
    products,
    baskets,
    slides,
    reservations,
    user: admin ?? (member && { id: String(member.id), name: member.name, role: "customer" }),
    profile: member && { phone: member.phone, addresses: await recentAddresses(member.id) },
    orders: admin ? await loadOrders(t.id) : member ? await loadOrders(t.id, undefined, member.id) : [],
    members: admin ? await loadMembers(t) : [],
    franchises: admin && t.slug === HQ ? await loadFranchises() : [],
  };
});
