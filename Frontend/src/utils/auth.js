export const roleOf = u =>
  String(u?.role ?? u?.userRole ?? u?.accountType ?? u?.type ?? 'BUYER').toUpperCase();

export const seller = u =>
  Boolean(u) && ['SELLER', 'ROLE_SELLER', 'MERCHANT'].includes(roleOf(u));

export const buyer = u => Boolean(u) && !seller(u);

export const userId = u => u?.id ?? u?.userId ?? u?.user_id;

export const displayName = u =>
  u?.name ?? u?.fullName ?? u?.username ?? u?.email?.split('@')[0] ?? 'there';
