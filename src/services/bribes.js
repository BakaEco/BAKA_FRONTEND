import api from "../lib/api";

export async function fetchBribesOverview({
  wallet,
  pid,
  status,
  cursor,
  limit = 20,
}) {
  const { data } = await api.get("/bribes/overview", {
    params: { wallet, pid, status, cursor, limit },
  });
  return data;
}

export async function fetchMyBribes(params) {
  const { data } = await api.get("/bribes/mine", { params });
  return data;
}

export async function fetchIncomingBribes(params) {
  const { data } = await api.get("/bribes/incoming", { params });
  return data;
}
