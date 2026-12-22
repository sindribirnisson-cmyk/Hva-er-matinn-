// Gagnalag. Sama viðmót fyrir prufuham (localStorage) og Supabase,
// svo restin af appinu þarf ekki að vita hvort er í notkun.
import { SUPABASE_URL, SUPABASE_ANON_KEY } from "./config.js";

export const uid = () =>
  (globalThis.crypto && crypto.randomUUID) ? crypto.randomUUID()
  : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, c => {
      const r = Math.random() * 16 | 0; return (c === "x" ? r : (r & 3 | 8)).toString(16);
    });

export async function createStore() {
  // Bara reynt ef slóðin er alvöru vefslóð. Annars var Supabase-safnið sótt af netinu í hvert sinn sem appið opnaðist,
  // bara til að mistakast, sem tafði ræsingu (og enn meira á lélegu neti).
  if (/^https:\/\//.test(SUPABASE_URL) && SUPABASE_ANON_KEY) {
    try { return await supabaseStore(); }
    catch (e) { console.warn("Supabase tókst ekki, nota prufuham", e); }
  }
  return localStore();
}

/* =================== Prufuhamur =================== */
function localStore() {
  const KEY = "km-local-v1", BK = "km-local-backup";
  const listeners = new Set();
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch (e) { return null; } };
  let mem = read();
  const save = () => {
    try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) {}
    try { bc && bc.postMessage("changed"); } catch (e) {}
    setTimeout(() => listeners.forEach(f => f()), 0);
  };
  let bc = null;
  try { bc = new BroadcastChannel("km-local"); bc.onmessage = () => { mem = read(); listeners.forEach(f => f()); }; } catch (e) {}

  const blank = () => ({ household: null, members: [], entries: {}, routines: {}, meta: {}, ideas: {}, wishes: {}, nudges: {}, pets: {} });

  return {
    mode: "local",
    householdId: () => mem && mem.household ? mem.household.id : null,
    async load(dates, today) {
      if (!mem || !mem.household) return null;
      const entries = {}, meta = {};
      dates.forEach(d => { if (mem.meta[d]) meta[d] = mem.meta[d]; });
      Object.values(mem.entries).forEach(e => { if (dates.includes(e.date)) entries[e.member_id + "_" + e.date] = e; });
      return {
        household: mem.household,
        members: mem.members.filter(m => !m.archived),
        entries, meta,
        routines: { ...mem.routines },
        ideas: Object.values(mem.ideas).filter(i => !i.archived),
        wishes: Object.values(mem.wishes).filter(w => dates.includes(w.date)),
        nudges: Object.values(mem.nudges || {}).filter(n => dates.includes(n.date)),
        pets: Object.values(mem.pets || {}).filter(p => !p.archived)
      };
    },
    subscribe(cb) { listeners.add(cb); return () => listeners.delete(cb); },
    async createHousehold(name, members) {
      const code = Math.random().toString(36).slice(2, 8).toUpperCase();
      mem = blank();
      mem.household = { id: uid(), name, invite_code: code };
      mem.members = members.map(m => ({ ...m, household_id: mem.household.id, archived: false }));
      save();
      return mem.household.id;
    },
    async joinHousehold() { throw new Error("Í prufuham er ekki hægt að ganga í heimili. Tengdu Supabase fyrst."); },
    leave() { try { localStorage.removeItem(KEY); } catch (e) {} mem = null; },
    // Prufukeyrsla á nýskráningu: núverandi heimili er geymt til hliðar og má sækja aftur.
    snapshot() { try { if (mem && mem.household) localStorage.setItem(BK, JSON.stringify(mem)); } catch (e) {} },
    hasBackup() { try { return !!localStorage.getItem(BK); } catch (e) { return false; } },
    restore() { try { const b = localStorage.getItem(BK); if (b) { localStorage.setItem(KEY, b); localStorage.removeItem(BK); } } catch (e) {} mem = read(); save(); },
    dropBackup() { try { localStorage.removeItem(BK); } catch (e) {} },
    async upsertEntry(e) { mem.entries[e.member_id + "_" + e.date] = { ...e, updated_at: e.updated_at || new Date().toISOString() }; save(); },
    // Saga fyrir fjölskyldutölur: allt frá og með dagsetningunni "from" til dagsins í dag.
    async loadHistory(from, today) {
      const inR = d => d >= from && d <= today;
      return {
        entries: Object.values(mem.entries).filter(e => inR(e.date)),
        wishes: Object.values(mem.wishes).filter(w => inR(w.date) && w.active),
        meta: Object.values(mem.meta).filter(m => inR(m.date)),
        ideas: Object.values(mem.ideas)
      };
    },
    // Margar færslur í einu (sýnisaga), vistað einu sinni.
    async bulk(fn) { fn(mem); save(); },
    async setAvatar(id, av) { const m = mem.members.find(x => x.id === id); if (m) { m.avatar = av; save(); } },
    async updateMember(id, patch) { const m = mem.members.find(x => x.id === id); if (m) { Object.assign(m, patch); save(); } },
    // Nýr í fjölskyldunni eftir nýskráningu (t.d. amma sem býr hjá ykkur)
    async addMember(m) { mem.members.push({ ...m, household_id: mem.household.id, archived: false }); save(); },
    // Gæludýr fjölskyldunnar. Aldrei eytt, bara merkt archived.
    async upsertPet(p) { (mem.pets ||= {})[p.id] = { ...p }; save(); },
    async setMascot(m) { mem.household.mascot = m; save(); },
    // Fataskápur krúttsins: { on: valinn hlutur, n: kvöld saman frá upphafi, upto: síðasti dagur sem var talinn }
    async setWear(w) { mem.household.wear = w; save(); },
    async upsertRoutine(r) { mem.routines[r.member_id + "_" + r.weekday] = { ...r }; save(); },
    async upsertMeta(m) { mem.meta[m.date] = { ...m }; save(); },
    async insertIdea(i) { mem.ideas[i.id] = { last_cooked: null, archived: false, ...i }; save(); },
    async updateIdea(id, patch) { if (mem.ideas[id]) Object.assign(mem.ideas[id], patch); save(); },
    async upsertWish(w) { mem.wishes[w.idea_id + "_" + w.member_id + "_" + w.date] = { ...w }; save(); },
    async clearWishes(ideaId, date) {
      Object.values(mem.wishes).forEach(w => { if (w.idea_id === ideaId && w.date === date) w.active = false; });
      save();
    },
    async setAdmin(id) { mem.members.forEach(m => m.is_admin = m.id === id); save(); },
    // Áminningar ("Hverja vantar?"). Í prufuham birtast þær bara í þessum vafra.
    async sendNudge(n) { (mem.nudges ||= {})[n.id] = { ...n }; save(); },
    async seenNudge(id) { if (mem.nudges && mem.nudges[id]) { mem.nudges[id].seen = true; save(); } },
    // Lögun borðsins og hvar hver situr (seats: [{ id, seat, seat_pos }]).
    async saveTable(shape, color, seats) {
      mem.household.table_shape = shape; mem.household.table_color = color;
      seats.forEach(x => { const m = mem.members.find(y => y.id === x.id); if (m) { m.seat = x.seat; m.seat_pos = x.seat_pos; } });
      save();
    }
  };
}

