import api from "./api";

// normalize any backend variations into a single shape
export function normalizeProfile(resp) {
  const data = resp?.data || {};
  const user =
    data.user ||
    data.profile ||
    data.userProfile?.user ||
    data.userProfile ||
    data.result ||
    null;

  // common fields
  const address = (
    user?.address ||
    user?.walletAddress ||
    user?.wallet ||
    ""
  ).toLowerCase();

  const name =
    user?.name || user?.username || user?.nickname || "USER NICK NAME";
  const status = user?.status || user?.tagline || "Status Quo";

  const avatarUrl =
    user?.avatar?.imageUrl || user?.avatarUrl || user?.avatar || "";

  const nftCount =
    Number(user?.bakaCount || 0) ||
    (Array.isArray(user?.nfts) ? user.nfts.length : 0) ||
    (Array.isArray(data?.nfts) ? data.nfts.length : 0);

  const nfts = Array.isArray(user?.nfts)
    ? user.nfts
    : Array.isArray(data?.nfts)
    ? data.nfts
    : [];

  return {
    raw: user,
    address,
    name,
    status,
    avatarUrl,
    bakaCount: nftCount,
    nfts,
    isBakaHolder: nftCount > 0,
  };
}

const cache = new Map();

export async function getProfile(address) {
  const key = String(address || "").toLowerCase();
  if (!key) return null;

  if (cache.has(key)) return cache.get(key);

  try {
    const resp = await api.get("/user/profile", { params: { address: key } });
    const prof = normalizeProfile(resp);
    cache.set(key, prof);
    return prof;
  } catch {
    const fallback = {
      raw: null,
      address: key,
      name: "USER NICK NAME",
      status: "Status Quo",
      avatarUrl: "",
      bakaCount: 0,
      nfts: [],
      isBakaHolder: false,
    };
    cache.set(key, fallback);
    return fallback;
  }
}