/* =================== Supabase =================== */
async function supabaseStore() {
  const { createClient } = await import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm");
  const sb = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { persistSession: true, autoRefreshToken: true } });

  let { data: { session } } = await sb.auth.getSession();
  if (!session) {
    const { data, error } = await sb.auth.signInAnonymously();
    if (error) throw error;
    session = data.session;
  }

  const HH_KEY = "km-household";
  let hid = null;
  try { hid = localStorage.getItem(HH_KEY); } catch (e) {}
  if (!hid) {
    const { data } = await sb.from("household_users").select("household_id").limit(1);
    if (data && data.length) hid = data[0].household_id;
  }
  const setHid = id => { hid = id; try { localStorage.setItem(HH_KEY, id); } catch (e) {} };

  const ok = ({ error }) => { if (error) throw error; };
  let channel = null;

  return {
    mode: "supabase",
    householdId: () => hid,
    async load(dates, today) {
      if (!hid) return null;
      const q = t => sb.from(t).select("*").eq("household_id", hid);
      const [h, m, e, r, dm, i, w] = await Promise.all([
        sb.from("households").select("*").eq("id", hid).maybeSingle(),
        q("members").eq("archived", false).order("seat"),
        q("entries").in("date", dates),
        q("routines"),
        q("day_meta").in("date", dates),
        q("ideas").eq("archived", false).limit(500),
        q("idea_wishes").in("date", dates)
      ]);
      for (const res of [h, m, e, r, dm, i, w]) if (res.error) throw res.error;
      if (!h.data) { hid = null; try { localStorage.removeItem(HH_KEY); } catch (x) {} return null; }
      const entries = {}, routines = {}, meta = {};
      e.data.forEach(x => entries[x.member_id + "_" + x.date] = x);
      r.data.forEach(x => routines[x.member_id + "_" + x.weekday] = x);
      dm.data.forEach(x => meta[x.date] = x);
      // Áminningar þurfa supabase/004_aminningar_og_rettir.sql. Ef taflan er ekki til heldur appið samt áfram.
      const n = await q("nudges").in("date", dates);
      // Gæludýr þurfa supabase/006_gaeludyr.sql. Ef taflan er ekki til er listinn tómur.
      const pt = await q("pets").eq("archived", false);
      return { household: h.data, members: m.data, entries, routines, meta, ideas: i.data, wishes: w.data, nudges: n.error ? [] : n.data, pets: pt.error ? [] : pt.data };
    },
    subscribe(cb) {
      if (!hid) return () => {};
      if (channel) sb.removeChannel(channel);
      channel = sb.channel("hh-" + hid);
      ["members", "entries", "routines", "day_meta", "ideas", "idea_wishes", "nudges", "pets"].forEach(table =>
        channel.on("postgres_changes", { event: "*", schema: "public", table, filter: "household_id=eq." + hid }, () => cb())
      );
      channel.subscribe();
      return () => { sb.removeChannel(channel); channel = null; };
    },
    async createHousehold(name, members) {
      const { data, error } = await sb.rpc("create_household", { p_name: name, p_members: members });
      if (error) throw error;
      setHid(data.household_id);
      return data.household_id;
    },
    async joinHousehold(code) {
      const { data, error } = await sb.rpc("join_household", { p_code: code });
      if (error) throw new Error(error.message || "Kóðinn fannst ekki");
      setHid(data);
      return data;
    },
    leave() { hid = null; try { localStorage.removeItem(HH_KEY); } catch (e) {} },
    async upsertEntry(x) { ok(await sb.from("entries").upsert({ ...x, updated_at: new Date().toISOString() }, { onConflict: "member_id,date" })); },
    async upsertRoutine(x) { ok(await sb.from("routines").upsert(x, { onConflict: "member_id,weekday" })); },
    async upsertMeta(x) { ok(await sb.from("day_meta").upsert(x, { onConflict: "household_id,date" })); },
    async insertIdea(x) { ok(await sb.from("ideas").upsert(x, { onConflict: "household_id,slug" })); },
    async updateIdea(id, patch) { ok(await sb.from("ideas").update(patch).eq("id", id)); },
    async upsertWish(x) { ok(await sb.from("idea_wishes").upsert(x, { onConflict: "idea_id,member_id,date" })); },
    async clearWishes(ideaId, date) { ok(await sb.from("idea_wishes").update({ active: false }).eq("idea_id", ideaId).eq("date", date)); },
    async loadHistory(from, today) {
      const q = t => sb.from(t).select("*").eq("household_id", hid).gte("date", from).lte("date", today);
      const [e, w, m, i] = await Promise.all([q("entries"), q("idea_wishes").eq("active", true), q("day_meta"),
        sb.from("ideas").select("*").eq("household_id", hid)]);
      for (const r of [e, w, m, i]) if (r.error) throw r.error;
      return { entries: e.data, wishes: w.data, meta: m.data, ideas: i.data };
    },
    // Þarf supabase/005_figurur.sql (dálkurinn avatar).
    async setAvatar(id, av) { ok(await sb.from("members").update({ avatar: av }).eq("id", id)); },
    // Laust sæti fær nafn. (placeholder er bara til í prufuham, svo það fer ekki í gagnagrunninn.)
    async updateMember(id, patch) { const { placeholder, ...p } = patch; ok(await sb.from("members").update(p).eq("id", id)); },
    // Þarf supabase/008_gestir_og_ofnaemi.sql (dálkarnir diet og diet_note)
    async addMember(m) { const { placeholder, ...x } = m; ok(await sb.from("members").insert({ ...x, household_id: hid })); },
    async upsertPet(p) { ok(await sb.from("pets").upsert(p)); },
    // Þarf supabase/007_tegundir_og_lukkufigura.sql
    async setMascot(m) { const { error } = await sb.rpc("set_mascot", { p_household: hid, p_mascot: m }); if (error) throw error; },
    // Þarf supabase/011_kruttid.sql
    async setWear(w) { const { error } = await sb.rpc("set_wear", { p_household: hid, p_wear: w }); if (error) throw error; },
    // Þarf supabase/004_aminningar_og_rettir.sql. Seinna sendir Supabase-fall (Edge Function)
    // alvöru tilkynningu í símann þegar ný lína kemur í nudges-töfluna; appið sjálft breytist ekki.
    async sendNudge(n) { ok(await sb.from("nudges").insert(n)); },
    async seenNudge(id) { ok(await sb.from("nudges").update({ seen: true }).eq("id", id)); },
    // Þarf supabase/003_stjornandi.sql (dálkurinn is_admin).
    async setAdmin(id) {
      ok(await sb.from("members").update({ is_admin: false }).eq("household_id", hid).neq("id", id));
      ok(await sb.from("members").update({ is_admin: true }).eq("id", id));
    },
    // Þarf supabase/002_bord.sql (fallið save_table).
    async saveTable(shape, color, seats) {
      const { error } = await sb.rpc("save_table", { p_household: hid, p_shape: shape, p_color: color, p_seats: seats });
      if (error) throw error;
    }
  };
}
